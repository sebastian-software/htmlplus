import { test, expect } from "playwright/test";
import { fileURLToPath } from "node:url";

const axePath = fileURLToPath(import.meta.resolve("axe-core/axe.min.js"));

async function load(page, attributes = "", { lang = "en-US", dir = "ltr", before = "" } = {}) {
  await page.route("**/date-inputs", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><title>Dates</title></head><body><main><h1>Dates</h1><form id="form"><fieldset id="fields"><legend>Trip</legend><label for="date">Departure</label><p id="hint">Any weekday.</p><hplus-date-input id="date" name="date" ${attributes}></hplus-date-input></fieldset><label>Notes <input id="notes"></label><button id="submit">Submit</button></form></main>
<script>window.events=[];window.submits=0;for(const type of ['input','change'])document.querySelector('#date').addEventListener(type,()=>events.push(type+' '+document.querySelector('#date').value));document.querySelector('form').addEventListener('submit',e=>{e.preventDefault();submits++});${before}</script><script type="module" src="/dist/src/index.js"></script></body></html>`,
    }),
  );
  await page.goto("/date-inputs");
  await page.waitForFunction(() => customElements.get("hplus-date-input"));
  return page.locator("#date");
}
const entries = (page) => page.locator("#form").evaluate((form) => [...new FormData(form)].filter(([name]) => name));
const segment = (page, name) => page.locator(`#date [part~=${name}-segment]`);
/** The field as a person reads it: digits or placeholders with the literals between them. */
const shown = (field) =>
  field.evaluate((host) =>
    [...host.shadowRoot.querySelector("[part=segments]").children]
      .map((node) => {
        const input = node.querySelector("input");
        return input ? input.value || input.placeholder : node.textContent;
      })
      .join(""),
  );
const active = (field) =>
  field.evaluate((host) => host.shadowRoot.activeElement?.part[1]?.replace("-segment", "") ?? null);
const flags = (field) =>
  field.evaluate((host) => {
    const names = ["valueMissing", "badInput", "rangeUnderflow", "rangeOverflow", "customError"];
    return names.filter((name) => host.validity[name]);
  });
const paste = (page, name, text) =>
  segment(page, name).evaluate((input, text) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", text);
    input.focus();
    const event = new ClipboardEvent("paste", { bubbles: true, composed: true, cancelable: true });
    // Firefox ignores the constructor's clipboardData option.
    Object.defineProperty(event, "clipboardData", { value: clipboardData });
    input.dispatchEvent(event);
  }, text);

for (const [locale, text, empty] of [
  ["en-US", "02/09/2028", "MM/DD/YYYY"],
  ["de-DE", "09.02.2028", "DD.MM.YYYY"],
  ["ja-JP", "2028/02/09", "YYYY/MM/DD"],
  ["ko-KR", null, null],
  ["ar-EG", "٠٩/٠٢/٢٠٢٨", "DD/MM/YYYY"],
]) {
  test(`${locale} supplies the segment order, separators, and digits`, async ({ page }) => {
    const field = await load(page, 'value="2028-02-09"', { lang: locale });
    if (text) expect(await shown(field)).toBe(text);
    // The segments match what Date Picker displays for the same locale.
    const picker = await page.evaluate(() => {
      const host = document.createElement("hplus-date-picker");
      host.value = "2028-02-09";
      document.body.append(host);
      return [host.displayValue, host.placeholder];
    });
    expect(await shown(field)).toBe(picker[0]);
    expect(await entries(page)).toEqual([["date", "2028-02-09"]]);
    await field.evaluate((host) => host.clear());
    expect(await shown(field)).toBe(empty ?? picker[1]);
    expect(await entries(page)).toEqual([]);
  });
}

test("locale changes reorder the segments without events or a new value", async ({ page }) => {
  const field = await load(page, 'value="2028-02-09"');
  await segment(page, "day").focus();
  await page.locator("html").evaluate((html) => (html.lang = "de-DE"));
  await expect.poll(() => shown(field)).toBe("09.02.2028");
  expect(await active(field)).toBe("day");
  await field.evaluate((host) => (host.locale = "ja-JP"));
  expect(await shown(field)).toBe("2028/02/09");
  expect(await field.evaluate((host) => [host.locale, host.value])).toEqual(["ja-JP", "2028-02-09"]);
  expect(await active(field)).toBe("day");
  await expect(field).not.toHaveAttribute("data-touched");
  expect(await page.evaluate(() => events)).toEqual([]);

  // An unfinished date keeps its digits in their own segments.
  await field.evaluate((host) => host.clear());
  await segment(page, "month").focus();
  await page.keyboard.type("4");
  await field.evaluate((host) => (host.locale = "en-US"));
  expect(await shown(field)).toBe("04/DD/YYYY");
  await field.evaluate((host) => (host.locale = "de_DE"));
  expect(await flags(field)).toEqual(["customError"]);
});

test("digits advance once they are unambiguous and commit one change on leaving", async ({ page }) => {
  const field = await load(page);
  await segment(page, "month").focus();
  await page.keyboard.type("2");
  expect([await shown(field), await active(field)]).toEqual(["02/DD/YYYY", "day"]);
  await page.keyboard.type("2");
  expect([await shown(field), await active(field)]).toEqual(["02/2/YYYY", "day"]);
  await page.keyboard.type("9");
  expect([await shown(field), await active(field)]).toEqual(["02/29/YYYY", "year"]);
  await page.keyboard.type("202");
  expect(await field.evaluate((host) => host.value)).toBe("");
  await page.keyboard.type("8");
  expect([await shown(field), await active(field)]).toEqual(["02/29/2028", "year"]);
  expect(await entries(page)).toEqual([["date", "2028-02-29"]]);
  // Another digit replaces the finished last segment.
  await page.keyboard.type("2032");
  expect(await field.evaluate((host) => host.value)).toBe("2032-02-29");
  expect((await page.evaluate(() => events)).every((event) => event.startsWith("input"))).toBe(true);
  await page.locator("#notes").focus();
  expect((await page.evaluate(() => events)).filter((event) => event.startsWith("change"))).toEqual([
    "change 2032-02-29",
  ]);
  await segment(page, "day").focus();
  await page.locator("#notes").focus();
  expect((await page.evaluate(() => events)).at(-1)).toBe("change 2032-02-29");
  expect((await page.evaluate(() => events)).filter((event) => event.startsWith("change"))).toHaveLength(1);
});

test("ambiguous digits wait, impossible ones start over, and separators move on", async ({ page }) => {
  const field = await load(page);
  await segment(page, "month").focus();
  await page.keyboard.type("1");
  expect([await shown(field), await active(field)]).toEqual(["1/DD/YYYY", "month"]);
  await page.keyboard.type("2");
  expect([await shown(field), await active(field)]).toEqual(["12/DD/YYYY", "day"]);
  await segment(page, "month").focus();
  await page.keyboard.type("13");
  expect([await shown(field), await active(field)]).toEqual(["03/DD/YYYY", "day"]);
  await page.keyboard.type("00");
  expect([await shown(field), await active(field)]).toEqual(["03/0/YYYY", "day"]);
  await page.keyboard.type("7");
  expect([await shown(field), await active(field)]).toEqual(["03/07/YYYY", "year"]);

  await field.evaluate((host) => host.clear());
  await segment(page, "month").focus();
  await page.keyboard.type("1/2/2028");
  expect(await field.evaluate((host) => host.value)).toBe("2028-01-02");
  await segment(page, "month").focus();
  await page.keyboard.type("x/ ");
  expect([await shown(field), await active(field)]).toEqual(["01/02/2028", "month"]);
  // One digit gets its leading zero on leaving, and a lone zero is no entry.
  await page.keyboard.type("1");
  await segment(page, "day").focus();
  await page.keyboard.type("0");
  await segment(page, "year").focus();
  expect(await shown(field)).toBe("01/DD/2028");
});

test("arrow keys step with wrapping, Home and End reach the bounds, and the day follows its month", async ({
  page,
}) => {
  const field = await load(page, 'value="2028-01-31" min="2026-06-01" max="2030-12-31"');
  const value = () => field.evaluate((host) => host.value);
  await segment(page, "month").focus();
  await page.keyboard.press("ArrowUp");
  expect(await value()).toBe("2028-02-29");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  expect(await value()).toBe("2028-12-29");
  await page.keyboard.press("ArrowUp");
  expect(await value()).toBe("2028-01-29");
  await page.keyboard.press("End");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowUp");
  expect(await value()).toBe("2028-02-29");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowUp");
  expect(await value()).toBe("2028-02-01");
  await page.keyboard.press("ArrowDown");
  expect(await value()).toBe("2028-02-29");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowUp");
  expect(await value()).toBe("2029-02-28");
  await page.keyboard.press("End");
  await page.keyboard.press("ArrowUp");
  expect(await value()).toBe("2030-02-28");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  expect(await value()).toBe("2026-02-28");
  // Typing after a step replaces the segment.
  await page.keyboard.type("2027");
  expect(await value()).toBe("2027-02-28");

  await field.evaluate((host) => {
    host.clear();
    host.removeAttribute("min");
    host.removeAttribute("max");
  });
  await segment(page, "month").focus();
  await page.keyboard.press("ArrowDown");
  await segment(page, "day").focus();
  await page.keyboard.press("ArrowUp");
  await segment(page, "year").focus();
  await page.keyboard.press("ArrowUp");
  expect(await value()).toBe(`${await page.evaluate(() => new Date().getFullYear())}-12-01`);
});

test("Backspace and Delete clear a segment, then Backspace steps back", async ({ page }) => {
  const field = await load(page, 'value="2028-02-29"');
  await segment(page, "year").focus();
  await page.keyboard.press("Backspace");
  expect([await shown(field), await active(field)]).toEqual(["02/29/YYYY", "year"]);
  await page.keyboard.press("Backspace");
  expect(await active(field)).toBe("day");
  await page.keyboard.press("Delete");
  await page.keyboard.press("Delete");
  expect([await shown(field), await active(field)]).toEqual(["02/DD/YYYY", "day"]);
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  expect([await shown(field), await active(field)]).toEqual(["MM/DD/YYYY", "month"]);
  expect(await flags(field)).toEqual([]);
});

test("Left and Right follow the visual order, which Arabic dates mirror", async ({ page }) => {
  const field = await load(page, 'value="2028-02-29"');
  await segment(page, "month").focus();
  const path = [];
  for (const key of ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft"]) {
    await page.keyboard.press(key);
    path.push(await active(field));
  }
  expect(path).toEqual(["day", "year", "year", "day", "month", "month"]);
  const left = async (name) => (await segment(page, name).boundingBox()).x;
  await page.locator("html").evaluate((html) => {
    html.dir = "rtl";
    html.lang = "ar-EG";
  });
  await expect.poll(() => shown(field)).toBe("٢٩/٠٢/٢٠٢٨");
  expect(await left("day")).toBeGreaterThan(await left("year"));
  await segment(page, "day").focus();
  await page.keyboard.press("ArrowLeft");
  expect(await active(field)).toBe("month");
  await page.keyboard.press("ArrowRight");
  expect(await active(field)).toBe("day");
  // Both digit sets are accepted.
  await page.keyboard.type("0٧");
  expect(await field.evaluate((host) => host.value)).toBe("2028-02-07");
  // Hebrew dates read from left to right, even on a right-to-left page.
  await field.evaluate((host) => (host.locale = "he"));
  expect(await shown(field)).toBe("07.02.2028");
  expect(await left("day")).toBeLessThan(await left("year"));
  await segment(page, "day").focus();
  await page.keyboard.press("ArrowRight");
  expect(await active(field)).toBe("month");
});

test("copy supplies the ISO date and paste accepts ISO, localized dates, or segment digits", async ({ page }) => {
  const field = await load(page, 'value="2028-02-29"', { lang: "de-DE" });
  const transfer = (type) =>
    segment(page, "day").evaluate((input, type) => {
      const clipboardData = new DataTransfer();
      const event = new ClipboardEvent(type, { bubbles: true, composed: true, cancelable: true });
      Object.defineProperty(event, "clipboardData", { value: clipboardData });
      input.dispatchEvent(event);
      return [clipboardData.getData("text/plain"), event.defaultPrevented];
    }, type);
  expect(await transfer("copy")).toEqual(["2028-02-29", true]);
  expect(await field.evaluate((host) => host.value)).toBe("2028-02-29");
  await paste(page, "month", " 24.12.2027 ");
  expect(await field.evaluate((host) => host.value)).toBe("2027-12-24");
  await paste(page, "year", "2030-01-05");
  expect(await shown(field)).toBe("05.01.2030");
  await paste(page, "day", "17");
  expect(await field.evaluate((host) => host.value)).toBe("2030-01-17");
  for (const text of ["12/24/2027", "2027-02-30", "tomorrow", "20270", ""]) await paste(page, "day", text);
  expect(await field.evaluate((host) => host.value)).toBe("2030-01-17");
  expect(await page.evaluate(() => events)).toEqual(["input 2027-12-24", "input 2030-01-05", "input 2030-01-17"]);
  expect(await transfer("cut")).toEqual(["2030-01-17", true]);
  expect(await shown(field)).toBe("DD.MM.YYYY");
  expect((await transfer("copy"))[1]).toBe(false);
});

test("the keyboard shortcuts reach the clipboard handlers", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Headless WebKit has no clipboard shared between shortcuts.");
  const field = await load(page, 'value="2028-02-29"');
  await segment(page, "day").focus();
  await page.keyboard.press("ControlOrMeta+C");
  await page.locator("#notes").focus();
  await page.keyboard.press("ControlOrMeta+V");
  await expect(page.locator("#notes")).toHaveValue("2028-02-29");
  await field.evaluate((host) => host.clear());
  await segment(page, "month").focus();
  await page.keyboard.press("ControlOrMeta+V");
  await expect.poll(() => field.evaluate((host) => host.value)).toBe("2028-02-29");
});

test("incomplete, impossible, and out-of-range dates report the flags of Date Picker", async ({ page }) => {
  const field = await load(page, 'required min="2028-02-01" max="2028-12-31"');
  expect(await flags(field)).toEqual(["valueMissing"]);
  await segment(page, "month").focus();
  await page.keyboard.type("2");
  expect(await flags(field)).toEqual(["badInput"]);
  await page.keyboard.type("30");
  await page.keyboard.type("28");
  expect(await flags(field)).toEqual(["badInput"]);
  await page.locator("#notes").focus();
  // A two-digit year is not completed by guessing a century, and leaving does not repair an impossible day.
  expect(await shown(field)).toBe("02/30/28");
  await segment(page, "year").focus();
  await page.keyboard.type("2028");
  await page.locator("#notes").focus();
  expect([await shown(field), await field.evaluate((host) => host.value)]).toEqual(["02/30/2028", ""]);
  expect(await flags(field)).toEqual(["badInput"]);
  expect(await entries(page)).toEqual([]);
  await page.locator("#submit").click();
  expect(await active(field)).toBe("day");
  expect(await page.evaluate(() => submits)).toBe(0);

  for (const [value, flag] of [
    ["2028-01-31", "rangeUnderflow"],
    ["2029-01-01", "rangeOverflow"],
    ["2028-02-01", undefined],
    ["2028-12-31", undefined],
  ]) {
    await field.evaluate((host, value) => (host.value = value), value);
    expect(await flags(field)).toEqual(flag ? [flag] : []);
    expect(await entries(page)).toEqual([["date", value]]);
  }
  await field.evaluate((host) => (host.max = "2027-01-01"));
  expect(await flags(field)).toEqual(["customError"]);
  expect(await entries(page)).toEqual([]);
  await field.evaluate((host) => {
    host.max = "";
    host.setCustomValidity("Fully booked.");
  });
  expect(await field.evaluate((host) => host.validationMessage)).toBe("Fully booked.");
  await field.evaluate((host) => host.setCustomValidity(""));
  expect(await flags(field)).toEqual([]);
});

test("values, defaults, and reset follow the native model without events", async ({ page }) => {
  const field = await load(page, 'value="2028-02-29"');
  const result = await field.evaluate((host) => {
    const read = () => [host.value, host.defaultValue];
    const steps = [];
    host.defaultValue = "2028-03-01";
    steps.push(read());
    host.value = "2030-01-01";
    host.defaultValue = "2028-04-01";
    steps.push(read());
    host.form.reset();
    steps.push(read());
    host.value = null;
    steps.push(read());
    const errors = ["2028-02-30", "02/28/2028", "2028-02-28T00:00"].map((value) => {
      try {
        host.value = value;
        return "accepted";
      } catch (error) {
        return error.name;
      }
    });
    return { steps, errors, value: host.value };
  });
  expect(result).toEqual({
    steps: [
      ["2028-03-01", "2028-03-01"],
      ["2030-01-01", "2028-04-01"],
      ["2028-04-01", "2028-04-01"],
      ["", "2028-04-01"],
    ],
    errors: ["RangeError", "RangeError", "RangeError"],
    value: "",
  });
  expect(await page.evaluate(() => events)).toEqual([]);

  // Impossible defaults stay visible and invalid. Text that is no date leaves the field empty.
  await field.evaluate((host) => {
    host.defaultValue = "2027-02-29";
    host.form.reset();
  });
  expect([await shown(field), await flags(field)]).toEqual(["02/29/2027", ["badInput"]]);
  await field.evaluate((host) => {
    host.defaultValue = "soon";
    host.form.reset();
  });
  expect([await shown(field), await flags(field)]).toEqual(["MM/DD/YYYY", []]);
});

test("a controlled echo of an unfinished date keeps the segments being edited", async ({ page }) => {
  const field = await load(page);
  await field.evaluate((host) => host.addEventListener("input", () => (host.value = host.value)));
  await segment(page, "month").focus();
  await page.keyboard.type("1");
  await page.keyboard.type("1");
  await page.keyboard.type("05");
  await page.keyboard.type("2028");
  expect(await field.evaluate((host) => host.value)).toBe("2028-11-05");
  // Reset by the application still works once the field is left.
  await page.locator("#notes").focus();
  await field.evaluate((host) => (host.value = ""));
  expect(await shown(field)).toBe("MM/DD/YYYY");
});

test("restoration returns finished dates, drafts, and autofilled ISO values", async ({ page }) => {
  const field = await load(page);
  const restore = (state) =>
    field.evaluate((host, state) => {
      host.formStateRestoreCallback(state, "restore");
      return host.value;
    }, state);
  expect(await restore('["2028","02","29"]')).toBe("2028-02-29");
  expect(await restore('["","02","3"]')).toBe("");
  expect([await shown(field), await flags(field)]).toEqual(["02/3/YYYY", ["badInput"]]);
  expect(await restore("2029-05-06")).toBe("2029-05-06");
  for (const state of ['["a","b","c"]', "[1]", "tomorrow", "12"]) await restore(state);
  expect(await field.evaluate((host) => host.value)).toBe("2029-05-06");
  expect(await page.evaluate(() => events)).toEqual([]);
});

test("readonly fields navigate and copy only, and disabled fields leave the form", async ({ page }) => {
  const field = await load(page, 'value="2028-02-29" readonly');
  await segment(page, "month").focus();
  for (const key of ["ArrowUp", "Home", "Backspace", "Delete", "5"]) await page.keyboard.press(key);
  await paste(page, "month", "2030-01-01");
  await page.keyboard.press("ArrowRight");
  expect(await active(field)).toBe("day");
  expect(await entries(page)).toEqual([["date", "2028-02-29"]]);
  await field.evaluate((host) => {
    host.readOnly = false;
    document.querySelector("#fields").disabled = true;
  });
  await expect(segment(page, "day")).toBeDisabled();
  expect(await entries(page)).toEqual([]);
  await page.locator("#fields").evaluate((fieldset) => (fieldset.disabled = false));
  await field.evaluate((host) => (host.disabled = true));
  await expect(segment(page, "day")).toBeDisabled();
  expect(await page.evaluate(() => events)).toEqual([]);
});

test("labels name the group, focus the first segment, and hints reach its editors", async ({ page }) => {
  const field = await load(page, 'required aria-describedby="hint"');
  await expect(page.getByRole("group", { name: "Departure", exact: true })).toHaveCount(1);
  await page.getByText("Departure", { exact: true }).click();
  expect(await active(field)).toBe("month");
  const month = page.getByRole("spinbutton", { name: "Month", exact: true });
  await expect(month).toHaveAttribute("aria-valuetext", "Empty");
  await expect(month).not.toHaveAttribute("aria-valuenow");
  await expect(month).toHaveAttribute("aria-description", "Any weekday.");
  await expect(segment(page, "day")).not.toHaveAttribute("aria-description");
  await expect(month).toHaveAttribute("aria-invalid", "false");
  await page.keyboard.type("2");
  await expect(month).toHaveAttribute("aria-valuenow", "2");
  await expect(month).toHaveAttribute("aria-valuetext", "2 – February");
  await expect(segment(page, "day")).toHaveAttribute("aria-valuemax", "29");
  await page.locator("#notes").focus();
  await expect(field).toHaveAttribute("data-touched", "");
  await expect(segment(page, "day")).toHaveAttribute("aria-invalid", "true");
  await expect(segment(page, "day")).toHaveAttribute("aria-description", "Any weekday.");
  await page.locator("#form").evaluate((form) => form.reset());
  await expect(month).toHaveAttribute("aria-invalid", "false");
});

test("a wrapping label keeps focus on the clicked segment", async ({ page }) => {
  const field = await load(page, 'value="2028-02-29"');
  await field.evaluate((host) => {
    const label = document.createElement("label");
    label.append("Return ");
    host.replaceWith(label);
    label.append(host);
  });
  for (const name of ["year", "day", "month"]) {
    await segment(page, name).click();
    expect(await active(field)).toBe(name);
  }
  await page.getByText("Return").click({ position: { x: 2, y: 5 } });
  expect(await active(field)).toBe("month");
});

test("Enter commits the edit and submits like a native field", async ({ page }) => {
  await load(page, "required");
  await segment(page, "month").focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(20);
  expect(await page.evaluate(() => submits)).toBe(0);
  await page.keyboard.type("02292028");
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => submits)).toBe(1);
  expect((await page.evaluate(() => events)).at(-1)).toBe("change 2028-02-29");
});

test("i18n replaces names and messages, also before the element is defined", async ({ page }) => {
  const field = await load(page, 'required locale="de-DE" min="2028-02-01" max="2028-12-31"', {
    before: 'document.querySelector("#date").i18n = { day: "Tag", required: "Bitte ein Datum eingeben." };',
  });
  const message = () => field.evaluate((host) => host.validationMessage);
  await expect(segment(page, "day")).toHaveAttribute("aria-label", "Tag");
  expect(await message()).toBe("Bitte ein Datum eingeben.");
  await field.evaluate((host) => {
    document.querySelector("label").remove();
    host.i18n = {
      label: "Datum",
      month: "Monat",
      year: null,
      empty: "Leer",
      badInput: "Vollständiges Datum eingeben: {format}.",
      rangeUnderflow: "Frühestens {min}.",
      rangeOverflow: "Spätestens {max}.",
    };
  });
  await expect(page.getByRole("group", { name: "Datum", exact: true })).toHaveCount(1);
  await expect(segment(page, "month")).toHaveAttribute("aria-label", "Monat");
  await expect(segment(page, "month")).toHaveAttribute("aria-valuetext", "Leer");
  await expect(segment(page, "year")).toHaveAttribute("aria-label", "Year");
  await expect(segment(page, "day")).toHaveAttribute("aria-label", "Day");
  expect(await message()).toBe("Enter a date.");
  await segment(page, "day").focus();
  await page.keyboard.type("4");
  expect(await message()).toBe("Vollständiges Datum eingeben: DD.MM.YYYY.");
  await field.evaluate((host) => (host.value = "2028-01-01"));
  expect(await message()).toBe("Frühestens 01.02.2028.");
  await field.evaluate((host) => (host.value = "2029-01-01"));
  expect(await message()).toBe("Spätestens 31.12.2028.");
  await field.evaluate((host) => (host.i18n = null));
  expect(await message()).toBe("Enter 31.12.2028 or an earlier date.");
});

test("empty, filled, invalid, and disabled fields have no detectable accessibility violations", async ({ page }) => {
  const field = await load(page, 'required aria-describedby="hint"');
  await page.addScriptTag({ path: axePath });
  const violations = () =>
    page.evaluate(async () =>
      (await window.axe.run(document)).violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`),
    );
  expect(await violations()).toEqual([]);
  await segment(page, "month").focus();
  expect(await violations()).toEqual([]);
  await page.locator("#submit").click();
  expect(await violations()).toEqual([]);
  await field.evaluate((host) => {
    host.value = "2028-02-29";
    host.disabled = true;
  });
  expect(await violations()).toEqual([]);
});

test("the base style fits other fields, scales, and shows focus", async ({ page }) => {
  const field = await load(page, 'value="2028-02-29"');
  const control = field.locator("[part=control]");
  expect((await control.boundingBox()).height).toBe(40);
  await segment(page, "month").focus();
  await expect(segment(page, "month")).toHaveCSS("background-color", "rgb(23, 23, 23)");
  await expect(control).toHaveCSS("outline-style", "solid");
  await page.setViewportSize({ width: 320, height: 600 });
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  // Each editor shows its whole text at every size.
  for (const locale of ["en-US", "ja-JP"]) {
    await field.evaluate((host, locale) => (host.locale = locale), locale);
    for (const filled of [true, false]) {
      await field.evaluate((host, filled) => (host.value = filled ? "2028-10-28" : ""), filled);
      for (const input of await field.locator("input").all())
        expect(await input.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
