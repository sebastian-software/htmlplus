import { test, expect } from "playwright/test";

test("native.css restores assigned controls and geometry after a layered document reset", async ({ page }) => {
  await page.route("**/light-dom", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><head>
        <style>
          @layer cssplus.reset {
            :where(p, hr) { margin: unset; }
            :where(input, textarea, select) { border: unset; padding: unset; }
            :where(img) { block-size: auto; }
          }
        </style>
        <script type="module" src="/dist/src/index.js"></script>
      </head><body>
        <form><hplus-field><input name="city" value="Berlin"></hplus-field>
          <hplus-field><textarea></textarea></hplus-field><hplus-field><select><option>One</option></select></hplus-field>
        </form>
        <hplus-toolbar aria-label="Actions"><button>Copy</button><hr><button>Paste</button></hplus-toolbar>
        <hplus-atom style="--plus-atom-icon-size: 24px"><img slot="icon" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='20'/%3E">Label</hplus-atom>
        <hplus-collapsible><p>Body</p></hplus-collapsible>
        <input id="plain"><hr id="outside">
      </body></html>`,
    }),
  );
  await page.goto("/light-dom");
  await page.waitForFunction(() => customElements.get("hplus-toolbar") && customElements.get("hplus-atom"));
  const city = page.locator("hplus-field input");
  const divider = page.locator("hplus-toolbar hr");
  const icon = page.locator("hplus-atom img");
  await expect(city).toHaveCSS("padding", "0px");
  await expect(divider).toHaveCSS("margin", "0px");
  await expect(icon).toHaveCSS("height", "12px");
  await city.fill("Paris");

  await page.addStyleTag({ url: "/dist/native.css" });
  for (const selector of ["input", "select", "textarea"]) {
    const field = page.locator("hplus-field " + selector);
    await expect(field).toHaveCSS("border-width", "1px");
    await expect(field).toHaveCSS("padding", "8px 12px");
  }
  await expect(city).toBeFocused();
  expect(await page.locator("form").evaluate((form) => new FormData(form).get("city"))).toBe("Paris");
  await expect(page.locator("#plain")).toHaveCSS("padding", "0px");
  await expect(page.locator("#outside")).toHaveCSS("margin", "0px");
  await expect(page.locator("hplus-collapsible p")).toHaveCSS("margin", "0px");
  await expect(divider).toHaveCSS("margin", "0px 4px");
  await page.locator("hplus-toolbar").evaluate((host) => host.setAttribute("orientation", "vertical"));
  await expect(divider).toHaveCSS("margin", "4px 0px");
  await expect(icon).toHaveCSS("height", "24px");
  await page.addStyleTag({ content: ":where(hr) { margin: 3px } :where(img) { block-size: 18px }" });
  await expect(divider).toHaveCSS("margin", "3px");
  await expect(icon).toHaveCSS("height", "18px");
});
