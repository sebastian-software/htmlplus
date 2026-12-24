import { test, expect } from "playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/collections", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html lang="en-US"><body><script type="module" src="/dist/src/index.js"></script></body></html>',
    }),
  );
  await page.goto("/collections");
  await page.waitForFunction(() => customElements.get("hplus-field"));
});

async function mountTabs(page, attributes = "") {
  await page.evaluate((attributes) => {
    const section = (name) =>
      `<section data-value="${name}" data-label="${name}"><input name="${name}" aria-label="${name}"></section>`;
    document.body.innerHTML = `<button id="before">Before</button><hplus-tabs aria-label="Example" value="b" ${attributes}>${["a", "b", "c"].map(section).join("")}</hplus-tabs>`;
    window.changes = [];
    document.querySelector("hplus-tabs").addEventListener("valuechange", (event) => changes.push(event.detail.value));
  }, attributes);
  return page.locator("hplus-tabs");
}
/** The enabled tabs that the Tab key can reach. Anything but one name is a broken tab list. */
const stops = (tabs) =>
  tabs.evaluate((host) =>
    [...host.shadowRoot.querySelectorAll("[role=tab]")]
      .filter((tab) => tab.tabIndex === 0 && !tab.disabled)
      .map((tab) => tab.textContent),
  );
const value = (tabs) => tabs.evaluate((host) => host.value);
const disable = (tabs, name, disabled = true) =>
  tabs.evaluate(
    (host, [name, disabled]) => host.querySelector(`[data-value=${name}]`).toggleAttribute("data-disabled", disabled),
    [name, disabled],
  );

for (const mode of ["automatic", "manual"]) {
  test(`${mode} tabs keep one enabled tab stop when the active tab is removed or disabled`, async ({ page }) => {
    const tabs = await mountTabs(page, `activation-mode="${mode}"`);
    await expect.poll(() => stops(tabs)).toEqual(["b"]);

    // Disabling keeps the visible panel, because its fields may still be in use, but moves the stop.
    await disable(tabs, "b");
    await expect.poll(() => stops(tabs)).toEqual(["a"]);
    expect(await value(tabs)).toBe("b");
    await page.locator("#before").focus();
    await tabs.getByRole("tab", { name: "a", exact: true }).focus();
    await disable(tabs, "b", false);
    await expect.poll(() => stops(tabs)).toEqual(["b"]);

    // Removal selects the first tab that is still enabled.
    await disable(tabs, "a");
    await tabs.evaluate((host) => host.querySelector("[data-value=b]").remove());
    await expect.poll(() => stops(tabs)).toEqual(["c"]);
    expect(await value(tabs)).toBe("c");
    await expect(tabs.getByRole("tab", { name: "c", exact: true })).toHaveAttribute("aria-selected", "true");
    await expect(tabs.locator("[part=panel]:not([hidden])")).toHaveCount(1);

    // No enabled tab leaves no stop; the next one to be enabled takes it.
    await disable(tabs, "c");
    await expect.poll(() => stops(tabs)).toEqual([]);
    await disable(tabs, "a", false);
    await expect.poll(() => stops(tabs)).toEqual(["a"]);
    expect(await page.evaluate(() => window.changes)).toEqual([]);
  });

  test(`${mode} tabs skip disabled tabs with the keyboard and never strand the tab stop`, async ({ page }) => {
    const tabs = await mountTabs(page, `activation-mode="${mode}"`);
    const tab = (name) => tabs.getByRole("tab", { name, exact: true });
    await disable(tabs, "a");
    await expect(tab("a")).toBeDisabled();
    await tab("b").focus();
    await page.keyboard.press("Home");
    await expect(tab("b")).toBeFocused();
    expect(await stops(tabs)).toEqual(["b"]);

    await disable(tabs, "a", false);
    await disable(tabs, "b");
    await expect(tab("b")).toBeDisabled();
    await tab("a").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab("c")).toBeFocused();
    expect(await stops(tabs)).toEqual(["c"]);
    await page.keyboard.press("ArrowRight");
    await expect(tab("a")).toBeFocused();
    expect(await stops(tabs)).toEqual(["a"]);
    await page.keyboard.press("End");
    await expect(tab("c")).toBeFocused();
    expect(await value(tabs)).toBe(mode === "manual" ? "b" : "c");
    expect(await page.evaluate(() => window.changes)).toEqual(mode === "manual" ? [] : ["c", "a", "c"]);

    // The roved tab holds the stop only while it can take focus.
    await disable(tabs, "c");
    await expect.poll(() => stops(tabs)).toEqual(["a"]);
  });
}

test("tabs leave modified keys and cross-axis arrows to the page", async ({ page }) => {
  const tabs = await mountTabs(page);
  await tabs.getByRole("tab", { name: "b", exact: true }).focus();
  const handled = await tabs.evaluate((host) =>
    [{ key: "ArrowDown" }, { key: "ArrowRight", altKey: true }, { key: "Home", shiftKey: true }, { key: "x" }].map(
      (init) =>
        !host.shadowRoot.activeElement.dispatchEvent(
          new KeyboardEvent("keydown", { ...init, bubbles: true, cancelable: true, composed: true }),
        ),
    ),
  );
  expect(handled).toEqual([false, false, false, false]);
  expect(await value(tabs)).toBe("b");
});

test("collection updates write only what changed and keep every node", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
    const names = Array.from({ length: 12 }, (_, index) => `v${index}`);
    const sections = names.map((name) => `<section data-value="${name}" data-label="${name}">x</section>`).join("");
    const options = names.map((name) => `<option value="${name}">${name}</option>`).join("");
    const cases = {
      tabs: [`<hplus-tabs value="v0">${sections}</hplus-tabs>`, (host) => (host.value = "v1")],
      accordion: [`<hplus-accordion>${sections}</hplus-accordion>`, (host) => (host.value = ["v1"])],
      radio: [`<hplus-radio-group value="v0">${options}</hplus-radio-group>`, (host) => (host.value = "v1")],
      toggles: [`<hplus-toggle-group value='["v0"]'>${options}</hplus-toggle-group>`, (host) => (host.value = ["v1"])],
      relabel: [`<hplus-tabs value="v0">${sections}</hplus-tabs>`, (host) => (host.children[3].dataset.label = "New")],
    };
    const result = {};
    for (const [name, [markup, update]] of Object.entries(cases)) {
      document.body.innerHTML = markup;
      const host = document.body.firstElementChild;
      await settle();
      const records = [];
      const observer = new MutationObserver((batch) => records.push(...batch));
      observer.observe(host.shadowRoot, { attributes: true, childList: true, subtree: true });
      update(host);
      await settle();
      records.push(...observer.takeRecords());
      observer.disconnect();
      const touched = (attribute) => records.filter((record) => record.attributeName === attribute).length;
      result[name] = {
        lists: records.filter((record) => record.type === "childList").length,
        part: touched("part"),
        name: touched("name"),
        id: touched("id"),
        label: touched("aria-label"),
        // Changing one selection involves two items, whatever the size of the collection.
        bounded: ["hidden", "inert", "data-state", "tabindex", "aria-checked"].every((name) => touched(name) <= 4),
      };
    }
    return result;
  });
  const unchanged = { lists: 0, part: 2, name: 0, id: 0, label: 0, bounded: true };
  expect(result).toEqual({
    tabs: unchanged,
    accordion: { ...unchanged, part: 0 },
    radio: unchanged,
    toggles: unchanged,
    relabel: { ...unchanged, lists: 1, part: 0 },
  });
});
