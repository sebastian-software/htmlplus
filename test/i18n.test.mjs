import test from "node:test";
import assert from "node:assert/strict";
import { fillText, hostLocale, i18nText, pluralText } from "../dist/src/i18n.js";

test("templates keep the value literal and may omit the placeholder", () => {
  assert.equal(fillText("Remove {tag}", "html"), "Remove html");
  assert.equal(fillText("{label} options", "Fruit"), "Fruit options");
  assert.equal(fillText("Remove {tag}", "$& and $1"), "Remove $& and $1");
  assert.equal(fillText("Remove {tag}", "{tag}"), "Remove {tag}");
  assert.equal(fillText("Remove", "html"), "Remove");
  assert.equal(fillText("{count} options", 0), "0 options");
});

test("missing, null, and empty overrides keep the default", () => {
  const defaults = { required: "Choose an option.", empty: "No options found." };
  assert.equal(i18nText(defaults, { empty: "Nichts gefunden." }, "empty"), "Nichts gefunden.");
  assert.equal(i18nText(defaults, { empty: "Nichts gefunden." }, "required"), "Choose an option.");
  for (const overrides of [undefined, null, {}, { empty: undefined }, { empty: null }, { empty: "" }])
    assert.equal(i18nText(defaults, overrides, "empty"), "No options found.");
});

test("plural forms follow the locale and fall back to other", () => {
  const polish = { one: "{count} opcja", few: "{count} opcje", many: "{count} opcji", other: "{count} opcji" };
  assert.deepEqual(
    [1, 2, 5].map((count) => pluralText(polish, count, "pl")),
    ["1 opcja", "2 opcje", "5 opcji"],
  );
  assert.equal(pluralText({ other: "{count} 件" }, 1, "en-US"), "1 件");
});

test("the locale comes from the nearest usable language, then the document, the browser, and US English", (t) => {
  // Shadow roots and slots are covered in the browser; this checks the order without a DOM.
  globalThis.ShadowRoot = class {};
  t.after(() => delete globalThis.ShadowRoot);
  const element = (lang, parentElement = null, page = "", browser = undefined) => ({
    parentElement,
    assignedSlot: null,
    getRootNode: () => ({}),
    getAttribute: (name) => (name === "lang" ? lang : null),
    ownerDocument: { documentElement: { lang: page }, defaultView: { navigator: { language: browser } } },
  });
  assert.equal(hostLocale(element("fr-FR", element("de-DE"))), "fr-FR");
  assert.equal(hostLocale(element(null, element(" de-DE "))), "de-DE");
  assert.equal(hostLocale(element("not a tag!", element("de-DE"))), "de-DE");
  assert.equal(hostLocale(element("", null, "ja-JP", "pl")), "ja-JP");
  assert.equal(hostLocale(element("", null, "", "pl")), "pl");
  assert.equal(hostLocale(element("", null, "", "")), "en-US");
});
