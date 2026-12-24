import { test, expect } from "playwright/test";
import { fileURLToPath } from "node:url";

const axePath = fileURLToPath(import.meta.resolve("axe-core/axe.min.js"));
const mixed = `<button id="bold" type="button">Bold</button><button id="off" type="button" disabled>Off</button>
  <hplus-toggle id="italic" name="italic">Italic</hplus-toggle><hplus-switch id="wrap" name="wrap" aria-label="Wrap"></hplus-switch>
  <a id="help" href="#help">Help</a>`;

async function load(page, items, { attributes = 'aria-label="Formatting"', dir = "ltr", before = "" } = {}) {
  await page.route("**/toolbars", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en" dir="${dir}"><head><title>Toolbars</title><script type="module" src="/dist/src/index.js"></script></head><body><main><h1>Toolbar</h1><button id="before">Before</button>${before}<form><fieldset><hplus-toolbar ${attributes}>${items}</hplus-toolbar></fieldset></form><button id="after">After</button></main></body></html>`,
    }),
  );
  await page.goto("/toolbars");
  await page.waitForFunction(() => customElements.get("hplus-toolbar"));
  return page.locator("hplus-toolbar");
}
const focused = (page) => page.evaluate(() => document.activeElement.id);
/** Everything in the toolbar that the Tab key can reach. Anything but one id is broken. */
const stops = (toolbar) =>
  toolbar.evaluate((host) =>
    [...host.querySelectorAll("*")]
      .filter(
        (node) => node.tabIndex >= 0 && node.getAttribute("tabindex") !== "-1" && !node.matches(":disabled, svg *"),
      )
      .map((node) => node.id),
  );
// Safari on macOS tabs only to text fields unless Option is held.
const tabKey = (browserName) => (browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab");

test("a horizontal toolbar is one Tab stop and moves focus across native and html+ controls", async ({
  page,
  browserName,
}) => {
  const toolbar = await load(page, mixed);
  const tab = tabKey(browserName);
  const role = page.getByRole("toolbar", { name: "Formatting", exact: true });
  await expect(role).toHaveAttribute("aria-orientation", "horizontal");
  expect(await stops(toolbar)).toEqual(["bold"]);
  await page.locator("#before").focus();
  await page.keyboard.press(tab);
  expect(await focused(page)).toBe("bold");
  const path = [];
  for (const key of ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "Home", "End", "ArrowDown"]) {
    await page.keyboard.press(key);
    path.push(await focused(page));
    expect(await stops(toolbar)).toEqual([path.at(-1)]);
  }
  expect(path).toEqual(["italic", "wrap", "help", "bold", "help", "bold", "help", "help"]);

  // Leaving and returning by keyboard keeps the last used control.
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press(tab);
  expect(await focused(page)).toBe("after");
  await page.keyboard.press(`Shift+${tab}`);
  expect(await focused(page)).toBe("wrap");
  await page.keyboard.press(`Shift+${tab}`);
  expect(await focused(page)).toBe("before");

  // Controls keep their own keys, events, and form entries. A switch rewrites its tabindex when it changes.
  await page.locator("#wrap").focus();
  await page.keyboard.press("Space");
  expect(await page.locator("form").evaluate((form) => [...new FormData(form)])).toEqual([["wrap", "on"]]);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  expect(await page.locator("#italic").evaluate((toggle) => toggle.pressed)).toBe(true);
  await page.locator("#wrap").evaluate((control) => (control.checked = false));
  await expect.poll(() => stops(toolbar)).toEqual(["italic"]);
});

test("RTL mirrors the arrow keys and a vertical toolbar uses the other axis", async ({ page }) => {
  const toolbar = await load(page, mixed, { dir: "rtl" });
  await page.locator("#bold").focus();
  await page.keyboard.press("ArrowLeft");
  expect(await focused(page)).toBe("italic");
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("bold");
  await toolbar.evaluate((host) => (host.orientation = "vertical"));
  await expect(page.getByRole("toolbar")).toHaveAttribute("aria-orientation", "vertical");
  await page.keyboard.press("ArrowLeft");
  expect(await focused(page)).toBe("bold");
  await page.keyboard.press("ArrowDown");
  expect(await focused(page)).toBe("italic");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  expect(await focused(page)).toBe("help");
  const [first, last] = await Promise.all(["#bold", "#help"].map((id) => page.locator(id).boundingBox()));
  expect(last.y).toBeGreaterThan(first.y);
});

test("disabled, hidden, and inert controls are skipped", async ({ page }) => {
  const toolbar = await load(
    page,
    `<button id="a" type="button" disabled>A</button><button id="b" type="button" aria-disabled="true">B</button><button id="c" type="button">C</button>
     <hplus-toggle id="d" disabled>D</hplus-toggle><button id="e" type="button" hidden>E</button><span inert><button id="f" type="button">F</button></span>
     <button id="g" type="button" style="display:none">G</button><div role="group" aria-label="More"><button id="h" type="button">H</button></div>`,
  );
  expect(await stops(toolbar)).toEqual(["c"]);
  await page.locator("#c").focus();
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("h");
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("c");
  await page.keyboard.press("End");
  expect(await focused(page)).toBe("h");
});

test("one Tab stop survives removal, disabling, hiding, insertion, and an enclosing fieldset", async ({ page }) => {
  const toolbar = await load(page, mixed);
  const settle = (expected) => expect.poll(() => stops(toolbar)).toEqual(expected);
  await page.locator("#italic").focus();
  await settle(["italic"]);
  await page.locator("#italic").evaluate((control) => (control.disabled = true));
  await settle(["wrap"]);
  await page.locator("#wrap").evaluate((control) => control.remove());
  await settle(["help"]);
  await page.locator("#help").evaluate((control) => (control.hidden = true));
  await settle(["bold"]);
  await page.locator("#bold").evaluate((control) => control.setAttribute("aria-disabled", "true"));
  await settle([]);
  await toolbar.evaluate((host) =>
    host.insertAdjacentHTML("afterbegin", '<button id="new" type="button">New</button>'),
  );
  await settle(["new"]);

  // The active control stays the stop when others appear before it.
  await toolbar.evaluate((host) => host.insertAdjacentHTML("afterbegin", '<button id="zero" type="button">0</button>'));
  await settle(["new"]);
  await page.locator("fieldset").evaluate((fieldset) => (fieldset.disabled = true));
  await page.locator("#new").evaluate((control) => (control.disabled = true));
  await page.locator("fieldset").evaluate((fieldset) => (fieldset.disabled = false));
  await settle(["zero"]);

  // A removed control gets its own tabindex back.
  const tabindex = await toolbar.evaluate(async (host) => {
    const control = document.createElement("button");
    control.tabIndex = 3;
    host.append(control);
    await new Promise((resolve) => setTimeout(resolve));
    const managed = control.getAttribute("tabindex");
    document.body.append(control);
    await new Promise((resolve) => setTimeout(resolve));
    return [managed, control.getAttribute("tabindex")];
  });
  expect(tabindex).toEqual(["-1", "3"]);
  await toolbar.evaluate((host) => {
    const parent = host.parentElement;
    host.remove();
    parent.append(host);
  });
  await settle(["zero"]);
});

test("a stylesheet that hides the current control hands its Tab stop on", async ({ page }) => {
  const toolbar = await load(
    page,
    '<style>@media (max-width: 500px) { #wide { display: none; } }</style><button id="wide" type="button">Wide</button><button id="always" type="button">Always</button>',
  );
  expect(await stops(toolbar)).toEqual(["wide"]);
  await page.setViewportSize({ width: 400, height: 600 });
  await expect.poll(() => stops(toolbar)).toEqual(["always"]);
});

test("a toolbar in a closed Tabs section has its Tab stop once the section opens", async ({ page }) => {
  await load(page, "", {
    before: `<hplus-tabs value="one"><section data-value="one" data-label="One"><p>One</p></section><section data-value="two" data-label="Two"><hplus-toolbar id="nested" aria-label="Nested"><button id="x" type="button">X</button><button id="y" type="button">Y</button></hplus-toolbar></section></hplus-tabs>`,
  });
  const toolbar = page.locator("#nested");
  await page.locator("hplus-tabs").evaluate((host) => (host.value = "two"));
  expect(await stops(toolbar)).toEqual(["x"]);
  await page.locator("#x").focus();
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("y");
});

test("text editors keep their arrow keys until the caret reaches the edge", async ({ page }) => {
  await load(
    page,
    '<button id="a" type="button">A</button><input id="text" aria-label="Find" value="ab"><hplus-iban id="iban" aria-label="IBAN"></hplus-iban><button id="z" type="button">Z</button>',
  );
  await page.locator("#text").evaluate((input) => {
    input.focus();
    input.setSelectionRange(0, 0);
  });
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("text");
  expect(await page.locator("#text").evaluate((input) => input.selectionStart)).toBe(2);
  await page.keyboard.press("Home");
  await page.keyboard.press("End");
  expect(await focused(page)).toBe("text");
  await page.locator("#text").evaluate((input) => input.setSelectionRange(0, 2));
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("text");
  await page.locator("#text").evaluate((input) => input.setSelectionRange(2, 2));
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("iban");
  await page.keyboard.type("DE");
  await page.keyboard.press("ArrowLeft");
  expect(await focused(page)).toBe("iban");
  await page.locator("#iban input").evaluate((input) => input.setSelectionRange(2, 2));
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("z");
});

test("controls that need the arrow keys themselves do not trap keyboard users", async ({ page, browserName }) => {
  const toolbar = await load(
    page,
    '<button id="a" type="button">A</button><hplus-toggle-group id="group" aria-label="Align"><option value="l">Left</option><option value="r">Right</option></hplus-toggle-group><input id="number" type="number" value="12" aria-label="Size"><button id="z" type="button">Z</button>',
  );
  const tab = tabKey(browserName);
  await page.locator("#a").focus();
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("group");
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("group");
  // Leaving such a control moves the Tab stop past it.
  await page.locator("#before").focus();
  expect(await stops(toolbar)).toEqual(["number"]);
  await page.keyboard.press(tab);
  expect(await focused(page)).toBe("number");
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("number");
  await page.locator("#before").focus();
  expect(await stops(toolbar)).toEqual(["z"]);
});

test("open selects keep the keys and date segments hand over at their edges", async ({ page }) => {
  await load(
    page,
    '<hplus-select id="select" aria-label="Font" value="a"><option value="a">Sans</option><option value="b">Serif</option></hplus-select><hplus-date-input id="date" aria-label="Date" value="2028-02-29"></hplus-date-input><button id="z" type="button">Z</button>',
  );
  await page.locator("#select").evaluate((host) => host.focus());
  await page.keyboard.press("Enter");
  await expect(page.locator("#select [part=content]")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("select");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("#select [part=content]")).toBeHidden();
  expect(await page.locator("#select").evaluate((host) => host.value)).toBe("b");
  await page.keyboard.press("ArrowRight");
  const path = [];
  for (let index = 0; index < 3; index++) {
    path.push(await page.evaluate(() => document.activeElement.shadowRoot?.activeElement.getAttribute("aria-label")));
    await page.keyboard.press("ArrowRight");
  }
  expect(path).toEqual(["Month", "Day", "Year"]);
  expect(await focused(page)).toBe("z");
});

test("names, the disabled state, and late element definitions", async ({ page }) => {
  const toolbar = await load(
    page,
    '<x-late id="late"></x-late><button id="a" type="button">A</button><input id="field" name="field" value="kept" aria-label="Field">',
    { attributes: 'aria-labelledby="name"', before: '<h2 id="name">Edit</h2>' },
  );
  const role = page.getByRole("toolbar");
  await expect(role).toHaveAccessibleName("Edit");
  await page.locator("#name").evaluate((heading) => (heading.textContent = "Edit text"));
  await expect(role).toHaveAccessibleName("Edit text");
  await page.evaluate(() =>
    customElements.define(
      "x-late",
      class extends HTMLElement {
        static formAssociated = true;
        constructor() {
          super();
          this.attachShadow({ mode: "open", delegatesFocus: true }).innerHTML = "<button>Late</button>";
        }
      },
    ),
  );
  await expect(page.locator("#late")).toHaveAttribute("tabindex", "-1");
  await toolbar.evaluate((host) => host.focus());
  expect(await focused(page)).toBe("a");
  await page.keyboard.press("ArrowLeft");
  expect(await focused(page)).toBe("late");

  await toolbar.evaluate((host) => (host.disabled = true));
  await expect(role).toHaveAttribute("aria-disabled", "true");
  await page.locator("#a").evaluate((button) => button.focus());
  expect(await focused(page)).not.toBe("a");
  expect(await page.locator("form").evaluate((form) => [...new FormData(form)])).toEqual([["field", "kept"]]);
  await toolbar.evaluate((host) => (host.disabled = false));
  await page.locator("#a").evaluate((button) => button.focus());
  expect(await focused(page)).toBe("a");
});

test("horizontal and vertical toolbars have no detectable accessibility violations", async ({ page }) => {
  await load(page, mixed, {
    before: `<hplus-toolbar aria-label="Vertical" orientation="vertical"><button type="button">A</button><hr><hplus-date-input aria-label="Date"></hplus-date-input></hplus-toolbar>`,
  });
  await page.addScriptTag({ path: axePath });
  expect(
    await page.evaluate(async () =>
      (await window.axe.run(document)).violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`),
    ),
  ).toEqual([]);
});
