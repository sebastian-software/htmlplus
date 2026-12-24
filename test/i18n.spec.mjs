import { test, expect } from "playwright/test";

const options = '<option value="a">Apple</option><option value="b">Apricot</option><option value="c">Banana</option>';

async function load(page, body, { lang = "en-US", before = "" } = {}) {
  await page.route("**/i18n-fields", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"></head><body><form>${body}</form><script>${before}</script><script type="module" src="/dist/src/index.js"></script></body></html>`,
    }),
  );
  await page.goto("/i18n-fields");
  await page.waitForFunction(() => customElements.get("hplus-field"));
}
const choiceStrings = (host) => {
  const attribute = (selector, name) => host.shadowRoot.querySelector(selector)?.getAttribute(name) ?? null;
  return {
    name: attribute("[role=combobox]", "aria-label"),
    placeholder: host.placeholder,
    shown: host.shadowRoot.querySelector("input")?.placeholder ?? host.shadowRoot.querySelector("button").textContent,
    message: host.validationMessage,
    empty: host.shadowRoot.querySelector("[part=empty]").textContent,
    clear: attribute("[part=clear-button]", "aria-label"),
    show: attribute(".input-trigger", "aria-label"),
    options: attribute("[role=listbox]", "aria-label"),
  };
};
const tagStrings = (host) => ({
  name: host.shadowRoot.querySelector("input").getAttribute("aria-label"),
  placeholder: host.shadowRoot.querySelector("input").placeholder,
  message: host.validationMessage,
  remove: [...host.shadowRoot.querySelectorAll("button")].map((button) => button.getAttribute("aria-label")),
});
const german = {
  label: "Auswahl",
  placeholder: "Bitte wählen",
  required: "Bitte eine Option wählen.",
  empty: "Keine Treffer.",
  clear: "{label} leeren",
  showOptions: "Optionen für {label} anzeigen",
  options: "Optionen: {label}",
};
const englishChoice = (placeholder, show) => ({
  name: "Choose an option",
  placeholder,
  shown: placeholder,
  message: "Choose an option.",
  empty: "No options found.",
  clear: "Clear Choose an option",
  show,
  options: "Choose an option options",
});

for (const [tag, placeholder, show] of [
  ["hplus-select", "Choose an option…", null],
  ["hplus-combobox", "Search options…", "Show options for Choose an option"],
]) {
  test(`${tag} replaces its built-in strings and returns to English`, async ({ page }) => {
    // English copy must not depend on the page language.
    await load(page, `<${tag} name="fruit" required>${options}</${tag}>`, { lang: "de-DE" });
    const field = page.locator(tag);
    const english = englishChoice(placeholder, show);
    expect(await field.evaluate(choiceStrings)).toEqual(english);
    expect(await field.evaluate((host) => host.i18n)).toEqual({});

    await field.evaluate((host, i18n) => {
      window.events = [];
      for (const type of ["input", "change"]) host.addEventListener(type, () => window.events.push(type));
      host.i18n = i18n;
    }, german);
    expect(await field.evaluate(choiceStrings)).toEqual({
      name: "Auswahl",
      placeholder: "Bitte wählen",
      shown: "Bitte wählen",
      message: "Bitte eine Option wählen.",
      empty: "Keine Treffer.",
      clear: "Auswahl leeren",
      show: show && "Optionen für Auswahl anzeigen",
      options: "Optionen: Auswahl",
    });

    // Author attributes win, and a partial object leaves every other string in English.
    await field.evaluate((host) => {
      host.setAttribute("aria-label", "Obst");
      host.setAttribute("placeholder", "Obst suchen");
      host.i18n = { clear: "{label} leeren", required: "", empty: null };
    });
    expect(await field.evaluate(choiceStrings)).toEqual({
      ...english,
      name: "Obst",
      placeholder: "Obst suchen",
      shown: "Obst suchen",
      clear: "Obst leeren",
      show: show && "Show options for Obst",
      options: "Obst options",
    });

    await field.evaluate((host) => {
      host.removeAttribute("aria-label");
      host.removeAttribute("placeholder");
      host.i18n = null;
    });
    expect(await field.evaluate(choiceStrings)).toEqual(english);
    expect(await page.evaluate(() => window.events)).toEqual([]);
  });

  test(`${tag} adopts i18n assigned before its element is defined`, async ({ page }) => {
    await load(page, `<${tag} name="fruit" required>${options}</${tag}>`, {
      before: `document.querySelector("${tag}").i18n = { required: "Bitte eine Option wählen." };`,
    });
    await expect(page.locator(tag)).toHaveJSProperty("validationMessage", "Bitte eine Option wählen.");
  });
}

test("combobox announces match counts in English by default and by the element's plural rules when replaced", async ({
  page,
}) => {
  await load(page, `<div lang="pl"><hplus-combobox aria-label="Fruit">${options}</hplus-combobox></div>`);
  const field = page.locator("hplus-combobox");
  const editor = field.locator("input");
  const status = field.locator("[data-live-announcer]");
  await editor.fill("ap");
  await expect(status).toHaveText("2 options");
  await editor.fill("app");
  await expect(status).toHaveText("1 option");
  await editor.fill("zzz");
  await expect(status).toHaveText("");
  await expect(field.locator("[part=empty]")).toHaveText("No options found.");
  await field.evaluate((host) => {
    host.i18n = {
      empty: "Brak opcji.",
      optionCount: { one: "{count} opcja", few: "{count} opcje", other: "{count} opcji" },
    };
  });
  await expect(field.locator("[part=empty]")).toHaveText("Brak opcji.");
  await editor.fill("ap");
  await expect(status).toHaveText("2 opcje");
  await editor.fill("app");
  await expect(status).toHaveText("1 opcja");
});

test("tags replace their built-in strings, including rendered remove buttons, and return to English", async ({
  page,
}) => {
  await load(page, `<hplus-tags name="topics" required></hplus-tags>`, { lang: "de-DE" });
  const field = page.locator("hplus-tags");
  const english = { name: "Tags", placeholder: "Add a tag…", message: "Add at least one tag.", remove: [] };
  expect(await field.evaluate(tagStrings)).toEqual(english);
  await field.evaluate((host) => {
    host.i18n = {
      label: "Themen",
      placeholder: "Thema hinzufügen",
      required: "Mindestens ein Thema angeben.",
      remove: "{tag} entfernen",
    };
  });
  expect(await field.evaluate(tagStrings)).toEqual({
    name: "Themen",
    placeholder: "Thema hinzufügen",
    message: "Mindestens ein Thema angeben.",
    remove: [],
  });
  await field.evaluate((host) => (host.value = ["html", "$&"]));
  expect((await field.evaluate(tagStrings)).remove).toEqual(["html entfernen", "$& entfernen"]);
  await field.evaluate((host) => (host.i18n = undefined));
  expect(await field.evaluate(tagStrings)).toEqual({ ...english, message: "", remove: ["Remove html", "Remove $&"] });
  await field.evaluate((host) => (host.i18n = { remove: "{tag} löschen" }));
  await field.getByRole("button", { name: "html löschen", exact: true }).click();
  expect(await field.evaluate((host) => host.value)).toEqual(["$&"]);
});

test("tags adopt i18n assigned before their element is defined", async ({ page }) => {
  await load(page, `<hplus-tags name="topics" value='["html"]'></hplus-tags>`, {
    before: `document.querySelector("hplus-tags").i18n = { remove: "{tag} entfernen", placeholder: "Neu" };`,
  });
  expect(await page.locator("hplus-tags").evaluate(tagStrings)).toEqual({
    name: "Tags",
    placeholder: "Neu",
    message: "",
    remove: ["html entfernen"],
  });
});

test("the host locale follows slots, shadow roots, and dynamic language", async ({ page }) => {
  await load(page, `<div id="outer" lang="pl"></div>`);
  const plural = await page.evaluate(async (options) => {
    const outer = document.querySelector("#outer");
    const root = outer.attachShadow({ mode: "open" });
    root.innerHTML = `<section lang="pl"><slot></slot></section><hplus-combobox>${options}</hplus-combobox>`;
    outer.innerHTML = `<hplus-combobox>${options}</hplus-combobox>`;
    const fields = [root.querySelector("hplus-combobox"), outer.querySelector("hplus-combobox")];
    const read = (field) => {
      field.i18n = { optionCount: { few: "few {count}", other: "other {count}" } };
      const input = field.shadowRoot.querySelector("input");
      input.value = "ap";
      input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
      return field.shadowRoot.querySelector("[data-live-announcer]").textContent;
    };
    const before = fields.map(read);
    outer.lang = "en";
    return [before, fields.map(read)];
  }, options);
  // The slotted field sits in the Polish section; the shadow field inherits the host's new language.
  expect(plural).toEqual([
    ["few 2", "few 2"],
    ["other 2", "few 2"],
  ]);
});
