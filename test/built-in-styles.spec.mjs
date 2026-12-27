import { test, expect } from "playwright/test";

const bareMarkup = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><script type="module" src="/dist/src/index.js"></script></head><body>
<form id="bare-form">
<label for="bare-iban">IBAN</label><hplus-iban id="bare-iban" name="iban" value="DE89370400440532013000"></hplus-iban>
<label for="bare-bic">BIC</label><hplus-bic id="bare-bic" name="bic" value="COBADEFFXXX"></hplus-bic>
<label for="bare-otp">Code</label><hplus-otp id="bare-otp" name="code" value="004271"></hplus-otp>
<label for="bare-duration">Duration</label><hplus-duration id="bare-duration" name="duration" value="1h 30m"></hplus-duration>
<label for="bare-interval">Budget</label><hplus-interval id="bare-interval" name="budget" value="[200,800]"></hplus-interval>
<label for="bare-tags">Topics</label><hplus-tags id="bare-tags" name="topics" value='["Ag","gyp","HTML"]'></hplus-tags>
<label for="bare-segmented">Delivery</label><hplus-segmented id="bare-segmented" name="delivery" value="standard"><option value="economy">Economy</option><option value="standard">Standard</option></hplus-segmented>
<label for="bare-switch">Updates</label><hplus-switch id="bare-switch" name="updates" checked></hplus-switch>
</form></body></html>`;

test.beforeEach(async ({ page }) => {
  await page.route("**/bare-controls", (route) => route.fulfill({ contentType: "text/html", body: bareMarkup }));
  await page.goto("/bare-controls");
  await page.waitForFunction(() => customElements.get("hplus-tags") && document.querySelector("hplus-tags").shadowRoot);
});

test("all elements provide their base typography and sizes without a document stylesheet", async ({ page }) => {
  expect(await page.evaluate(() => document.querySelectorAll("link[rel=stylesheet], style, .hp-shadcn").length)).toBe(
    0,
  );
  const editors = page.locator("hplus-iban input, hplus-bic input, hplus-duration input, hplus-interval input");
  for (const editor of await editors.all()) {
    const metrics = await editor.evaluate((element) => {
      const css = getComputedStyle(element);
      return { fontSize: css.fontSize, lineHeight: css.lineHeight, height: element.getBoundingClientRect().height };
    });
    expect(metrics).toEqual({ fontSize: "14px", lineHeight: "20px", height: 40 });
  }
  for (const selector of ["hplus-tags [part=control]", "hplus-segmented [part=control]"])
    expect(await page.locator(selector).evaluate((element) => element.getBoundingClientRect().height)).toBe(40);
  expect(
    await page.locator("hplus-switch [part=track]").evaluate((element) => element.getBoundingClientRect().height),
  ).toBe(24);
});

test("tag text, SVG, and native editor align and the remove button stays operable", async ({ page }) => {
  const metrics = await page
    .locator("hplus-tags [part=tag]")
    .first()
    .evaluate((tag) => {
      const label = tag.querySelector("[part=tag-label]");
      const button = tag.querySelector("button");
      const icon = button.querySelector("svg");
      const center = (element) => {
        const box = element.getBoundingClientRect();
        return box.y + box.height / 2;
      };
      const css = getComputedStyle(label);
      return {
        labelCenter: center(label),
        buttonCenter: center(button),
        iconCenter: center(icon),
        buttonWidth: button.getBoundingClientRect().width,
        iconWidth: icon.getBoundingClientRect().width,
        fontSize: css.fontSize,
        lineHeight: css.lineHeight,
        hidden: icon.getAttribute("aria-hidden"),
      };
    });
  expect(Math.abs(metrics.labelCenter - metrics.iconCenter)).toBeLessThan(0.5);
  expect(Math.abs(metrics.buttonCenter - metrics.iconCenter)).toBeLessThan(0.5);
  expect(metrics).toMatchObject({
    buttonWidth: 24,
    iconWidth: 12,
    fontSize: "12px",
    lineHeight: "16px",
    hidden: "true",
  });
  await page.getByRole("button", { name: "Remove gyp", exact: true }).focus();
  await page.keyboard.press("Enter");
  expect(await page.locator("hplus-tags").evaluate((element) => element.value)).toEqual(["Ag", "HTML"]);
  await expect(page.getByRole("textbox", { name: "Topics", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Remove HTML", exact: true }).focus();
  await page.locator("hplus-tags").evaluate((field) => {
    field.value = ["forms", "accessibility"];
  });
  await expect(page.getByRole("button", { name: "Remove accessibility", exact: true })).toBeFocused();
});

test("default tags wrap long content and scale at 200 percent text size", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.querySelector("hplus-tags").value = ["accessibility-with-a-very-long-label-and-no-spaces", "日本語", "Ag"];
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const button = page.getByRole("button", { name: "Remove Ag", exact: true });
  await expect(button).toHaveCSS("width", "48px");
  await expect(button).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("built-in-tags-mobile-200.png"), fullPage: true });
});

test("public tokens and parts override the built-in base without an adapter class", async ({ page }) => {
  await page.addStyleTag({
    content:
      "hplus-iban { --plus-control-height: 3rem; --plus-font-size: 1rem; --plus-radius: 0; } hplus-tags::part(remove-icon) { width: 1rem; height: 1rem; stroke-width: 3; }",
  });
  expect(
    await page.locator("hplus-iban input").evaluate((input) => {
      const css = getComputedStyle(input);
      return { height: css.height, fontSize: css.fontSize, radius: css.borderRadius };
    }),
  ).toEqual({ height: "48px", fontSize: "16px", radius: "0px" });
  expect(
    await page
      .locator("hplus-tags [part=remove-icon]")
      .first()
      .evaluate((icon) => getComputedStyle(icon).width),
  ).toBe("16px");
  expect(await page.locator("#bare-form").evaluate((form) => new FormData(form).get("iban"))).toBe(
    "DE89370400440532013000",
  );
});

const buttonGroup = (attributes = "") => `<div class="hp-button-group" role="group" aria-label="Actions" ${attributes}>
  <button class="hp-button" type="button">One</button>
  <button class="hp-button" type="button">Two</button>
  <hplus-toggle>Three, a longer label</hplus-toggle>
</div>`;

/** Boxes, corner radii in physical order (top left, top right, bottom right, bottom left), and stacking per control. */
const groupLayout = (group) =>
  [...group.children].map((child) => {
    const control = child.shadowRoot?.querySelector("button") ?? child;
    const css = getComputedStyle(control);
    const { left, right, top, bottom, width, height } = control.getBoundingClientRect();
    return {
      box: { left, right, top, bottom, width, height },
      square: [
        css.borderTopLeftRadius,
        css.borderTopRightRadius,
        css.borderBottomRightRadius,
        css.borderBottomLeftRadius,
      ].map((radius) => radius === "0px"),
      zIndex: getComputedStyle(child).zIndex,
    };
  });

async function loadGroups(page) {
  await page.route("**/button-groups", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><head><title>Groups</title><link rel="stylesheet" href="/dist/native.css"><script type="module" src="/dist/src/index.js"></script></head><body><main>
        <div>${buttonGroup('id="row"')}</div><div dir="rtl">${buttonGroup('id="rtl"')}</div>
        <div>${buttonGroup('id="column" data-orientation="vertical"')}</div>
      </main></body></html>`,
    }),
  );
  await page.goto("/button-groups");
  await page.waitForFunction(() => document.querySelector("hplus-toggle")?.shadowRoot);
}

test("a button group joins native buttons and toggles in a row, a column, and RTL", async ({ page }) => {
  await loadGroups(page);
  const row = await page.locator("#row").evaluate(groupLayout);
  expect(row.map(({ square }) => square)).toEqual([
    [false, true, true, false],
    [true, true, true, true],
    [true, false, false, true],
  ]);
  const rtl = await page.locator("#rtl").evaluate(groupLayout);
  expect(rtl.map(({ square }) => square)).toEqual([
    [true, false, false, true],
    [true, true, true, true],
    [false, true, true, false],
  ]);
  const column = await page.locator("#column").evaluate(groupLayout);
  expect(column.map(({ square }) => square)).toEqual([
    [false, false, true, true],
    [true, true, true, true],
    [true, true, false, false],
  ]);
  for (const index of [1, 2]) {
    expect(row[index - 1].box.right - row[index].box.left).toBeCloseTo(1, 1);
    expect(rtl[index].box.right - rtl[index - 1].box.left).toBeCloseTo(1, 1);
    expect(column[index - 1].box.bottom - column[index].box.top).toBeCloseTo(1, 1);
    expect(row[index].box.height).toBeCloseTo(row[0].box.height, 1);
    expect(column[index].box.width).toBeCloseTo(column[0].box.width, 1);
  }
  // Filled buttons have no border of their own, so the divider is the only edge between them.
  const divider = (selector, side) =>
    page.locator(selector).evaluate((button, name) => getComputedStyle(button)[name], side);
  const transparent = "rgba(0, 0, 0, 0)";
  expect(await divider("#row > :nth-child(1)", "borderLeftColor")).toBe(transparent);
  expect(await divider("#row > :nth-child(2)", "borderLeftColor")).not.toBe(transparent);
  expect(await divider("#rtl > :nth-child(2)", "borderRightColor")).not.toBe(transparent);
  expect(await divider("#column > :nth-child(2)", "borderTopColor")).not.toBe(transparent);
});

test("hovered, pressed, and focused controls rise above their group neighbors", async ({ page }) => {
  await loadGroups(page);
  const layers = () => page.locator("#row").evaluate(groupLayout);
  const zIndex = async () => (await layers()).map((item) => item.zIndex);
  expect(await zIndex()).toEqual(["auto", "auto", "auto"]);
  await page.locator("#row > :nth-child(2)").hover();
  expect(await zIndex()).toEqual(["auto", "1", "auto"]);
  await page.mouse.move(0, 0);
  await page.locator("#row hplus-toggle").evaluate((toggle) => (toggle.pressed = true));
  expect(await zIndex()).toEqual(["auto", "auto", "1"]);
  // A key press makes the programmatic focus below keyboard-visible.
  await page.keyboard.press("Shift");
  await page.locator("#row > :nth-child(1)").focus();
  expect(await zIndex()).toEqual(["2", "auto", "1"]);
  await page.locator("#row hplus-toggle button").focus();
  expect(await zIndex()).toEqual(["auto", "auto", "2"]);
});
