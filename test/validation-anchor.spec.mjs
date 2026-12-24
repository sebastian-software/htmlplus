import { test, expect } from "playwright/test";

const options = '<option value="a">Apple</option><option value="b">Banana</option>';
const property = (name) => (host) => host.evaluate((host, name) => host[name], name);

/** `target` gets focus and `press` is content that must keep reacting; both default to the host. */
const fields = {
  "hplus-editable": { target: "preview", press: "[part=preview-text]", read: property("editing"), result: true },
  "hplus-file-upload": { target: "trigger", press: "[part=trigger]" },
  "hplus-rating": { target: "item", press: "[part=icon]", read: property("value"), result: 1 },
  "hplus-switch": { press: "[part=thumb]", read: property("checked"), result: true },
  "hplus-toggle": {
    content: "<b>Bold</b>",
    target: "button",
    press: "b",
    read: property("pressed"),
    result: true,
  },
  "hplus-toggle-group": {
    content: options,
    target: "option",
    press: "[part=label]",
    read: property("value"),
    result: ["a"],
  },
  "hplus-select": {
    content: options,
    target: "trigger",
    press: "[part=value-text]",
    read: (host) => host.locator("[part=content]").isVisible(),
    result: true,
  },
  "hplus-combobox": {
    content: options,
    target: "input",
    press: "[part=trigger]",
    read: (host) => host.locator("[part=content]").isVisible(),
    result: true,
  },
  "hplus-listbox": {
    content: options,
    target: "content",
    press: "[part=option-label]",
    read: property("value"),
    result: "a",
  },
};

async function load(page, body) {
  await page.route("**/validation-anchor", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><title>Validation anchor</title></head><body><main>${body}</main><script type="module" src="/dist/src/index.js"></script></body></html>`,
    }),
  );
  await page.goto("/validation-anchor");
  await page.waitForFunction(() => customElements.get("hplus-field"));
}
/** Every element and text with a box, in the shadow tree and among the host's own children. */
const drawn = (host) =>
  host.evaluate((host) => {
    const found = [];
    const range = document.createRange();
    const visit = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        range.selectNodeContents(node);
        if (node.data.trim() && range.getBoundingClientRect().width) found.push(node.data.trim());
        return;
      }
      // The anchor itself has no name.
      if (node instanceof Element && node.getClientRects().length && (node.part.length || node.children.length))
        found.push(node.getAttribute("part") ?? node.localName);
      node.childNodes.forEach(visit);
    };
    if (host.shadowRoot) visit(host.shadowRoot);
    host.childNodes.forEach(visit);
    return found;
  });
/** Focus on the host alone means no element inside its shadow tree has it. */
const focused = (page) =>
  page.evaluate(() => {
    const host = document.activeElement;
    const inner = host.shadowRoot?.activeElement;
    return inner ? `${host.localName} ${inner.part[0] ?? inner.localName}` : host.localName;
  });
const blur = (page) =>
  page.evaluate(() => {
    const host = document.activeElement;
    (host.shadowRoot?.activeElement ?? host).blur();
  });

for (const [tag, { content = "", target, press, read, result }] of Object.entries(fields)) {
  const markup = `<form><fieldset><${tag} aria-label="Field" name="field" required>${content}</${tag}></fieldset><button>Go</button></form>`;
  const focus = target ? `${tag} ${target}` : tag;

  test(`${tag} keeps its content and gets focus each time the browser reports an error`, async ({ page }) => {
    await load(page, markup);
    const host = page.locator(tag);
    const before = await drawn(host);
    expect(before.length).toBeGreaterThan(0);

    await page.getByRole("button", { name: "Go", exact: true }).click();
    await expect(host).toHaveAttribute("data-touched", "");
    await expect.poll(() => focused(page)).toBe(focus);
    expect(await drawn(host)).toEqual(before);

    for (const message of ["", "Review this field."]) {
      await blur(page);
      expect(await focused(page)).toBe("body");
      const valid = await host.evaluate((host, message) => {
        host.setCustomValidity(message);
        return host.reportValidity();
      }, message);
      expect(valid).toBe(false);
      await expect.poll(() => focused(page)).toBe(focus);
      expect(await drawn(host)).toEqual(before);
    }

    const visible = host.locator(press).first();
    if (read) {
      await visible.click();
      await expect.poll(() => read(host)).toEqual(result);
    } else {
      const chooser = page.waitForEvent("filechooser");
      await visible.click();
      await chooser;
    }
  });

  test(`${tag} takes no focus through its validation anchor while disabled`, async ({ page }) => {
    await load(page, markup);
    const host = page.locator(tag);
    for (const disable of [(host) => (host.disabled = true), (host) => (host.closest("fieldset").disabled = true)]) {
      await host.evaluate((host) => {
        host.disabled = host.closest("fieldset").disabled = false;
        host.reportValidity();
      });
      await expect.poll(() => focused(page)).toBe(focus);
      await blur(page);
      await host.evaluate(disable);
      expect(await host.evaluate((host) => host.reportValidity())).toBe(true);
      await host.evaluate((host) => {
        host.click();
        host.focus();
      });
      expect(await focused(page)).toBe("body");
      // A pointer still focuses the scrollable list of a disabled Listbox, but never the anchor.
      await host.click({ force: true });
      expect(["body", focus]).toContain(await focused(page));
    }
  });
}

// Options can still be loading when the form is submitted.
for (const tag of ["hplus-segmented", "hplus-radio-group", "hplus-toggle-group"])
  test(`${tag} keeps its content when an error is reported without an enabled option`, async ({ page }) => {
    await load(
      page,
      `<form><${tag} aria-label="Field" name="field" required><option value="a" disabled>Apple</option></${tag}></form>`,
    );
    const host = page.locator(tag);
    const before = await drawn(host);
    expect(before).toContain("Apple");
    expect(await host.evaluate((host) => host.reportValidity())).toBe(false);
    expect(await drawn(host)).toEqual(before);
    expect(await focused(page)).toBe("body");

    await host.evaluate((host) => host.insertAdjacentHTML("beforeend", '<option value="b">Banana</option>'));
    // The invisible native radio covers its label, so the pointer does not hit the text itself.
    await host.getByText("Banana", { exact: true }).filter({ visible: true }).click({ force: true });
    await expect.poll(() => host.evaluate((host) => [host.value].flat())).toEqual(["b"]);
  });
