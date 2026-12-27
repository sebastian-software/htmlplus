import { test, expect } from "playwright/test";
import { fileURLToPath } from "node:url";

const axePath = fileURLToPath(import.meta.resolve("axe-core/axe.min.js"));
const icon = (attributes = "") =>
  `<svg slot="icon" ${attributes} viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 12h16"/></svg>`;

async function load(page, body, dir = "ltr") {
  await page.route("**/atoms", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en" dir="${dir}"><head><title>Atoms</title><style>body{font:16px/24px sans-serif;margin:24px}</style><script type="module" src="/dist/src/index.js"></script></head><body><main>${body}</main></body></html>`,
    }),
  );
  await page.goto("/atoms");
  await page.waitForFunction(() => customElements.get("hplus-atom"));
}
/** Boxes of the visible wrappers, relative to the atom itself. */
const boxes = (page, selector = "hplus-atom") =>
  page.locator(selector).evaluate((host) => {
    const outer = host.getBoundingClientRect();
    const box = (element) => {
      const rect = element.getBoundingClientRect();
      if (!rect.width && !rect.height) return null;
      return {
        left: rect.left - outer.left,
        right: outer.right - rect.right,
        top: rect.top - outer.top,
        bottom: outer.bottom - rect.bottom,
        width: rect.width,
        height: rect.height,
      };
    };
    return {
      width: outer.width,
      height: outer.height,
      icon: box(host.shadowRoot.querySelector("[part=icon]")),
      label: box(host.shadowRoot.querySelector("[part=label]")),
    };
  });

for (const dir of ["ltr", "rtl"]) {
  test(`placement follows the ${dir} reading direction on all four sides`, async ({ page }) => {
    await load(page, `<hplus-atom>${icon()}Save</hplus-atom>`, dir);
    const atom = page.locator("hplus-atom");
    const [near, far] = dir === "ltr" ? ["left", "right"] : ["right", "left"];
    expect(await atom.evaluate((host) => host.placement)).toBe("start");
    let layout = await boxes(page);
    expect(layout.icon[near]).toBeCloseTo(0, 1);
    expect(layout.label[far]).toBeCloseTo(0, 1);
    expect(layout.width).toBeCloseTo(layout.icon.width + 8 + layout.label.width, 0);

    await atom.evaluate((host) => (host.placement = "end"));
    layout = await boxes(page);
    expect(layout.label[near]).toBeCloseTo(0, 1);
    expect(layout.icon[far]).toBeCloseTo(0, 1);

    for (const [placement, first, second] of [
      ["top", "icon", "label"],
      ["bottom", "label", "icon"],
    ]) {
      await atom.evaluate((host, value) => (host.placement = value), placement);
      layout = await boxes(page);
      expect(layout[first].top).toBeCloseTo(0, 1);
      expect(layout[second].bottom).toBeCloseTo(0, 1);
      // Both share one center line, and the taller block holds exactly one gap.
      expect(Math.abs(layout.icon.left - layout.icon.right)).toBeLessThan(1.1);
      expect(layout.height).toBeCloseTo(layout.icon.height + 8 + layout.label.height, 0);
    }
    await atom.evaluate((host) => host.setAttribute("placement", "sideways"));
    expect(await atom.evaluate((host) => host.placement)).toBe("start");
  });
}

test("icon-only and label-only atoms collapse without a leftover gap, including after changes", async ({ page }) => {
  await load(page, `<hplus-atom>\n  ${icon()}\n  <!-- no label -->\n</hplus-atom>`);
  const atom = page.locator("hplus-atom");
  const state = (name) => atom.evaluate((host, name) => host.matches(`:state(${name})`), name);
  let layout = await boxes(page);
  expect(layout.label).toBeNull();
  expect(layout.width).toBeCloseTo(18, 1);
  expect(layout.icon.width).toBeCloseTo(18, 1);
  expect(await state("icon-only")).toBe(true);

  // An attribute label works despite the whitespace between the tags.
  await atom.evaluate((host) => (host.label = "Save"));
  layout = await boxes(page);
  expect(layout.width).toBeCloseTo(18 + 8 + layout.label.width, 1);
  await expect(atom.locator("[part=label]")).toHaveText("Save");
  expect(await state("icon-only")).toBe(false);

  await atom.evaluate((host) => host.querySelector("svg").remove());
  await expect.poll(async () => (await boxes(page)).icon).toBeNull();
  layout = await boxes(page);
  expect(layout.width).toBeCloseTo(layout.label.width, 1);
  expect(await state("label-only")).toBe(true);

  // Slotted text replaces the attribute, and text edited in place counts too.
  await atom.evaluate((host) => host.append("Download"));
  await expect.poll(() => atom.evaluate((host) => host.shadowRoot.querySelector("[data-label]").textContent)).toBe("");
  await atom.evaluate((host) => {
    host.label = null;
    host.lastChild.data = "";
  });
  await expect.poll(async () => (await boxes(page)).label).toBeNull();
  expect((await boxes(page)).width).toBe(0);

  await atom.evaluate((host) => {
    host.innerHTML = '<span hidden slot="icon">x</span><span></span>Text';
  });
  await expect.poll(async () => (await boxes(page)).label).not.toBeNull();
  layout = await boxes(page);
  expect(layout.icon).toBeNull();
  expect(layout.width).toBeCloseTo(layout.label.width, 1);
  await atom.evaluate((host) => (host.querySelector("[slot=icon]").hidden = false));
  await expect.poll(async () => (await boxes(page)).icon).not.toBeNull();
});

test("a long label truncates on one line while the icon keeps its size", async ({ page }) => {
  await load(
    page,
    `<div style="width:120px"><hplus-atom>${icon()}<span>A label that is much longer than its container</span></hplus-atom></div>
     <div style="display:flex;width:120px"><hplus-atom id="flex" placement="top">${icon()}A label that is much longer than its container</hplus-atom></div>`,
  );
  for (const selector of ["hplus-atom:not([id])", "#flex"]) {
    const layout = await boxes(page, selector);
    expect(layout.width).toBeLessThanOrEqual(120);
    expect(layout.icon.width).toBeCloseTo(18, 1);
    expect(layout.label.height).toBeCloseTo(24, 0);
    const label = page.locator(`${selector} [part=label]`);
    await expect(label).toHaveCSS("text-overflow", "ellipsis");
    expect(await label.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  }
});

test("the label shares the surrounding baseline and the icon centers on the line", async ({ page }) => {
  await load(
    page,
    `<p><span id="text">Text</span> <hplus-atom id="start">${icon()}Text</hplus-atom> <hplus-atom id="end" placement="end">${icon()}Text</hplus-atom> <hplus-atom id="plain">Text</hplus-atom> <hplus-atom id="big" style="--plus-atom-icon-size:32px">${icon()}Text</hplus-atom> <hplus-atom id="alone">${icon()}</hplus-atom></p>
     <button><hplus-atom id="button">${icon()}Text</hplus-atom></button>`,
  );
  const metrics = await page.evaluate(() => {
    const glyphs = (root) => {
      const range = document.createRange();
      range.selectNodeContents(root);
      const box = range.getBoundingClientRect();
      return { top: box.top, center: box.top + box.height / 2 };
    };
    const host = (id) => document.getElementById(id);
    const text = (id) => {
      const range = document.createRange();
      range.selectNode([...host(id).childNodes].find((node) => node.nodeType === 3 && node.data.trim()));
      const box = range.getBoundingClientRect();
      return { top: box.top, center: box.top + box.height / 2 };
    };
    const center = (id) => {
      const box = host(id).querySelector("svg").getBoundingClientRect();
      return box.top + box.height / 2;
    };
    const line = glyphs(host("text"));
    return {
      baselines: ["start", "end", "plain", "big"].map((id) => text(id).top - line.top),
      centers: ["start", "end", "big", "button"].map((id) => center(id) - text(id).center),
      alone: center("alone") - line.center,
    };
  });
  for (const offset of metrics.baselines) expect(Math.abs(offset)).toBeLessThan(0.6);
  for (const offset of [...metrics.centers, metrics.alone]) expect(Math.abs(offset)).toBeLessThan(1.1);
});

test("icons are decorative beside a label and carry the name alone", async ({ page }) => {
  await load(
    page,
    `<button id="labeled"><hplus-atom>${icon('role="img" aria-label="Disk"')}Save</hplus-atom></button>
     <button id="attribute"><hplus-atom label="Save">${icon()}</hplus-atom></button>
     <button id="named"><hplus-atom aria-label="Delete">${icon()}</hplus-atom></button>
     <button id="titled"><hplus-atom><img slot="icon" alt="Share" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></hplus-atom></button>
     <button id="outer" aria-label="Close"><hplus-atom>${icon()}</hplus-atom></button>
     <p><hplus-atom aria-label="Verified">${icon()}</hplus-atom></p>`,
  );
  await expect(page.locator("#labeled")).toHaveAccessibleName("Save");
  await expect(page.locator("#attribute")).toHaveAccessibleName("Save");
  await expect(page.locator("#named")).toHaveAccessibleName("Delete");
  await expect(page.locator("#titled")).toHaveAccessibleName("Share");
  await expect(page.locator("#outer")).toHaveAccessibleName("Close");
  await expect(page.locator("#labeled [part=icon]")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#titled [part=icon]")).not.toHaveAttribute("aria-hidden");
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () =>
    (await window.axe.run(document)).violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`),
  );
  expect(violations.filter((id) => !/^(page-has-heading-one|region)/.test(id))).toEqual([]);
});

test("a standalone named icon is exposed as one image", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Only the DevTools protocol exposes roles set through ElementInternals.");
  await load(page, `<hplus-atom aria-label="Verified">${icon()}</hplus-atom><hplus-atom>${icon()}Saved</hplus-atom>`);
  const session = await page.context().newCDPSession(page);
  const images = async () =>
    (await session.send("Accessibility.getFullAXTree")).nodes
      .filter(({ ignored, role }) => !ignored && ["img", "image"].includes(role.value))
      .map(({ name }) => name.value);
  expect(await images()).toEqual(["Verified"]);
  await page
    .locator("hplus-atom")
    .first()
    .evaluate((host) => host.append("Verified account"));
  await expect.poll(images).toEqual([]);
});

test("an atom inherits its surroundings and follows its gap, size, and parts", async ({ page }) => {
  await load(
    page,
    `<style>button{color:rgb(1,2,3);font:600 20px/30px sans-serif} .wide{--plus-atom-gap:20px;--plus-atom-icon-size:10px} .wide::part(label){text-decoration:underline}</style>
     <button><hplus-atom id="inherit">${icon()}Text</hplus-atom></button><hplus-atom class="wide" id="wide">${icon()}Text</hplus-atom><hplus-atom hidden id="hidden">Text</hplus-atom>`,
  );
  await expect(page.locator("#inherit")).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(page.locator("#inherit")).toHaveCSS("font-size", "20px");
  await expect(page.locator("#inherit svg")).toHaveCSS("width", "23px");
  const wide = await boxes(page, "#wide");
  expect(wide.width).toBeCloseTo(10 + 20 + wide.label.width, 1);
  await expect(page.locator("#wide [part=label]")).toHaveCSS("text-decoration-line", "underline");
  await expect(page.locator("#hidden")).toBeHidden();
});
