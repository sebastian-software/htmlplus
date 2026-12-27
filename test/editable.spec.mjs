import { test, expect } from "playwright/test";
import { fileURLToPath } from "node:url";

// Safari on macOS skips buttons with Tab unless Option is held.
const optionTab = process.platform === "darwin";
const tabKey = (browserName) => (browserName === "webkit" && optionTab ? "Alt+Tab" : "Tab");
const axePath = fileURLToPath(import.meta.resolve("axe-core/axe.min.js"));

async function load(page, attributes = 'name="title" value="Draft"', { after = "", before = "" } = {}) {
  await page.route("**/editable-field", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><title>Editable</title></head><body><main><h1>Page</h1><form><label for="title">Title</label><hplus-editable id="title" ${attributes}></hplus-editable>${after}<button class="hp-button" name="send">Send</button></form></main><script>
        window.events = [];
        window.submits = 0;
        document.addEventListener("submit", (event) => { event.preventDefault(); submits++; });
        for (const type of ["input", "change", "editingchange"])
          document.addEventListener(type, (event) => events.push(event.detail?.reason ?? type));
        ${before}</script><script type="module" src="/dist/src/index.js"></script></body></html>`,
    }),
  );
  await page.goto("/editable-field");
  await page.waitForFunction(() => customElements.get("hplus-editable"));
}
const field = (page) => page.locator("hplus-editable");
const preview = (page) => field(page).locator("[part=preview]");
const input = (page) => field(page).locator("input");
const send = (page) => page.getByRole("button", { name: "Send", exact: true });
const state = (page) => field(page).evaluate((host) => [host.editing, host.value]);
const entries = (page) => page.evaluate(() => [...new FormData(document.forms[0])]);
const events = (page) => page.evaluate(() => window.events.splice(0));

test("click, Enter, and Space open the editor; Enter commits and Escape restores", async ({ page }) => {
  await load(page);
  const button = page.getByRole("button", { name: "Edit Title: Draft", exact: true });
  await expect(input(page)).toBeHidden();
  await button.click();
  await expect(page.getByRole("textbox", { name: "Title", exact: true })).toBeFocused();
  await expect(preview(page)).toBeHidden();
  expect(await input(page).evaluate((element) => [element.selectionStart, element.selectionEnd])).toEqual([0, 5]);
  expect(await field(page).evaluate((host) => host.matches(":state(editing)"))).toBe(true);
  await page.keyboard.type("AB");
  // As in every html+ text field, the form follows the text while it is typed.
  expect(await entries(page)).toEqual([["title", "AB"]]);
  await page.keyboard.press("Enter");
  const committed = page.getByRole("button", { name: "Edit Title: AB", exact: true });
  await expect(committed).toBeFocused();
  expect(await events(page)).toEqual(["edit", "input", "input", "change", "commit"]);

  await committed.press("Enter");
  await expect(input(page)).toBeFocused();
  await page.keyboard.type("C");
  expect(await state(page)).toEqual([true, "C"]);
  await page.keyboard.press("Escape");
  expect(await state(page)).toEqual([false, "AB"]);
  await expect(committed).toBeFocused();
  expect(await entries(page)).toEqual([["title", "AB"]]);
  expect(await events(page)).toEqual(["edit", "input", "input", "cancel"]);

  await committed.press("Space");
  await expect(input(page)).toHaveValue("AB");
  await page.keyboard.press("Enter");
  expect(await events(page)).toEqual(["edit", "commit"]);
  await page.waitForTimeout(50);
  // Enter edits text here; it never submits the form.
  expect(await page.evaluate(() => window.submits)).toBe(0);
  await expect(field(page)).not.toHaveAttribute("data-touched");
});

test("save and cancel buttons work by pointer and keyboard without leaving the field first", async ({ page }) => {
  for (const mode of ["both", "none"]) {
    await load(page, `name="title" value="Draft" submit-mode="${mode}"`);
    const save = page.getByRole("button", { name: "Save Title", exact: true });
    const cancel = page.getByRole("button", { name: "Cancel editing Title", exact: true });
    await expect(save).toBeHidden();
    await preview(page).click();
    await input(page).fill("One");
    await cancel.click();
    expect(await state(page)).toEqual([false, "Draft"]);
    await preview(page).click();
    await input(page).fill("Two");
    await save.click();
    expect(await state(page)).toEqual([false, "Two"]);
    await preview(page).click();
    await input(page).fill("Three");
    await save.focus();
    expect(await state(page)).toEqual([true, "Three"]);
    await page.keyboard.press("Enter");
    expect(await state(page)).toEqual([false, "Three"]);
    await expect(preview(page)).toBeFocused();
    await events(page);
  }
});

for (const [mode, onEnter, onBlur] of [
  ["both", [false, "New"], [false, "New"]],
  ["enter", [false, "New"], [false, "Draft"]],
  ["blur", [true, "New"], [false, "New"]],
  ["none", [true, "New"], [false, "Draft"]],
]) {
  test(`submit-mode ${mode} decides what Enter and leaving the field do`, async ({ page }) => {
    await load(page, `name="title" value="Draft" submit-mode="${mode}"`);
    await preview(page).click();
    await input(page).fill("New");
    await page.keyboard.press("Enter");
    expect(await state(page)).toEqual(onEnter);
    await page.waitForTimeout(30);
    expect(await page.evaluate(() => window.submits)).toBe(0);

    await load(page, `name="title" value="Draft" submit-mode="${mode}"`);
    await preview(page).click();
    await input(page).fill("New");
    await events(page);
    await page.getByRole("heading").click();
    expect(await state(page)).toEqual(onBlur);
    expect(await events(page)).toEqual(onBlur[1] === "New" ? ["change", "commit"] : ["input", "cancel"]);
    await expect(preview(page)).not.toBeFocused();
    await expect(field(page)).toHaveAttribute("data-touched", "");
  });
}

test("activation modes choose the pointer gesture and keep the keyboard working", async ({ page, browserName }) => {
  await load(page, 'name="title" value="Draft" activation-mode="dblclick"');
  await preview(page).click();
  expect((await state(page))[0]).toBe(false);
  await page.waitForTimeout(600);
  await preview(page).dblclick();
  expect((await state(page))[0]).toBe(true);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Enter");
  expect((await state(page))[0]).toBe(true);

  await load(page, 'name="title" value="Draft" activation-mode="focus"', { after: "<input aria-label=Next>" });
  await page.keyboard.press(tabKey(browserName));
  await expect(input(page)).toBeFocused();
  // Restored focus must not reopen the editor.
  await page.keyboard.press("Enter");
  expect((await state(page))[0]).toBe(false);
  await expect(preview(page)).toBeFocused();
  await page.keyboard.press(tabKey(browserName));
  await expect(page.getByRole("textbox", { name: "Next" })).toBeFocused();
  await page.keyboard.press(`Shift+${tabKey(browserName)}`);
  await expect(input(page)).toBeFocused();
  await page.getByRole("textbox", { name: "Next" }).focus();
  expect((await state(page))[0]).toBe(false);
  await preview(page).click();
  expect((await state(page))[0]).toBe(true);
});

test("a label starts editing, and holding Enter neither flickers nor submits", async ({ page }) => {
  await load(page);
  await page.getByText("Title", { exact: true }).click();
  await expect(input(page)).toBeFocused();
  await page.keyboard.press("Escape");
  await events(page);
  await page.keyboard.down("Enter");
  for (let repeat = 0; repeat < 4; repeat++) await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await page.waitForTimeout(30);
  expect(await events(page)).toEqual(["edit"]);
  await page.keyboard.down("Enter");
  for (let repeat = 0; repeat < 4; repeat++) await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  expect(await events(page)).toEqual(["commit"]);
  expect(await page.evaluate(() => window.submits)).toBe(0);
});

test("a wrapping label does not reopen the editor after save or cancel", async ({ page }) => {
  await load(page);
  await page.evaluate(() => {
    const label = document.createElement("label");
    const host = document.querySelector("hplus-editable");
    host.replaceWith(label);
    label.append("Wrapped ", host);
  });
  for (const part of ["save-button", "cancel-button"]) {
    await preview(page).click();
    await expect(input(page)).toBeFocused();
    await page.locator(`hplus-editable [part=${part}]`).click();
    await page.waitForTimeout(50);
    expect((await state(page))[0]).toBe(false);
  }
});

test("Enter and Escape that belong to a composition keep the editor open", async ({ page }) => {
  await load(page);
  await preview(page).click();
  await input(page).evaluate((element) => {
    for (const key of ["Enter", "Escape"])
      element.dispatchEvent(new KeyboardEvent("keydown", { key, isComposing: true, bubbles: true, composed: true }));
  });
  expect((await state(page))[0]).toBe(true);
});

test("methods match the user actions, and assignment is silent and keeps the cancel value", async ({ page }) => {
  await load(page);
  const result = await field(page).evaluate((host) => {
    const seen = [];
    host.value = "Assigned";
    seen.push(host.shadowRoot.querySelector("[part=preview-text]").textContent, window.events.length);
    host.commit();
    host.cancel();
    seen.push(window.events.length);
    host.edit();
    host.edit();
    seen.push(host.editing, host.shadowRoot.activeElement === host.input);
    // A controlled framework writes back what was typed.
    host.value = "TYPED";
    host.cancel();
    seen.push(host.value);
    host.edit();
    host.value = "Final";
    host.commit();
    seen.push(host.value);
    return seen;
  });
  expect(result).toEqual(["Assigned", 0, 0, true, true, "Assigned", "Final"]);
  expect(await events(page)).toEqual(["edit", "input", "cancel", "edit", "change", "commit"]);
});

test("defaults, reset, and restoration return to the preview", async ({ page }) => {
  await load(page);
  await field(page).evaluate((host) => (host.defaultValue = "Default"));
  await expect(preview(page)).toHaveText("Default");
  await preview(page).click();
  await input(page).fill("Changed");
  await field(page).evaluate((host) => host.setAttribute("data-touched", ""));
  await events(page);
  await field(page).evaluate((host) => host.form.reset());
  expect(await state(page)).toEqual([false, "Default"]);
  await expect(preview(page)).toHaveText("Default");
  await expect(field(page)).not.toHaveAttribute("data-touched");
  await field(page).evaluate((host) => {
    host.edit();
    host.formStateRestoreCallback("Restored", "restore");
  });
  expect(await state(page)).toEqual([false, "Restored"]);
  await expect(preview(page)).toHaveText("Restored");
  expect(await entries(page)).toEqual([["title", "Restored"]]);
  expect(await events(page)).toEqual(["edit"]);
});

test("required and length constraints validate on the visible part", async ({ page }) => {
  await load(page, 'name="title" required maxlength="5"');
  await expect(preview(page)).toHaveText("Add text…");
  await expect(preview(page)).toHaveAttribute("aria-invalid", "false");
  await send(page).click();
  expect(await page.evaluate(() => window.submits)).toBe(0);
  await expect(preview(page)).toBeFocused();
  await expect(preview(page)).toHaveAttribute("aria-invalid", "true");
  await expect(field(page)).toHaveJSProperty("validationMessage", "Fill out this field.");
  await preview(page).press("Enter");
  await page.keyboard.type("abcdefgh");
  await expect(input(page)).toHaveValue("abcde");
  expect(await field(page).evaluate((host) => [host.maxLength, host.validity.valid])).toEqual([5, true]);
  await page.keyboard.press("Enter");
  await send(page).click();
  expect(await page.evaluate(() => window.submits)).toBe(1);

  const long = await field(page).evaluate((host) => {
    host.value = "abcdefgh";
    const result = [host.validity.tooLong, host.validationMessage];
    host.maxLength = -1;
    host.setCustomValidity("Taken.");
    result.push(host.hasAttribute("maxlength"), host.maxLength, host.validationMessage);
    host.edit();
    host.reportValidity();
    result.push(host.shadowRoot.activeElement === host.input);
    return result;
  });
  expect(long).toEqual([true, "Use no more than 5 characters.", false, -1, "Taken.", true]);
});

test("read-only and disabled fields stay in the preview", async ({ page, browserName }) => {
  await load(page, 'name="title" value="Draft" readonly', { after: "<fieldset></fieldset>" });
  const view = page.getByRole("button", { name: "Title: Draft", exact: true });
  await expect(view).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press(tabKey(browserName));
  await expect(view).toBeFocused();
  await page.keyboard.press("Enter");
  await preview(page).click({ force: true });
  await field(page).evaluate((host) => host.edit());
  expect(await state(page)).toEqual([false, "Draft"]);
  expect(await entries(page)).toEqual([["title", "Draft"]]);

  // Becoming unavailable ends the edit but keeps the text the form already has.
  await field(page).evaluate((host) => {
    host.readOnly = false;
    host.edit();
  });
  await input(page).fill("Typed");
  await field(page).evaluate((host) => (host.readOnly = true));
  expect(await state(page)).toEqual([false, "Typed"]);
  await field(page).evaluate((host) => {
    host.readOnly = false;
    document.querySelector("fieldset").append(host);
    document.querySelector("fieldset").disabled = true;
    host.edit();
  });
  await expect(preview(page)).toBeDisabled();
  expect((await state(page))[0]).toBe(false);
  expect(await entries(page)).toEqual([]);
});

test("i18n replaces every string, and placeholder and label attributes take precedence", async ({ page }) => {
  await load(page, 'name="title" required minlength="3"', {
    before: `document.querySelector("hplus-editable").i18n = { placeholder: "Titel hinzufügen", edit: "{label} bearbeiten: {value}" };`,
  });
  await expect(page.getByRole("button", { name: "Title bearbeiten: Titel hinzufügen", exact: true })).toBeVisible();
  await field(page).evaluate((host) => {
    host.i18n = {
      required: "Bitte ausfüllen.",
      tooShort: "Mindestens {count} Zeichen.",
      save: "{label} sichern",
      cancel: "",
    };
    host.placeholder = "Working title";
  });
  await expect(preview(page)).toHaveText("Working title");
  await expect(field(page)).toHaveJSProperty("validationMessage", "Bitte ausfüllen.");
  await preview(page).click();
  await expect(input(page)).toHaveAttribute("placeholder", "Working title");
  await expect(page.getByRole("button", { name: "Title sichern", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel editing Title", exact: true })).toBeVisible();
  await input(page).fill("$&");
  await expect(field(page)).toHaveJSProperty("validationMessage", "Mindestens 3 Zeichen.");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Edit Title: $&", exact: true })).toBeVisible();
  await field(page).evaluate((host) => (host.i18n = null));
  await expect(field(page)).toHaveJSProperty("validationMessage", "Use at least 3 characters.");
  await page.evaluate(() => (document.querySelector("label").textContent = "Heading"));
  await expect(page.getByRole("button", { name: "Edit Heading: $&", exact: true })).toBeVisible();
});

test("the preview has the editor's height and long text wraps", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await load(page);
  const box = await preview(page).boundingBox();
  await preview(page).click();
  expect((await input(page).boundingBox()).height).toBe(box.height);
  await page.keyboard.press("Escape");
  await field(page).evaluate((host) => (host.value = "x".repeat(200)));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const scheme of ["hp-light", "hp-dark"]) {
  test(`${scheme} has no detectable accessibility violations in any state`, async ({ page }) => {
    await load(page, 'name="title" required aria-describedby="hint"', {
      after: `<p id="hint">Shown in the header</p><link rel="stylesheet" href="/dist/themes.css"><link rel="stylesheet" href="/dist/native.css"><style>body { background: var(--plus-background); color: var(--plus-foreground); }</style>`,
    });
    await page.addScriptTag({ path: axePath });
    await page.evaluate((scheme) => document.documentElement.classList.add(scheme), scheme);
    const violations = () =>
      page.evaluate(async () =>
        (await window.axe.run(document)).violations.map(({ id, nodes }) => [
          id,
          nodes.map((node) => node.target.join()),
        ]),
      );
    expect(await violations()).toEqual([]);
    await field(page).evaluate((host) => host.reportValidity());
    expect(await violations()).toEqual([]);
    await preview(page).click();
    await expect(input(page)).toHaveAccessibleDescription("Shown in the header");
    expect(await violations()).toEqual([]);
    await field(page).evaluate((host) => (host.readOnly = true));
    expect(await violations()).toEqual([]);
  });
}
