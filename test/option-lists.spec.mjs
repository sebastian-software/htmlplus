import { test, expect } from "playwright/test";
import { fileURLToPath } from "node:url";

const axePath = fileURLToPath(import.meta.resolve("axe-core/axe.min.js"));
const fruit =
  '<option value="a">Apple</option><option value="b">Banana</option><option value="c" disabled>Cherry</option><option value="d">Date</option>';
const popups = ["hplus-select", "hplus-combobox"];
const tags = [...popups, "hplus-listbox"];

async function load(page, body, { before = "", dir = "ltr" } = {}) {
  await page.route("**/option-lists", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en-US" dir="${dir}"><head><meta charset="utf-8"><title>Option lists</title></head><body><main>${body}</main><script>
        window.makeItems = (count, from = 0) => Array.from({ length: count }, (_, index) => ({ value: "v" + (index + from), label: "Item " + (index + from) }));
        window.events = [];
        for (const type of ["input", "change", "loadmore"]) document.addEventListener(type, (event) => events.push(type));
        ${before}</script><script type="module" src="/dist/src/index.js"></script></body></html>`,
    }),
  );
  await page.goto("/option-lists");
  await page.waitForFunction(() => customElements.get("hplus-field"));
}
const entries = (page) => page.evaluate(() => [...new FormData(document.forms[0])]);
const events = (page) => page.evaluate(() => window.events.splice(0));
const field = (tag, attributes = "", options = "") =>
  `<form><${tag} aria-label="Field" name="field" ${attributes}>${options}</${tag}><button>Go</button></form>`;
const setItems = (page, tag, count) =>
  page.locator(tag).evaluate((host, count) => {
    host.items = makeItems(count);
  }, count);

/** Focuses the field and opens its list, if it has a popup. */
async function open(page, tag) {
  if (tag === "hplus-listbox") await page.locator(`${tag} [part=content]`).focus();
  else await page.locator(`${tag} [part=trigger]`).click();
  await expect(page.locator(`${tag} [part=content]`)).toBeVisible();
}
/** The option the focused element refers to, and whether it lies inside the visible part of the list. */
const active = (page, tag) =>
  page.locator(tag).evaluate((host) => {
    const root = host.shadowRoot;
    const row = root.getElementById(root.activeElement?.getAttribute("aria-activedescendant") ?? "");
    if (!row) return null;
    const box = root.querySelector("[part=content]").getBoundingClientRect();
    const place = row.getBoundingClientRect();
    return {
      value: row.dataset.value,
      highlighted: root.querySelectorAll("[data-highlighted]").length === 1 && row.hasAttribute("data-highlighted"),
      inView:
        place.top >= box.top - 1 &&
        place.bottom <= box.bottom + 1 &&
        place.left >= box.left - 1 &&
        place.right <= box.right + 1,
    };
  });
const shown = (value) => ({ value, highlighted: true, inView: true });
const rowCount = (page, tag) => page.locator(`${tag} [role=option]`).count();

test.describe("options as data", () => {
  for (const tag of tags) {
    test(`${tag} renders, chooses, and submits items without option elements`, async ({ page }) => {
      await load(page, field(tag), {
        before: `document.querySelector("${tag}").items = [
          { value: "a", label: "Apple", description: "Crisp" }, { value: "b" }, { value: "a", label: "Duplicate" },
          { value: "", label: "No identifier" }, { value: "x", label: "<b>Markup</b>" }, { value: "z", label: "Off", disabled: true }];`,
      });
      const host = page.locator(tag);
      expect(await host.evaluate((host) => [host.childElementCount, Object.hasOwn(host, "items")])).toEqual([0, false]);
      await open(page, tag);
      await expect(host.getByRole("option")).toHaveCount(4);
      await expect(host.getByRole("option", { name: "Apple", exact: true })).toHaveAttribute(
        "aria-description",
        "Crisp",
      );
      await expect(host.locator("[data-value=a] [part=option-description]")).toHaveText("Crisp");
      await expect(host.getByRole("option", { name: "b", exact: true })).toHaveCount(1);
      await expect(host.locator("[data-value=x] [part=option-label]")).toHaveText("<b>Markup</b>");
      await expect(host.locator("[data-value=z]")).toHaveAttribute("aria-disabled", "true");
      await host.locator("[data-value=x]").click();
      expect(await entries(page)).toEqual([["field", "x"]]);
      expect(await events(page)).toEqual(["input", "change"]);

      // Replacing the items follows the same policy as removing an option.
      await host.evaluate((host) => {
        window.kept = host.items;
        host.items = [{ value: "a", label: "Apple" }];
      });
      expect(await host.evaluate((host) => host.value)).toBe("");
      await host.evaluate((host) => {
        host.items = window.kept;
      });
      expect(await host.evaluate((host) => host.value)).toBe("x");
      expect(await events(page)).toEqual([]);
    });

    test(`${tag} switches between items and option elements`, async ({ page }) => {
      await load(page, field(tag, 'value="b"', fruit));
      const host = page.locator(tag);
      expect(await entries(page)).toEqual([["field", "b"]]);
      await host.evaluate((host) => {
        host.items = [{ value: "b", label: "From data" }];
        host.insertAdjacentHTML("beforeend", '<option value="e">Ignored</option>');
      });
      expect(await rowCount(page, tag)).toBe(1);
      await host.evaluate((host) => {
        host.items = null;
      });
      expect(await rowCount(page, tag)).toBe(5);
      expect(await entries(page)).toEqual([["field", "b"]]);
    });
  }

  test("renderItem receives the caller's item, adds nodes, and keeps strings as text", async ({ page }) => {
    await load(page, field("hplus-listbox"));
    const host = page.locator("hplus-listbox");
    await host.evaluate((host) => {
      host.items = [
        { value: "r", label: "Red", color: "#f00" },
        { value: "g", label: "Green", color: "#0f0" },
      ];
      host.renderItem = (item) => {
        const swatch = document.createElement("i");
        swatch.part.add("swatch");
        swatch.style.background = item.color;
        return swatch;
      };
    });
    await expect(host.locator("[data-value=g] i")).toHaveCSS("background-color", "rgb(0, 255, 0)");
    await expect(host.getByRole("option", { name: "Green", exact: true })).toHaveCount(1);
    await host.evaluate((host) => {
      host.renderItem = () => '<img src="x" onerror="window.injected = true">';
    });
    await expect(host.locator("[data-value=g] [part=option-label]")).toHaveText(/^<img/);
    expect(await host.locator("img").count()).toBe(0);
    await host.evaluate((host) => {
      host.renderItem = undefined;
    });
    await expect(host.locator("[data-value=g] [part=option-label]")).toHaveText("Green");
    expect(await page.evaluate(() => window.injected)).toBeUndefined();
  });
});

test.describe("virtual lists", () => {
  for (const tag of tags) {
    test(`${tag} keeps 10,000 options reachable with a bounded number of rows`, async ({ page }) => {
      await load(page, field(tag, "virtual"));
      await setItems(page, tag, 10_000);
      await open(page, tag);
      const content = page.locator(`${tag} [part=content]`);
      await expect.poll(() => rowCount(page, tag)).toBeGreaterThan(5);
      const bounded = async () => expect(await rowCount(page, tag)).toBeLessThanOrEqual(64);
      await bounded();
      await expect(page.locator(`${tag} [role=option]`).first()).toHaveAttribute("aria-posinset", "1");
      await expect(page.locator(`${tag} [role=option]`).first()).toHaveAttribute("aria-setsize", "10000");

      await page.keyboard.press("End");
      await expect.poll(() => active(page, tag)).toEqual(shown("v9999"));
      await bounded();
      await page.keyboard.press("ArrowUp");
      await expect.poll(() => active(page, tag)).toEqual(shown("v9998"));
      await page.keyboard.press("PageUp");
      await expect.poll(() => active(page, tag)).toEqual(shown("v9988"));
      await page.keyboard.press("Home");
      await expect.poll(() => active(page, tag)).toEqual(shown("v0"));
      await page.keyboard.press("PageDown");
      await expect.poll(() => active(page, tag)).toEqual(shown("v10"));
      for (let step = 0; step < 30; step += 1) await page.keyboard.press("ArrowDown");
      await expect.poll(() => active(page, tag)).toEqual(shown("v40"));
      await bounded();

      // The scroll height follows the measured rows, and the highlighted row outlives leaving the window.
      const size = await content.evaluate((list) => [
        list.scrollHeight,
        list.querySelector("[data-highlighted]").offsetHeight,
      ]);
      expect(Math.abs(size[0] - size[1] * 10_000)).toBeLessThan(200);
      await content.evaluate((list) => {
        list.scrollTop = list.scrollHeight / 2;
      });
      await expect(page.locator(`${tag} [data-value=v5000]`)).toBeVisible();
      await bounded();
      expect((await active(page, tag)).value).toBe("v40");
      await page.keyboard.press("ArrowDown");
      await expect.poll(() => active(page, tag)).toEqual(shown("v41"));
      await page.keyboard.press("Enter");
      expect(await entries(page)).toEqual([["field", "v41"]]);
    });

    test(`${tag} starts at a selection deep in the list`, async ({ page }) => {
      await load(page, field(tag, 'virtual value="v7000"'), {
        before: `document.querySelector("${tag}").items = makeItems(10000);`,
      });
      expect(await entries(page)).toEqual([["field", "v7000"]]);
      await open(page, tag);
      await expect.poll(() => active(page, tag)).toEqual(shown("v7000"));
      await expect(page.locator(`${tag} [data-value=v7000]`)).toHaveAttribute("aria-selected", "true");
      if (tag === "hplus-listbox") return;
      await page.keyboard.press("Escape");
      // A closed popup holds no windowed rows.
      await expect.poll(() => rowCount(page, tag)).toBe(0);
      await page.keyboard.press("ArrowDown");
      await expect.poll(() => active(page, tag)).toEqual(shown("v7001"));
    });
  }

  test("a virtual combobox filters its data and returns to the complete list", async ({ page }) => {
    await load(page, field("hplus-combobox", "virtual"));
    await setItems(page, "hplus-combobox", 10_000);
    const input = page.locator("hplus-combobox input");
    await input.fill("item 999");
    await expect.poll(() => rowCount(page, "hplus-combobox")).toBe(11);
    await expect(page.locator("hplus-combobox [data-live-announcer]")).toHaveText("11 options");
    await input.press("End");
    await expect.poll(() => active(page, "hplus-combobox")).toEqual(shown("v9999"));
    await input.fill("nothing");
    await expect(page.locator("hplus-combobox [part=empty]")).toBeVisible();
    expect(await rowCount(page, "hplus-combobox")).toBe(0);
    await input.fill("item");
    await expect(page.locator("hplus-combobox [role=option]").first()).toHaveAttribute("aria-setsize", "10000");
    await input.press("Home");
    await input.press("Enter");
    await expect(input).toHaveValue("Item 0");
    expect(await entries(page)).toEqual([["field", "v0"]]);
  });

  test("typeahead reaches rows outside the window", async ({ page }) => {
    await load(page, field("hplus-listbox", "virtual"));
    await setItems(page, "hplus-listbox", 10_000);
    await open(page, "hplus-listbox");
    await page.keyboard.type("item 8123");
    await expect.poll(() => active(page, "hplus-listbox")).toEqual(shown("v8123"));
    // The space was part of the typed text, not a selection.
    expect(await entries(page)).toEqual([]);
  });

  test("rows of different heights are measured", async ({ page }) => {
    await load(page, field("hplus-listbox", "virtual"));
    await page.locator("hplus-listbox").evaluate((host) => {
      host.items = makeItems(2_000).map((item, index) =>
        index % 3 ? item : { ...item, description: "A second line", label: `${item.label} ${"long ".repeat(60)}` },
      );
    });
    await open(page, "hplus-listbox");
    await page.keyboard.press("End");
    await expect.poll(() => active(page, "hplus-listbox")).toEqual(shown("v1999"));
    for (let step = 0; step < 12; step += 1) {
      await page.keyboard.press("ArrowUp");
      await expect.poll(() => active(page, "hplus-listbox")).toEqual(shown(`v${1998 - step}`));
    }
  });

  test("a virtual listbox survives being hidden, moved, and switched off", async ({ page }) => {
    await load(page, field("hplus-listbox", "virtual"));
    await setItems(page, "hplus-listbox", 5_000);
    const host = page.locator("hplus-listbox");
    await expect.poll(() => rowCount(page, "hplus-listbox")).toBeGreaterThan(5);
    await host.evaluate((host) => {
      host.style.display = "none";
    });
    await expect.poll(() => rowCount(page, "hplus-listbox")).toBe(0);
    await host.evaluate((host) => {
      host.style.display = "";
    });
    await expect.poll(() => rowCount(page, "hplus-listbox")).toBeGreaterThan(5);
    await host.evaluate((host) => host.form.append(host));
    await expect.poll(() => rowCount(page, "hplus-listbox")).toBeGreaterThan(5);
    await host.evaluate((host) => {
      host.items = makeItems(200);
      host.virtual = false;
    });
    expect(await rowCount(page, "hplus-listbox")).toBe(200);
    await expect(host.locator("[role=option]").first()).not.toHaveAttribute("aria-setsize", /.*/);
    await expect(host.locator("[data-naos-virtual-spacer]")).toHaveCount(0);
  });

  test("small lists do not load the windowing module", async ({ page }) => {
    const scripts = [];
    page.on("request", (request) => scripts.push(request.url()));
    await load(page, field("hplus-listbox", "", fruit));
    await expect(page.locator("hplus-listbox [role=option]")).toHaveCount(4);
    const before = scripts.length;
    await page.locator("hplus-listbox").evaluate((host) => {
      host.virtual = true;
    });
    await expect.poll(() => scripts.slice(before).some((url) => /\/dist\/.*virtual/.test(url))).toBe(true);
    await expect(page.locator("hplus-listbox [role=option]")).toHaveCount(4);
  });
});

for (const [name, attributes, count] of [
  ["complete", "", 300],
  ["virtual", "virtual", 10_000],
]) {
  for (const tag of tags) {
    test(`moving the highlight in a ${name} ${tag} touches two rows`, async ({ page }) => {
      await load(page, field(tag, attributes));
      await setItems(page, tag, count);
      await open(page, tag);
      await expect.poll(() => rowCount(page, tag)).toBeGreaterThan(5);
      await page.keyboard.press("Home");
      await page.keyboard.press("ArrowDown");
      const records = await page.locator(tag).evaluate(async (host) => {
        const root = host.shadowRoot;
        const found = [];
        const observer = new MutationObserver((batch) => found.push(...batch));
        observer.observe(root, { attributes: true, childList: true, characterData: true, subtree: true });
        const target = root.activeElement;
        target.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }));
        const keyboard = [...observer.takeRecords()];
        root
          .querySelector("[data-value=v4]")
          .dispatchEvent(new PointerEvent("pointermove", { bubbles: true, composed: true }));
        const pointer = [...observer.takeRecords()];
        observer.disconnect();
        const summary = (records) =>
          records.map((record) => `${record.attributeName ?? record.type}:${record.target.dataset.value ?? ""}`).sort();
        return [summary(keyboard), summary(pointer)];
      });
      const owners = tag === "hplus-select" ? 2 : 1;
      const references = Array(owners).fill("aria-activedescendant:");
      expect(records).toEqual([
        [...references, "data-highlighted:v1", "data-highlighted:v2"],
        [...references, "data-highlighted:v2", "data-highlighted:v4"],
      ]);
    });
  }
}

test.describe("paging", () => {
  for (const tag of tags) {
    for (const virtual of ["", "virtual"]) {
      test(`${tag} ${virtual || "complete"} requests each page once, near the end`, async ({ page }) => {
        await load(page, field(tag, `${virtual} has-more`), {
          before: `document.querySelector("${tag}").items = makeItems(50);
          window.loads = [];
          document.addEventListener("loadmore", (event) => {
            loads.push(event.detail.loadedCount);
            event.target.loading = true;
          });`,
        });
        const host = page.locator(tag);
        const loads = () => page.evaluate(() => window.loads);
        await open(page, tag);
        await expect.poll(() => rowCount(page, tag)).toBeGreaterThan(5);
        expect(await loads()).toEqual([]);
        if (virtual) await expect(host.locator("[role=option]").first()).toHaveAttribute("aria-setsize", "-1");

        await page.keyboard.press("End");
        await expect.poll(loads).toEqual([50]);
        await expect(host.locator("[part=content]")).toHaveAttribute("aria-busy", "true");
        await expect(host.locator("[part=loading]")).toHaveText("Loading options…");
        await expect(host.locator("[data-live-announcer]")).toHaveText("Loading options…");
        // More scrolling while the page loads asks for nothing.
        await page.keyboard.press("Home");
        await page.keyboard.press("End");
        await page.waitForTimeout(50);
        expect(await loads()).toEqual([50]);

        await host.evaluate((host) => {
          host.items = makeItems(100);
          host.loading = false;
        });
        await expect(host.locator("[part=loading]")).toBeHidden();
        await expect(host.locator("[data-live-announcer]")).toHaveText("");
        await page.waitForTimeout(50);
        expect(await loads()).toEqual([50]);
        // The highlight stays, and the next page follows it.
        await page.keyboard.press("ArrowDown");
        await expect.poll(() => active(page, tag)).toEqual(shown("v50"));
        await page.keyboard.press("End");
        await expect.poll(loads).toEqual([50, 100]);
        await host.evaluate((host) => {
          host.items = makeItems(120);
          host.hasMore = false;
          host.loading = false;
        });
        await page.keyboard.press("End");
        await expect.poll(() => active(page, tag)).toEqual(shown("v119"));
        await page.waitForTimeout(50);
        expect(await loads()).toEqual([50, 100]);
      });
    }
  }

  test("a failed page is requested again only when a person keeps scrolling", async ({ page }) => {
    await load(page, field("hplus-listbox", "has-more"), {
      before: `document.querySelector("hplus-listbox").items = makeItems(50);
      window.loads = 0;
      document.addEventListener("loadmore", (event) => {
        loads += 1;
        event.target.loading = true;
        setTimeout(() => { event.target.loading = false; }, 20);
      });`,
    });
    await open(page, "hplus-listbox");
    await page.keyboard.press("End");
    await expect.poll(() => page.evaluate(() => loads)).toBe(1);
    await page.waitForTimeout(150);
    expect(await page.evaluate(() => loads)).toBe(1);
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => page.evaluate(() => loads)).toBe(2);
  });

  test("an empty list asks for its first page, and arrow keys do not wrap before the end is known", async ({
    page,
  }) => {
    await load(page, field("hplus-listbox", "has-more"), {
      before: `document.addEventListener("loadmore", (event) => { if (!event.target.items) event.target.items = makeItems(30); });`,
    });
    await expect.poll(() => rowCount(page, "hplus-listbox")).toBe(30);
    await open(page, "hplus-listbox");
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowDown");
    expect(await active(page, "hplus-listbox")).toEqual(shown("v29"));
    await page.locator("hplus-listbox").evaluate((host) => {
      host.hasMore = false;
    });
    await page.keyboard.press("ArrowDown");
    expect(await active(page, "hplus-listbox")).toEqual(shown("v0"));
  });

  test("a loading list without options shows only the loading text, in the caller's words", async ({ page }) => {
    await load(page, field("hplus-select", "loading"), {
      before: `document.querySelector("hplus-select").i18n = { loading: "Lädt…" };`,
    });
    await open(page, "hplus-select");
    await expect(page.locator("hplus-select [part=loading]")).toHaveText("Lädt…");
    await expect(page.locator("hplus-select [part=empty]")).toBeHidden();
    await page.locator("hplus-select").evaluate((host) => {
      host.loading = false;
    });
    await expect(page.locator("hplus-select [part=empty]")).toBeVisible();
  });
});

test.describe("multiple selection", () => {
  for (const tag of tags) {
    test(`${tag} submits repeated entries, resets, validates, and restores`, async ({ page }) => {
      await load(page, field(tag, `multiple required value='["b","d"]'`, fruit));
      const host = page.locator(tag);
      const state = () => host.evaluate((host) => [host.value, host.values, host.defaultValues]);
      expect(await entries(page)).toEqual([
        ["field", "b"],
        ["field", "d"],
      ]);
      expect(await state()).toEqual(["b", ["b", "d"], ["b", "d"]]);
      await open(page, tag);
      await expect(host.locator("[role=listbox]")).toHaveAttribute("aria-multiselectable", "true");
      await expect(host.locator("[aria-selected=true]")).toHaveCount(2);

      // The list stays open, and every toggle reports one change.
      await host.locator("[data-value=a]").click();
      await host.locator("[data-value=b]").click();
      await expect(host.locator("[part=content]")).toBeVisible();
      expect(await events(page)).toEqual(["input", "change", "input", "change"]);
      expect(await entries(page)).toEqual([
        ["field", "d"],
        ["field", "a"],
      ]);
      await host.locator("[data-value=c]").click({ force: true });
      expect(await events(page)).toEqual([]);

      const saved = await host.evaluate((host) => {
        const [values] = [host.values];
        host.values = [];
        return { values, missing: host.validity.valueMissing, message: host.validationMessage };
      });
      expect(saved).toEqual({ values: ["d", "a"], missing: true, message: "Choose an option." });
      expect(await entries(page)).toEqual([]);

      await host.evaluate((host) => host.formStateRestoreCallback(JSON.stringify([["a", "d"], ""])));
      expect((await state())[1]).toEqual(["a", "d"]);
      await host.evaluate((host) => host.form.reset());
      expect((await state())[1]).toEqual(["b", "d"]);
      await host.evaluate((host) => {
        host.defaultValues = ["a"];
      });
      expect(await state()).toEqual(["a", ["a"], ["a"]]);
      expect(await events(page)).toEqual([]);

      // An identifier without its option is kept, and returns with it.
      await host.evaluate((host) => {
        host.values = ["later", "a", "a"];
      });
      expect((await state())[1]).toEqual(["a"]);
      await host.evaluate((host) => host.insertAdjacentHTML("beforeend", '<option value="later">Later</option>'));
      await expect.poll(async () => (await state())[1]).toEqual(["later", "a"]);
      await host.evaluate((host) => {
        host.name = "renamed";
      });
      expect(await entries(page)).toEqual([
        ["renamed", "later"],
        ["renamed", "a"],
      ]);
    });

    test(`${tag} without multiple keeps one plain string value`, async ({ page }) => {
      await load(page, field(tag, 'value="b"', fruit));
      const host = page.locator(tag);
      expect(await host.evaluate((host) => [host.value, host.values, host.defaultValue])).toEqual(["b", ["b"], "b"]);
      await open(page, tag);
      await expect(host.locator("[role=listbox]")).not.toHaveAttribute("aria-multiselectable", /.*/);
      await host.locator("[data-value=b]").click();
      expect(await events(page)).toEqual([]);
      if (tag !== "hplus-listbox") await expect(host.locator("[part=content]")).toBeHidden();
      // Frameworks can set the values before `multiple`.
      const values = await host.evaluate((host) => {
        host.values = ["a", "d"];
        const single = host.values;
        host.multiple = true;
        const several = host.values;
        host.multiple = false;
        return [single, several, host.values];
      });
      expect(values).toEqual([["a"], ["a", "d"], ["a"]]);
    });
  }

  test("a multiple select shows its labels and clears them together", async ({ page }) => {
    await load(page, field("hplus-select", `multiple value='["a","d"]'`, fruit));
    const host = page.locator("hplus-select");
    await expect(host.locator("[part=value-text]")).toHaveText("Apple, Date");
    await page.getByRole("button", { name: "Clear Field" }).click();
    await expect(host.locator("[part=value-text]")).toHaveText("Choose an option…");
    expect(await events(page)).toEqual(["input", "change"]);
    // Typing on the closed field moves to an option instead of replacing a selection.
    await host.locator("[part=trigger]").focus();
    await page.keyboard.press("d");
    expect(await active(page, "hplus-select")).toEqual(shown("d"));
    expect(await entries(page)).toEqual([]);
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    expect(await entries(page)).toEqual([["field", "d"]]);
  });

  test("searching a multiple combobox keeps the selection", async ({ page }) => {
    await load(page, field("hplus-combobox", `multiple value='["a"]'`, fruit));
    const host = page.locator("hplus-combobox"),
      input = host.locator("input");
    await expect(input).toHaveValue("");
    await expect(host.locator("[part=value-text]")).toHaveText("Apple");
    await expect(input).toHaveAttribute("aria-description", "Apple");
    await input.fill("da");
    expect(await events(page)).toEqual(["input"]);
    expect(await entries(page)).toEqual([["field", "a"]]);
    await input.press("ArrowDown");
    await input.press("Enter");
    expect(await events(page)).toEqual(["input", "change"]);
    expect(await entries(page)).toEqual([
      ["field", "a"],
      ["field", "d"],
    ]);
    // Choosing clears the query, and the complete list stays open for the next option.
    await expect(input).toHaveValue("");
    await expect(input).toBeFocused();
    await expect(host.locator("[role=option]:visible")).toHaveCount(4);
    await host.locator("[data-value=b]").click();
    await expect(input).toBeFocused();
    expect(await host.evaluate((host) => host.values)).toEqual(["a", "d", "b"]);
    await input.press("Escape");
    await expect(host.locator("[part=content]")).toBeHidden();
    await expect(host.locator("[part=value-text]")).toHaveText("Apple, Date, Banana");
  });
});

test.describe("listbox", () => {
  const listbox = (page) => page.getByRole("listbox", { name: "Field", exact: true });

  test("the keyboard moves, wraps, skips disabled options, and selects", async ({ page }) => {
    await load(page, field("hplus-listbox", "", fruit));
    await page.keyboard.press("Tab");
    await expect(listbox(page)).toBeFocused();
    await expect(listbox(page)).toHaveAttribute("aria-orientation", "vertical");
    expect(await active(page, "hplus-listbox")).toEqual(shown("a"));
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    expect(await active(page, "hplus-listbox")).toEqual(shown("d"));
    await page.keyboard.press("ArrowDown");
    expect(await active(page, "hplus-listbox")).toEqual(shown("a"));
    await page.keyboard.press("ArrowLeft");
    expect(await active(page, "hplus-listbox")).toEqual(shown("a"));
    // Moving does not select.
    expect(await entries(page)).toEqual([]);
    await page.keyboard.press("b");
    await page.keyboard.press("Enter");
    expect(await entries(page)).toEqual([["field", "b"]]);
    await page.keyboard.press("End");
    await page.waitForTimeout(600);
    await page.keyboard.press("Space");
    expect(await entries(page)).toEqual([["field", "d"]]);
    expect(await events(page)).toEqual(["input", "change", "input", "change"]);
    await page.keyboard.press("Tab");
    // WebKit on macOS leaves buttons out of the tab order, so the next stop differs.
    await expect(listbox(page)).not.toBeFocused();
    await page.locator("hplus-listbox").focus();
    await expect(listbox(page)).toBeFocused();
    expect(await active(page, "hplus-listbox")).toEqual(shown("d"));
  });

  for (const [dir, back, forward] of [
    ["ltr", "ArrowLeft", "ArrowRight"],
    ["rtl", "ArrowRight", "ArrowLeft"],
  ]) {
    test(`a horizontal ${dir} list follows the reading direction, also when virtual`, async ({ page }) => {
      await load(page, field("hplus-listbox", 'orientation="horizontal"'), { dir });
      for (const [virtual, count] of [
        [false, 40],
        [true, 2_000],
      ]) {
        await page.locator("hplus-listbox").evaluate(
          (host, [virtual, count]) => {
            host.virtual = virtual;
            host.items = makeItems(count);
          },
          [virtual, count],
        );
        await expect.poll(() => rowCount(page, "hplus-listbox")).toBeGreaterThan(5);
        await listbox(page).focus();
        await page.keyboard.press("Home");
        await expect(listbox(page)).toHaveAttribute("aria-orientation", "horizontal");
        await page.keyboard.press(forward);
        await page.keyboard.press(forward);
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press(back);
        await expect.poll(() => active(page, "hplus-listbox")).toEqual(shown("v1"));
        await page.keyboard.press("End");
        await expect.poll(() => active(page, "hplus-listbox")).toEqual(shown(`v${count - 1}`));
        if (virtual) expect(await rowCount(page, "hplus-listbox")).toBeLessThanOrEqual(64);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    });
  }

  for (const orientation of ["vertical", "horizontal"])
    test(`a ${orientation} virtual list reaches an option before its rows are measured`, async ({ page }) => {
      await load(page, field("hplus-listbox", `orientation="${orientation}" virtual`));
      await setItems(page, "hplus-listbox", 10);
      await expect.poll(() => rowCount(page, "hplus-listbox")).toBeGreaterThan(5);
      await listbox(page).focus();
      for (const [key, value] of [
        ["End", "v1999"],
        ["Home", "v0"],
      ]) {
        // The key arrives in the same task as the new rows, so their real size is still unknown.
        await listbox(page).evaluate((list, key) => {
          const { host } = list.getRootNode();
          host.items = [];
          host.items = makeItems(2_000);
          list.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, composed: true }));
        }, key);
        await expect.poll(() => active(page, "hplus-listbox")).toEqual(shown(value));
      }
    });

  test("a press selects the option under the pointer without scrolling first", async ({ page }) => {
    await load(page, field("hplus-listbox", 'value="v90"'), {
      before: 'document.querySelector("hplus-listbox").items = makeItems(100);',
    });
    const content = page.locator("hplus-listbox [part=content]");
    await expect.poll(() => content.evaluate((list) => list.scrollTop)).toBeGreaterThan(1_000);
    await content.evaluate((list) => {
      list.scrollTop = 0;
    });
    await page.locator("hplus-listbox [data-value=v2]").click();
    expect(await entries(page)).toEqual([["field", "v2"]]);
    expect(await content.evaluate((list) => list.scrollTop)).toBe(0);
    await expect(content).toBeFocused();
  });

  test("labels, descriptions, disabling, validation, and touched state follow the form contract", async ({ page }) => {
    await load(
      page,
      `<form><fieldset><label for="list">Fruit</label><p id="help">Pick one.</p><hplus-listbox id="list" name="fruit" aria-describedby="help" required>${fruit}</hplus-listbox></fieldset><button>Go</button></form>`,
    );
    const host = page.locator("#list");
    const list = page.getByRole("listbox", { name: "Fruit", exact: true });
    await expect(list).toHaveAttribute("aria-description", "Pick one.");
    await expect(list).toHaveAttribute("aria-required", "true");
    await expect(list).toHaveAttribute("aria-invalid", "false");
    await page.getByText("Fruit", { exact: true }).click();
    await expect(list).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(list).toHaveAttribute("aria-invalid", "true");
    await expect(host).toHaveAttribute("data-touched", "");
    await page.getByRole("button", { name: "Go" }).click();
    await expect(list).toBeFocused();
    expect(await host.evaluate((host) => host.validationMessage)).toBe("Choose an option.");
    await page.keyboard.press("Enter");
    await expect(list).toHaveAttribute("aria-invalid", "false");
    expect(await entries(page)).toEqual([["fruit", "a"]]);
    await host.evaluate((host) => host.form.reset());
    await expect(host).not.toHaveAttribute("data-touched", /.*/);
    expect(await entries(page)).toEqual([]);

    await host.evaluate((host) => {
      host.value = "b";
      host.closest("fieldset").disabled = true;
    });
    await expect(list).toHaveAttribute("aria-disabled", "true");
    expect(await entries(page)).toEqual([]);
    await host.locator("[data-value=d]").click({ force: true });
    await expect(host.locator("[data-value=d]")).not.toHaveAttribute("data-highlighted", /.*/);
    // The list is part of the page, so its live region must not add a status to it.
    await expect(page.getByRole("status")).toHaveCount(0);
    await host.evaluate((host) => {
      host.closest("fieldset").disabled = false;
    });
    expect(await entries(page)).toEqual([["fruit", "b"]]);
    await host.evaluate((host) => host.clear());
    expect(await entries(page)).toEqual([]);
  });

  for (const tag of tags)
    test(`${tag} keeps its content and gets focus when the browser reports an error`, async ({ page }) => {
      await load(
        page,
        `<form><${tag} aria-label="Field" name="field" required>${fruit}</${tag}><button>Go</button></form>`,
      );
      const host = page.locator(tag);
      const drawn = () =>
        host.evaluate((host) =>
          [...host.shadowRoot.querySelectorAll("*")]
            .filter((node) => node.getClientRects().length)
            .map((node) => node.getAttribute("part") ?? node.localName),
        );
      const before = await drawn();
      await page.getByRole("button", { name: "Go", exact: true }).click();
      await expect(host).toHaveAttribute("data-touched", "");
      const target = tag === "hplus-listbox" ? "content" : tag === "hplus-select" ? "trigger" : "input";
      await expect(host.locator(`[part=${target}]`)).toBeFocused();
      // WebKit on Linux stops drawing the children of the element that holds the message.
      await page.waitForTimeout(100);
      expect(await drawn()).toEqual(before);
      // Reporting the same error again returns focus to the field.
      await host.evaluate((host) => {
        host.shadowRoot.activeElement.blur();
        host.reportValidity();
      });
      await expect(host.locator(`[part=${target}]`)).toBeFocused();
      // A disabled field takes no focus, not even through the element that holds the message.
      await host.evaluate((host) => {
        document.activeElement.blur();
        host.disabled = true;
        host.click();
      });
      expect(await page.evaluate(() => document.activeElement.localName)).toBe("body");
    });

  test("i18n replaces every string and restores English", async ({ page }) => {
    await load(page, '<form><hplus-listbox name="field" required loading></hplus-listbox></form>', {
      before: `document.querySelector("hplus-listbox").i18n = { label: "Auswahl", required: "Bitte wählen.", empty: "Leer", loading: "Lädt…" };`,
    });
    const strings = () =>
      page
        .locator("hplus-listbox")
        .evaluate((host) => [
          host.shadowRoot.querySelector("[role=listbox]").getAttribute("aria-label"),
          host.validationMessage,
          host.shadowRoot.querySelector("[part=empty]").textContent,
          host.shadowRoot.querySelector("[part=loading]").textContent,
        ]);
    expect(await strings()).toEqual(["Auswahl", "Bitte wählen.", "Leer", "Lädt…"]);
    await page.locator("hplus-listbox").evaluate((host) => {
      host.i18n = null;
    });
    expect(await strings()).toEqual(["Options", "Choose an option.", "No options found.", "Loading options…"]);
  });
});

test("lists in every state have no automatically detectable WCAG A or AA violations", async ({ page }) => {
  await load(
    page,
    `<form><label for="one">One</label><hplus-listbox id="one" value="a" required>${fruit}</hplus-listbox>
    <label for="many">Many</label><hplus-listbox id="many" multiple orientation="horizontal" value='["a","b"]'>${fruit}</hplus-listbox>
    <label for="data">Data</label><hplus-listbox id="data" virtual has-more loading></hplus-listbox>
    <label for="none">None</label><hplus-listbox id="none"></hplus-listbox>
    <label for="off">Off</label><hplus-listbox id="off" disabled>${fruit}</hplus-listbox>
    <label for="pick">Pick</label><hplus-select id="pick" multiple virtual loading></hplus-select>
    <label for="find">Find</label><hplus-combobox id="find" multiple value='["a"]'>${fruit}</hplus-combobox></form>`,
    {
      before: `for (const id of ["data", "pick"]) document.getElementById(id).items = makeItems(1000).map((item) => ({ ...item, description: "Detail" }));`,
    },
  );
  await page.addScriptTag({ path: axePath });
  const violations = () =>
    page.evaluate(async () => {
      const { violations } = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
      return violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target.join(" ")) }));
    });
  await page.locator("#data [part=content]").focus();
  await expect.poll(() => rowCount(page, "#data")).toBeGreaterThan(5);
  expect(await violations()).toEqual([]);
  for (const id of ["#pick", "#find"]) {
    await page.locator(`${id} [part=trigger]`).click();
    await expect.poll(() => rowCount(page, id)).toBeGreaterThan(3);
    expect(await violations()).toEqual([]);
    await page.keyboard.press("Escape");
  }
});
