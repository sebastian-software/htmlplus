import { test, expect } from "playwright/test";

async function load(page, { meta = "", nativeOnly = false } = {}) {
  await page.route("**/schemes", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><head>
      ${meta ? `<meta name="color-scheme" content="${meta}">` : ""}
      <link rel="stylesheet" href="/dist/themes.css">
      ${nativeOnly ? '<link rel="stylesheet" href="/dist/native.css">' : '<script type="module" src="/dist/src/index.js"></script>'}
      </head><body>
      <form><section>
        <input aria-label="Reference" id="plain">
        <hplus-field><input name="city" aria-label="City"></hplus-field>
        ${nativeOnly ? "" : '<hplus-iban name="iban" aria-label="IBAN" value="DE89370400440532013000"></hplus-iban>'}
      </section></form>
      </body></html>`,
    }),
  );
  await page.goto("/schemes");
  if (!nativeOnly) await page.waitForFunction(() => customElements.get("hplus-iban"));
}

const white = "rgb(255, 255, 255)";
const ink = "rgb(23, 23, 23)";
const paper = "rgb(250, 250, 250)";

const adaptivePalette = `form {
  --plus-background: light-dark(#fff, #171717);
  --plus-foreground: light-dark(#171717, #fafafa);
}`;

async function expectScheme(page, scheme) {
  for (const selector of ["#plain", "hplus-field input", "hplus-iban input"]) {
    await expect(page.locator(selector)).toHaveCSS("color-scheme", scheme);
  }
}

async function expectPalette(page, foreground, background) {
  for (const selector of ["hplus-field input", "hplus-iban input"]) {
    await expect(page.locator(selector)).toHaveCSS("color", foreground);
    await expect(page.locator(selector)).toHaveCSS("background-color", background);
  }
}

test("loading components and presets preserves the document default and neutral fallbacks", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await load(page);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "normal");
  await expectPalette(page, ink, white);
  // A browser scheme alone does not supply a component palette.
  await page.addStyleTag({ content: ":root { color-scheme: light dark }" });
  await expectScheme(page, "light dark");
  await expectPalette(page, ink, white);
});

test("HTML opt-in drives light-dark() in slotted and shadow editors without losing edits", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await load(page, { meta: "light dark" });
  // The computed scheme may still be normal with a meta tag. Check the used colors.
  await page.addStyleTag({ content: adaptivePalette });
  const city = page.locator("hplus-field input");
  await city.fill("Berlin");
  const values = () => page.locator("form").evaluate((form) => [...new FormData(form)]);
  const initial = await values();
  expect(initial).toContainEqual(["city", "Berlin"]);
  await expectPalette(page, ink, white);
  await page.emulateMedia({ colorScheme: "dark" });
  await expectPalette(page, paper, ink);
  await page.locator("section").evaluate((el) => (el.style.colorScheme = "light"));
  await expectPalette(page, ink, white);
  await page.locator("section").evaluate((el) => el.style.removeProperty("color-scheme"));
  await expectPalette(page, paper, ink);
  await expect(city).toBeFocused();
  expect(await values()).toEqual(initial);
});

test("explicit presets own the scheme and palette only in their subtree", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await load(page);
  await page.locator("form").evaluate((form) => (form.className = "hp-dark"));
  await expectPalette(page, paper, ink);
  await page.locator("section").evaluate((el) => (el.className = "hp-light"));
  await page.emulateMedia({ colorScheme: "dark" });
  await expectPalette(page, ink, white);
  await expectScheme(page, "light");
  await page.locator("section").evaluate((el) => el.removeAttribute("class"));
  await expectPalette(page, paper, ink);
  await expectScheme(page, "dark");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "normal");
});

test("the optional native stylesheet honors fixed and local schemes before registration", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await load(page, { nativeOnly: true, meta: "dark" });
  await page.addStyleTag({ content: adaptivePalette });
  const input = page.locator("hplus-field input");
  await expect(input).toHaveCSS("background-color", ink);
  await expect(input).toHaveCSS("color", paper);
  await page.locator("section").evaluate((el) => (el.className = "hp-light"));
  await expect(input).toHaveCSS("background-color", white);
  await expect(input).toHaveCSS("color", ink);
  await expect(input).toHaveCSS("color-scheme", "light");
});
