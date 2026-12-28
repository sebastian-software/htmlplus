import { test, expect } from "playwright/test";

async function load(page, markup, reducedMotion = "reduce") {
  await page.emulateMedia({ reducedMotion });
  await page.route("**/motion", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><head>
      <link rel="stylesheet" href="/dist/native.css">
      <script type="module" src="/dist/src/index.js"></script>
    </head><body>${markup}</body></html>`,
    }),
  );
  await page.goto("/motion");
  await page.waitForFunction(() => customElements.get("hplus-switch"));
}

test("a preference change cancels a moving thumb without changing focus or form state", async ({ page }) => {
  await load(page, '<form><hplus-switch name="updates" aria-label="Updates"></hplus-switch></form>', "no-preference");
  const host = page.locator("hplus-switch");
  const thumb = host.locator("[part=thumb]");
  const track = host.locator("[part=track]");
  await expect(thumb).toHaveCSS("transition-property", "transform");
  // Stretch the real transition to avoid racing its end on slow workers.
  await page.addStyleTag({ content: "hplus-switch::part(thumb) { transition-duration: 30s }" });
  await thumb.evaluate((node) => {
    window.motionEvents = [];
    for (const type of ["transitionstart", "transitioncancel", "transitionend"]) {
      node.addEventListener(type, (event) => window.motionEvents.push(event.type));
    }
  });
  await host.press("Space");
  await page.waitForFunction(() => window.motionEvents.includes("transitionstart"));
  const value = () => page.locator("form").evaluate((form) => new FormData(form).get("updates"));
  expect(await value()).toBe("on");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(thumb).toHaveCSS("transition-property", "none");
  await expect(track).toHaveCSS("transition-property", "none");
  await expect.poll(() => page.evaluate(() => window.motionEvents)).toEqual(["transitionstart", "transitioncancel"]);
  await expect(host).toBeFocused();
  await expect(host).toHaveJSProperty("checked", true);
  expect(await value()).toBe("on");
  const position = () => thumb.evaluate((node) => node.getBoundingClientRect().x);
  const checked = await position();
  await host.press("Space");
  expect(await position()).toBeLessThan(checked);
  expect(await value()).toBeNull();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(thumb).toHaveCSS("transition-property", "transform");
  await expect(host).toHaveJSProperty("checked", false);
});

test("indeterminate progress stays visible in both orientations and resumes on request", async ({ page }) => {
  await load(
    page,
    `<hplus-progress aria-label="Upload" show-value></hplus-progress>
    <hplus-progress aria-label="Download" orientation="vertical" show-value></hplus-progress>`,
  );
  for (const reducedMotion of ["reduce", "no-preference", "reduce"]) {
    await page.emulateMedia({ reducedMotion });
    const still = reducedMotion === "reduce";
    for (const [index, animation] of ["hp-progress", "hp-progress-vertical"].entries()) {
      const host = page.locator("hplus-progress").nth(index);
      const range = host.locator("[part=range]");
      await expect(range).toHaveAttribute("data-state", "indeterminate");
      await expect(range).toHaveCSS("animation-name", still ? "none" : animation);
      await expect(range).toHaveCSS("opacity", still ? "0.5" : "1");
      await expect(host.locator("[part=value-text]")).toHaveText("In progress");
      if (still) {
        await expect(range).toHaveCSS("transition-property", "none");
        await expect(range).toBeVisible();
        const track = await host.locator("[part=track]").boundingBox();
        expect(await range.boundingBox()).toEqual(track);
      }
    }
  }
  const upload = page.locator("hplus-progress").first();
  await upload.evaluate((el) => (el.value = 25));
  await expect(upload.locator("[part=value-text]")).toHaveText("25%");
  const bar = await upload.locator("[part=range]").boundingBox();
  const track = await upload.locator("[part=track]").boundingBox();
  expect(bar.width / track.width).toBeCloseTo(0.25);
});

test("disclosures expose their new state without waiting for the indicator", async ({ page }) => {
  await load(
    page,
    `<hplus-accordion><section data-value="a" data-label="Address">Street</section></hplus-accordion>
   <hplus-collapsible label="Gift"><p>Gift note</p></hplus-collapsible>`,
  );
  for (const tag of ["hplus-accordion", "hplus-collapsible"]) {
    const host = page.locator(tag);
    const button = host.getByRole("button");
    const indicator = host.locator("[part=indicator]");
    await expect(indicator).toHaveCSS("transition-property", "none");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(host.locator("section, p")).toBeVisible();
    const rotation = await indicator.evaluate((el) => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return [matrix.a, matrix.d];
    });
    expect(rotation).toEqual([-1, -1]);
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(indicator).toHaveCSS("transform", "none");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const indicator of await page.locator("[part=indicator]").all()) {
    await expect(indicator).toHaveCSS("transition-property", "transform");
  }
});

test("the active OTP caret and busy button keep their cues when animation stops", async ({ page }) => {
  await load(
    page,
    `<hplus-otp aria-label="Code"></hplus-otp>
    <button class="hp-button" aria-busy="true">Saving</button>`,
    "no-preference",
  );
  await page.locator("hplus-otp input").focus();
  for (const [selector, pseudo, name] of [
    ["[part~=active-slot]", "after", "hp-otp-caret"],
    [".hp-button", "before", "hp-spin"],
  ]) {
    const cue = page.locator(selector);
    await expect(cue).toHaveCSS("animation-name", name, { pseudo });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [selector, pseudo] of [
    ["[part~=active-slot]", "after"],
    [".hp-button", "before"],
  ]) {
    const cue = page.locator(selector);
    await expect(cue).toHaveCSS("animation-name", "none", { pseudo });
    await expect(cue).toHaveCSS("opacity", "1", { pseudo });
    await expect(cue).not.toHaveCSS("content", "none", { pseudo });
  }
  await expect(page.locator(".hp-button")).toHaveAttribute("aria-busy", "true");
});

test("the playground owns its scrolling and leaves unrelated transitions alone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demo/");
  await page.addStyleTag({ content: "main { transition: opacity 240ms }" });
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator("main")).toHaveCSS("transition-duration", "0.24s");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
});
