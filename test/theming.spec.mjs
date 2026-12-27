import { test, expect } from "playwright/test";

const markup = `<!doctype html><html lang="en"><head><script type="module" src="/dist/src/index.js"></script></head><body>
<form id="theme-form"><div id="scope">
<hplus-iban name="iban" value="DE89370400440532013000" aria-label="IBAN"></hplus-iban>
<hplus-bic name="bic" value="COBADEFFXXX" aria-label="BIC"></hplus-bic>
<hplus-otp name="code" value="004271" aria-label="Code"></hplus-otp>
<hplus-duration name="duration" value="1h" aria-label="Duration"></hplus-duration>
<hplus-interval name="budget" value="[1,2]" aria-label="Budget"></hplus-interval>
<hplus-tags name="tags" value='["forms"]' aria-label="Tags"></hplus-tags>
<hplus-switch name="updates" checked aria-label="Updates"></hplus-switch>
<hplus-segmented name="delivery" value="a" aria-label="Delivery"><option value="a">A</option><option value="b">B</option></hplus-segmented>
<hplus-toggle name="priority" pressed>Priority</hplus-toggle>
<hplus-checkbox checked name="check" aria-label="Check">Check</hplus-checkbox>
<hplus-radio-group name="radio" value="a" aria-label="Radio"><option value="a">A</option></hplus-radio-group>
<hplus-toggle-group name="toggles" value='["a"]' aria-label="Toggles"><option value="a">A</option></hplus-toggle-group>
<hplus-number-input name="number" value="2" aria-label="Number"></hplus-number-input>
<hplus-password-input name="password" value="demo" aria-label="Password"></hplus-password-input>
<hplus-editable name="title" value="Draft" aria-label="Title"></hplus-editable>
<hplus-file-upload name="files" aria-label="Files"></hplus-file-upload>
<hplus-tabs aria-label="Profile"><section data-value="a" data-label="Profile"><input name="display_name" value="Ada" aria-label="Name"></section></hplus-tabs>
<hplus-accordion><section data-value="a" data-label="Details"><input name="note" value="Hello" aria-label="Note"></section></hplus-accordion>
<hplus-collapsible label="Details" open><p>Content</p></hplus-collapsible>
<hplus-progress value="40" aria-label="Upload"></hplus-progress>
<hplus-avatar alt="Ada Lovelace" fallback="AL"></hplus-avatar>
<hplus-date-input name="date" value="2028-02-29" aria-label="Date"></hplus-date-input>
<hplus-toolbar aria-label="Actions"><button type="button">Act</button></hplus-toolbar>
<div id="nested"><hplus-iban id="nested-iban" aria-label="Nested IBAN"></hplus-iban></div>
</div></form></body></html>`;
async function bare(page) {
  await page.route("**/theme-controls", (route) => route.fulfill({ contentType: "text/html", body: markup }));
  await page.goto("/theme-controls");
  await page.waitForFunction(() => document.querySelector("hplus-tabs")?.shadowRoot?.querySelector("[role=tab]"));
}
const data = (page) => page.locator("#theme-form").evaluate((form) => [...new FormData(form)]);

test("public theme tokens inherit through every shadow root and allow nested and host overrides", async ({ page }) => {
  await bare(page);
  const before = await data(page);
  await page.addStyleTag({
    content:
      ":root { --plus-foreground: #123456; --plus-background: #f1f5f9; --plus-radius: 20px; } #nested { --plus-background: #e0f2fe; --plus-radius: 10px; } #nested-iban { --plus-foreground: #0c4a6e; }",
  });
  for (const tag of [
    "iban",
    "bic",
    "otp",
    "duration",
    "interval",
    "tags",
    "switch",
    "segmented",
    "toggle",
    "tabs",
    "accordion",
    "collapsible",
    "progress",
    "avatar",
    "checkbox",
    "radio-group",
    "toggle-group",
    "number-input",
    "password-input",
    "editable",
    "file-upload",
    "date-input",
    "toolbar",
  ]) {
    await expect(page.locator(`#scope > hplus-${tag}`)).toHaveCSS("color", "rgb(18, 52, 86)");
  }
  await expect(page.locator("#scope > hplus-iban input")).toHaveCSS("background-color", "rgb(241, 245, 249)");
  await expect(page.locator("#scope > hplus-iban input")).toHaveCSS("border-radius", "16px");
  await expect(page.locator("#nested-iban input")).toHaveCSS("background-color", "rgb(224, 242, 254)");
  await expect(page.locator("#nested-iban input")).toHaveCSS("border-radius", "8px");
  await expect(page.locator("#nested-iban input")).toHaveCSS("color", "rgb(12, 74, 110)");
  await page.addStyleTag({
    content:
      "#scope { --plus-shadow-inset: none; } #nested-iban { --plus-shadow-inset: inset 0 2px 3px rgb(0 0 0 / .2); }",
  });
  await expect(page.locator("#scope > hplus-iban input")).toHaveCSS("box-shadow", "none");
  await expect(page.locator("#nested-iban input")).toHaveCSS("box-shadow", /inset/);
  expect(await data(page)).toEqual(before);
});

test("primary, accent, secondary, input, border, ring, and destructive retain distinct roles", async ({ page }) => {
  await bare(page);
  await page.addStyleTag({
    content:
      "#scope { --plus-primary:#065f46; --plus-primary-foreground:#ecfdf5; --plus-accent:#fef3c7; --plus-accent-foreground:#78350f; --plus-secondary:#dbeafe; --plus-secondary-foreground:#1e3a8a; --plus-border:#9333ea; --plus-input:#0369a1; --plus-ring:#c2410c; --plus-destructive:#be123c; }",
  });
  const button = page.locator("hplus-toggle button");
  await expect(button).toHaveCSS("background-color", "rgb(6, 95, 70)");
  await expect(button).toHaveCSS("color", "rgb(236, 253, 245)");
  await expect(page.locator("hplus-switch [part=track]")).toHaveCSS("background-color", "rgb(6, 95, 70)");
  await expect(page.locator("hplus-tags [part=tag]")).toHaveCSS("background-color", "rgb(219, 234, 254)");
  await expect(page.locator("hplus-tags [part=tag]")).toHaveCSS("color", "rgb(30, 58, 138)");
  await expect(page.locator("#scope > hplus-iban input")).toHaveCSS("border-color", "rgb(3, 105, 161)");
  await expect(page.locator("hplus-accordion [part=item]")).toHaveCSS("border-bottom-color", "rgb(147, 51, 234)");
  await button.click();
  await button.hover();
  await expect(button).toHaveCSS("background-color", "rgb(254, 243, 199)");
  await expect(button).toHaveCSS("color", "rgb(120, 53, 15)");
  const editor = page.locator("#scope > hplus-iban input");
  await editor.focus();
  await expect(editor).toHaveCSS("outline-color", "rgb(194, 65, 12)");
  await page.locator("#scope > hplus-iban").evaluate((host) => {
    host.setCustomValidity("Account rejected");
    host.reportValidity();
  });
  await expect(editor).toHaveCSS("border-color", "rgb(190, 18, 60)");
});

test("shadcn adapter resolves nested generic themes locally and preserves prefixed overrides", async ({ page }) => {
  await bare(page);
  await page.addStyleTag({ url: "/dist/shadcn.css" });
  await page.locator("#scope").evaluate((scope) => scope.classList.add("hp-shadcn"));
  await page
    .locator("#scope > hplus-toggle-group")
    .evaluate((control) => control.style.setProperty("--primary", "#065f46"));
  await expect(page.locator("#scope > hplus-toggle-group [part~=selected-option]")).toHaveCSS(
    "background-color",
    "rgb(6, 95, 70)",
  );
  // An absent application token must leave the component fallback usable.
  await expect(page.locator("#scope > hplus-iban input")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.addStyleTag({
    content:
      ":root { --background:#ffffff; --foreground:#171717; --primary:#166534; --radius:10px; } #nested { --background:oklch(0.205 0 0); --foreground:#fafafa; --radius:20px; }",
  });
  await expect(page.locator("hplus-toggle button")).toHaveCSS("background-color", "rgb(22, 101, 52)");
  await expect(page.locator("#nested-iban input")).toHaveCSS("background-color", "oklch(0.205 0 0)");
  await expect(page.locator("#nested-iban input")).toHaveCSS("color", "rgb(250, 250, 250)");
  await expect(page.locator("#nested-iban input")).toHaveCSS("border-radius", "16px");
  await page.locator("#nested-iban").evaluate((host) => host.style.setProperty("--background", "#262626"));
  await expect(page.locator("#nested-iban input")).toHaveCSS("background-color", "rgb(38, 38, 38)");
  await page.locator("#scope").evaluate((scope) => scope.style.setProperty("--plus-background", "#fefce8"));
  await expect(page.locator("#nested-iban input")).toHaveCSS("background-color", "rgb(254, 252, 232)");
  await page.locator("#nested-iban").evaluate((host) => host.style.setProperty("--plus-background", "#f0fdf4"));
  await expect(page.locator("#nested-iban input")).toHaveCSS("background-color", "rgb(240, 253, 244)");
  // Attaching the adapter directly to an element also works.
  await page.locator("#scope").evaluate((scope) => scope.classList.remove("hp-shadcn"));
  await page.locator("#nested-iban").evaluate((host) => {
    host.classList.add("hp-shadcn");
    host.style.removeProperty("--plus-background");
  });
  await page.locator("#scope").evaluate((scope) => scope.style.removeProperty("--plus-background"));
  await expect(page.locator("#nested-iban input")).toHaveCSS("background-color", "rgb(38, 38, 38)");
});

test("radius scales derive from local bases and allow zero and explicit size overrides", async ({ page }) => {
  await bare(page);
  await page.addStyleTag({ url: "/dist/shadcn.css" });
  await page.locator("#scope").evaluate((scope) => {
    scope.classList.add("hp-shadcn");
    scope.style.setProperty("--radius", "10px");
    scope.style.setProperty("--radius-md", "99px");
  });
  await expect(page.locator("#scope > hplus-iban input")).toHaveCSS("border-radius", "8px");
  await expect(page.locator("hplus-tabs [part=list]")).toHaveCSS("border-radius", "10px");
  await expect(page.locator("hplus-tabs [part~=tab]")).toHaveCSS("border-radius", "6px");
  await page.locator("#scope").evaluate((scope) => scope.style.setProperty("--plus-radius", "20px"));
  await expect(page.locator("#scope > hplus-iban input")).toHaveCSS("border-radius", "16px");
  await expect(page.locator("hplus-tags [part=tag]")).toHaveCSS("border-radius", "12px");
  await page.locator("#scope").evaluate((scope) => scope.style.setProperty("--plus-radius", "0px"));
  await expect(page.locator("hplus-tags [part=tag]")).toHaveCSS("border-radius", "0px");
  await page.locator("hplus-tags").evaluate((host) => host.style.setProperty("--plus-radius-sm", "3px"));
  await expect(page.locator("hplus-tags [part=tag]")).toHaveCSS("border-radius", "3px");
  await expect(page.locator("hplus-tags [part=control]")).toHaveCSS("border-radius", "0px");
});

test("light, dark, utility, and surface examples preserve edited form data and work on mobile", async ({
  page,
  request,
}) => {
  await page.goto("/demo/");
  await page.getByRole("textbox", { name: "Verification code", exact: true }).fill("001234");
  await page.getByRole("button", { name: "Priority handling", exact: true }).click();
  const before = await page.locator("#demo-form").evaluate((form) => [...new FormData(form)]);
  for (const mode of ["dark", "utility", "base"]) {
    if (mode === "utility") {
      await page.getByLabel("Appearance").selectOption("base");
      await page.getByLabel("Palette").selectOption("utility");
    } else {
      await page.getByLabel("Palette").selectOption("neutral");
      await page.getByLabel("Appearance").selectOption(mode);
    }
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode === "dark" ? "dark" : "light");
    await expect(page.locator("hplus-otp input")).toHaveValue("001234");
    for (const surface of ["flat", "layered"]) {
      await page.getByRole("combobox", { name: "Surface", exact: true }).selectOption(surface);
      await expect(page.locator("hplus-otp [part~=slot]").first()).toHaveCSS(
        "box-shadow",
        surface === "flat" ? "none" : /inset/,
      );
      expect(await page.locator("#demo-form").evaluate((form) => [...new FormData(form)])).toEqual(before);
    }
    await expect(page.getByRole("button", { name: "Priority handling", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.locator(".theme-source summary").click();
  await expect(page.locator("#theme-code")).toContainText(".hp-dark");
  expect(await page.locator("#theme-code").textContent()).toBe(await (await request.get("/demo/themes.css")).text());
  await page.goto("/demo/styling.html#hplus-tags");
  await page.getByLabel("Appearance").selectOption("dark");
  await expect(page.locator(".recipe-preview").first().locator("[part=control]")).toHaveCSS(
    "background-color",
    "rgb(23, 23, 23)",
  );
  await expect(page.getByLabel("Base form data")).toContainText("html");
});

test("neutral light and dark palettes keep readable text and visible keyboard focus, including forced colors", async ({
  page,
}) => {
  await page.goto("/demo/");
  for (const mode of ["base", "dark"]) {
    if (mode === "utility") {
      await page.getByLabel("Appearance").selectOption("base");
      await page.getByLabel("Palette").selectOption("utility");
    } else {
      await page.getByLabel("Palette").selectOption("neutral");
      await page.getByLabel("Appearance").selectOption(mode);
    }
    const editor = page.getByRole("textbox", { name: "IBAN", exact: true });
    await editor.focus();
    const ratios = await editor.evaluate((input) => {
      const css = getComputedStyle(input),
        placeholder = getComputedStyle(input, "::placeholder");
      const luminance = (value) => {
        const rgb = value
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map(Number)
          .map((v) => {
            v /= 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
        return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
      };
      const ratio = (a, b) => {
        a = luminance(a);
        b = luminance(b);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      };
      return {
        text: ratio(css.color, css.backgroundColor),
        placeholder: ratio(placeholder.color, css.backgroundColor),
        focus: ratio(css.outlineColor, css.backgroundColor),
        outline: css.outlineStyle,
      };
    });
    expect(ratios.text).toBeGreaterThanOrEqual(4.5);
    expect(ratios.placeholder).toBeGreaterThanOrEqual(4.5);
    expect(ratios.focus).toBeGreaterThanOrEqual(3);
    expect(ratios.outline).toBe("solid");
  }
  await page.emulateMedia({ forcedColors: "active" });
  const toggle = page.getByRole("button", { name: "Priority handling", exact: true });
  await toggle.focus();
  await toggle.press("Space");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveCSS("outline-style", "solid");
  await expect(toggle).toHaveCSS("box-shadow", "none");
});
