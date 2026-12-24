import { test, expect } from "playwright/test";
import { fileURLToPath } from "node:url";

const axePath = fileURLToPath(import.meta.resolve("axe-core/axe.min.js"));

async function load(page, body, { lang = "en-US" } = {}) {
  await page.route("**/companions", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Companions</title><script type="module" src="/dist/src/index.js"></script></head><body><main>${body}</main></body></html>`,
    }),
  );
  await page.goto("/companions");
  await page.waitForFunction(() => customElements.get("hplus-avatar"));
}

async function violations(page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    const { violations } = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
    return violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target.join(" ")) }));
  });
}

test.describe("collapsible", () => {
  const form = `<form><hplus-collapsible label="Gift options">
    <label>Gift message <input name="gift" value="Enjoy" required></label>
  </hplus-collapsible><button>Send</button></form>`;
  const watch = (host) => {
    window.changes = [];
    host.addEventListener("openchange", (event) => window.changes.push(event.detail.open));
  };

  test("toggles by click, Enter, and Space, and reports only user changes", async ({ page }) => {
    await load(page, form);
    const host = page.locator("hplus-collapsible");
    const trigger = host.getByRole("button", { name: "Gift options", exact: true });
    const field = page.locator("input[name=gift]");
    await host.evaluate(watch);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(field).toBeHidden();
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(field).toBeVisible();
    await expect(host).toHaveJSProperty("open", true);
    await expect(host).toHaveAttribute("open", "");
    await trigger.press("Enter");
    await expect(field).toBeHidden();
    await trigger.press("Space");
    await expect(field).toBeVisible();
    expect(await page.evaluate(() => window.changes)).toEqual([true, false, true]);
    expect(
      await trigger.evaluate((button) =>
        button.getRootNode().getElementById(button.getAttribute("aria-controls")).getAttribute("part"),
      ),
    ).toBe("content");
    for (const part of ["root", "trigger", "indicator", "content"])
      await expect(host.locator(`[part=${part}]`)).toHaveAttribute("data-state", "open");

    await host.evaluate((element) => (element.open = false));
    await expect(field).toBeHidden();
    await host.evaluate((element) => element.setAttribute("open", ""));
    await expect(field).toBeVisible();
    expect(await page.evaluate(() => window.changes)).toEqual([true, false, true]);
  });

  test("a closed section keeps submitting and its content leaves the tab order", async ({ page }) => {
    await load(page, form);
    const host = page.locator("hplus-collapsible");
    expect(await page.locator("form").evaluate((element) => [...new FormData(element)])).toEqual([["gift", "Enjoy"]]);
    await expect(host.locator("[part=content]")).toHaveJSProperty("inert", true);
    expect(await host.locator("[part=content]").evaluate((content) => content.getBoundingClientRect().height)).toBe(0);
    await host.evaluate((element) => element.focus());
    await expect(host.getByRole("button")).toBeFocused();
    await expect(page.locator("input[name=gift]")).not.toBeFocused();
  });

  test("disabled blocks the trigger but not assignment or contained fields", async ({ page }) => {
    await load(page, form);
    const host = page.locator("hplus-collapsible");
    await host.evaluate(watch);
    await host.evaluate((element) => (element.disabled = true));
    const trigger = host.getByRole("button");
    await expect(trigger).toBeDisabled();
    await trigger.evaluate((button) => button.click());
    await expect(host).toHaveJSProperty("open", false);
    await host.evaluate((element) => (element.open = true));
    await expect(page.locator("input[name=gift]")).toBeEnabled();
    expect(await page.evaluate(() => window.changes)).toEqual([]);
  });

  test("an invalid field reveals its section before native validation focuses it", async ({ page }) => {
    const errors = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await load(
      page,
      `<form><hplus-collapsible id="outer" label="Outer"><hplus-collapsible id="inner" label="Inner" disabled>
        <label>First <input name="first" required></label><label>Second <input name="second" required></label>
      </hplus-collapsible></hplus-collapsible>
      <hplus-collapsible id="custom" label="Code"><label for="code">Code</label><hplus-otp id="code" name="code" required></hplus-otp></hplus-collapsible>
      <hplus-collapsible id="valid" label="Valid"><input aria-label="Fine" value="yes" required></hplus-collapsible>
      <button>Send</button></form>`,
    );
    await page.locator("form").evaluate((element) => {
      window.changes = [];
      element.addEventListener("openchange", () => window.changes.push("openchange"));
      element.addEventListener("submit", (event) => {
        event.preventDefault();
        window.changes.push("submit");
      });
    });
    const send = page.getByRole("button", { name: "Send" });
    await send.click();
    await expect(page.locator("input[name=first]")).toBeFocused();
    for (const [id, open] of [
      ["outer", true],
      ["inner", true],
      ["custom", true],
      ["valid", false],
    ])
      await expect(page.locator(`#${id}`)).toHaveJSProperty("open", open);
    await page.locator("input[name=first]").fill("a");
    await page.locator("input[name=second]").fill("b");
    await page.locator("#custom").evaluate((element) => (element.open = false));
    await send.click();
    await expect(page.getByRole("textbox", { name: "Code", exact: true })).toBeFocused();
    await expect(page.locator("#custom")).toHaveJSProperty("open", true);
    expect(await page.evaluate(() => window.changes)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("closing a section with focus returns focus to its trigger", async ({ page }) => {
    await load(
      page,
      `<hplus-collapsible label="Code" open><hplus-otp aria-label="Digits"></hplus-otp></hplus-collapsible>`,
    );
    const host = page.locator("hplus-collapsible");
    await page.getByRole("textbox", { name: "Digits" }).focus();
    await host.evaluate((element) => (element.open = false));
    await expect(host.getByRole("button", { name: "Code", exact: true })).toBeFocused();
  });

  test("accepts a rich trigger, a default label, and properties set before upgrade", async ({ page }) => {
    await load(
      page,
      `<hplus-collapsible id="rich" label="Ignored"><span slot="trigger"><b>Rich</b> label</span>Text</hplus-collapsible>
       <hplus-collapsible id="bare">Text</hplus-collapsible>`,
    );
    await expect(page.locator("#rich").getByRole("button", { name: "Rich label", exact: true })).toBeVisible();
    await expect(page.locator("#bare").getByRole("button", { name: "Details", exact: true })).toBeVisible();
    // The parser creates the plain element first; the property is an own value until the definition loads.
    const state = await page.evaluate(() => {
      const holder = document.implementation.createHTMLDocument().createElement("div");
      holder.innerHTML = "<hplus-collapsible></hplus-collapsible>";
      const element = holder.firstElementChild;
      Object.assign(element, { open: true, label: "Early" });
      document.querySelector("main").append(element);
      return [element.open, element.hasAttribute("open"), element.shadowRoot.querySelector("button").textContent];
    });
    expect(state).toEqual([true, true, "Early"]);
  });

  test("has no automatically detectable violations, open or closed", async ({ page }) => {
    await load(page, `${form}<hplus-collapsible label="Open" open><p>Content</p></hplus-collapsible>`);
    expect(await violations(page)).toEqual([]);
  });
});

test.describe("progress", () => {
  const read = (host) => {
    const track = host.shadowRoot.querySelector("[role=progressbar]");
    return {
      now: track.getAttribute("aria-valuenow"),
      min: track.getAttribute("aria-valuemin"),
      max: track.getAttribute("aria-valuemax"),
      text: track.getAttribute("aria-valuetext").replaceAll("\u00a0", " "),
      state: track.dataset.state,
    };
  };

  test("exposes determinate, indeterminate, and complete values", async ({ page }) => {
    await load(page, `<hplus-progress value="40" aria-label="Upload"></hplus-progress>`);
    const host = page.locator("hplus-progress");
    const bar = page.getByRole("progressbar", { name: "Upload", exact: true });
    await expect(bar).toBeVisible();
    expect(await host.evaluate(read)).toEqual({ now: "40", min: "0", max: "100", text: "40%", state: "loading" });
    await expect
      .poll(() =>
        host.evaluate(({ shadowRoot }) => {
          const width = (part) => shadowRoot.querySelector(`[part=${part}]`).getBoundingClientRect().width;
          return Math.round((width("range") / width("track")) * 100);
        }),
      )
      .toBe(40);
    await expect(host.locator("[part=value-text]")).toBeHidden();
    await host.evaluate((element) => (element.showValue = true));
    await expect(host.locator("[part=value-text]")).toHaveText("40%");

    await host.evaluate((element) => (element.value = 99.9));
    expect(await host.evaluate(read)).toMatchObject({ now: "99.9", text: "99%", state: "loading" });
    await host.evaluate((element) => (element.value = 100));
    expect(await host.evaluate(read)).toMatchObject({ now: "100", text: "100%", state: "complete" });
    expect(await host.evaluate((element) => element.matches(":state(complete)"))).toBe(true);
    await host.evaluate((element) => (element.value = null));
    expect(await host.evaluate(read)).toMatchObject({ now: null, text: "In progress", state: "indeterminate" });
    expect(
      await host.evaluate((element) => [
        element.value,
        element.hasAttribute("value"),
        element.matches(":state(indeterminate)"),
        element.matches(":state(complete)"),
      ]),
    ).toEqual([null, false, true, false]);
    await host.evaluate((element) => element.setAttribute("value", "soon"));
    await expect(host).toHaveJSProperty("value", null);
    expect(
      await host.evaluate((element) => {
        try {
          element.value = NaN;
        } catch (error) {
          return error.name;
        }
      }),
    ).toBe("TypeError");
  });

  test("limits the value to its bounds and measures from min", async ({ page }) => {
    await load(page, `<hplus-progress min="20" max="60" value="30"></hplus-progress>`);
    const host = page.locator("hplus-progress");
    expect(await host.evaluate(read)).toEqual({ now: "30", min: "20", max: "60", text: "25%", state: "loading" });
    await host.evaluate((element) => (element.value = 5));
    expect(await host.evaluate(read)).toMatchObject({ now: "20", text: "0%", state: "loading" });
    await host.evaluate((element) => (element.value = 500));
    expect(await host.evaluate(read)).toMatchObject({ now: "60", text: "100%", state: "complete" });
    // Zero of zero files is finished work, not a division by zero.
    await host.evaluate((element) => Object.assign(element, { min: 0, max: 0, value: 0 }));
    expect(await host.evaluate(read)).toEqual({ now: "0", min: "0", max: "0", text: "100%", state: "complete" });
  });

  test("fills from the inline start, and from the bottom when vertical", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await load(
      page,
      `<hplus-progress value="25" id="row"></hplus-progress><div dir="rtl"><hplus-progress value="25" id="rtl"></hplus-progress></div>
       <hplus-progress value="25" id="column" orientation="vertical"></hplus-progress>`,
    );
    const gaps = (id) =>
      page.locator(id).evaluate(({ shadowRoot }) => {
        const [track, range] = ["track", "range"].map((part) =>
          shadowRoot.querySelector(`[part=${part}]`).getBoundingClientRect(),
        );
        return {
          left: Math.round(range.left - track.left),
          right: Math.round(track.right - range.right),
          bottom: Math.round(track.bottom - range.bottom),
          share: [range.width / track.width, range.height / track.height].map((share) => Math.round(share * 100)),
        };
      });
    expect(await gaps("#row")).toMatchObject({ left: 0, share: [25, 100] });
    expect(await gaps("#rtl")).toMatchObject({ right: 0, share: [25, 100] });
    expect(await gaps("#column")).toMatchObject({ bottom: 0, share: [100, 25] });
    await expect(page.locator("#column")).toHaveJSProperty("orientation", "vertical");
  });

  test("formats the percentage for the inherited or explicit locale", async ({ page }) => {
    await load(page, `<div lang="de-DE"><hplus-progress value="64"></hplus-progress></div>`);
    const host = page.locator("hplus-progress");
    const format = (locale) =>
      page.evaluate((name) => new Intl.NumberFormat(name, { style: "percent" }).format(0.64), locale);
    const raw = () =>
      host.evaluate(({ shadowRoot }) => shadowRoot.querySelector("[role=progressbar]").getAttribute("aria-valuetext"));
    expect(await raw()).toBe(await format("de-DE"));
    expect(await raw()).toBe("64\u00a0%");
    await host.evaluate((element) => (element.locale = "en-US"));
    expect(await raw()).toBe("64%");
    await host.evaluate((element) => (element.locale = "not a locale"));
    expect(await raw()).toBe("64\u00a0%");
    await host.evaluate((element) => {
      element.removeAttribute("locale");
      element.parentElement.lang = "ar-EG";
    });
    await expect.poll(raw).toBe(await format("ar-EG"));
  });

  test("takes its name from the author and its built-in strings from i18n", async ({ page }) => {
    await load(page, `<span id="name">Uploading</span><hplus-progress></hplus-progress>`, { lang: "de-DE" });
    const host = page.locator("hplus-progress");
    const bar = host.locator("[role=progressbar]");
    await expect(bar).toHaveAttribute("aria-label", "Progress");
    await host.evaluate((element) => (element.i18n = { label: "Fortschritt", indeterminate: "Wird ausgeführt" }));
    await expect(bar).toHaveAttribute("aria-label", "Fortschritt");
    await expect(bar).toHaveAttribute("aria-valuetext", "Wird ausgeführt");
    await host.evaluate((element) => (element.i18n = { label: "", indeterminate: null }));
    await expect(bar).toHaveAttribute("aria-label", "Progress");
    await expect(bar).toHaveAttribute("aria-valuetext", "In progress");
    await host.evaluate((element) => (element.i18n = null));
    expect(await host.evaluate((element) => element.i18n)).toEqual({});
    await host.evaluate((element) => element.setAttribute("aria-labelledby", "name"));
    await expect(bar).toHaveAttribute("aria-label", "Uploading");
    await page.locator("#name").evaluate((label) => (label.textContent = "Uploading photos"));
    await expect(bar).toHaveAttribute("aria-label", "Uploading photos");
  });

  test("has no automatically detectable violations in any state", async ({ page }) => {
    await load(
      page,
      `<hplus-progress value="40" show-value aria-label="Upload"></hplus-progress><hplus-progress show-value></hplus-progress>
       <hplus-progress value="100" show-value orientation="vertical"></hplus-progress>`,
    );
    expect(await violations(page)).toEqual([]);
  });
});

test.describe("avatar", () => {
  const picture = (color) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="${color}"/></svg>`;

  async function images(page) {
    const requests = [];
    let release;
    const held = new Promise((resolve) => (release = resolve));
    await page.route("**/people/**", async (route) => {
      const name = new URL(route.request().url()).pathname.split("/").pop();
      requests.push(name);
      if (name === "broken.svg") return route.fulfill({ status: 404, body: "" });
      if (name === "slow.svg") await held;
      return route
        .fulfill({
          contentType: "image/svg+xml",
          headers: { "cache-control": "max-age=3600" },
          body: picture(name === "grace.svg" ? "green" : "blue"),
        })
        .catch(() => {});
    });
    return { requests, release };
  }
  const look = (host) => {
    const { shadowRoot } = host;
    const image = shadowRoot.querySelector("img");
    const visible = (node) => Boolean(node) && getComputedStyle(node).visibility === "visible";
    return {
      status: host.status,
      image: visible(image) ? image.getAttribute("src") : null,
      fallback: visible(shadowRoot.querySelector("[part=fallback]")),
    };
  };
  const loaded = (src) => ({ status: "loaded", image: src, fallback: false });
  const fallback = (status) => ({ status, image: null, fallback: true });

  test("shows a loaded image under its accessible name", async ({ page }) => {
    await images(page);
    await load(page, `<hplus-avatar src="/people/ada.svg" alt="Ada Lovelace" fallback="AL"></hplus-avatar>`);
    const host = page.locator("hplus-avatar");
    await expect.poll(() => host.evaluate(look)).toEqual(loaded("/people/ada.svg"));
    await expect(page.getByRole("img", { name: "Ada Lovelace", exact: true })).toHaveCount(1);
    expect(await host.evaluate((element) => element.matches(":state(loaded)"))).toBe(true);
    expect(await host.evaluate((element) => element.getBoundingClientRect().width)).toBe(40);
    await host.evaluate((element) => (element.alt = "Ada King"));
    await expect(page.getByRole("img", { name: "Ada King", exact: true })).toHaveCount(1);
  });

  test("shows a cached image in the same task it is inserted", async ({ page }) => {
    // Request routing turns off Firefox's image cache, so this uses a page and an image from the server.
    await page.goto("/demo/styling.html#hplus-avatar");
    const src = "./favicon.svg";
    await expect.poll(() => page.locator("hplus-avatar").first().evaluate(look)).toEqual(loaded(src));
    const seen = await page.evaluate(
      ([src, source]) => {
        const avatar = document.createElement("hplus-avatar");
        Object.assign(avatar, { src, alt: "Project", fallback: "P" });
        document.querySelector("main").append(avatar);
        return new Function(`return ${source}`)()(avatar);
      },
      [src, look.toString()],
    );
    expect(seen).toEqual(loaded(src));
  });

  test("shows the fallback for missing, empty, and broken sources, and recovers", async ({ page }) => {
    const { requests } = await images(page);
    await load(
      page,
      `<hplus-avatar id="none" alt="Ada Lovelace" fallback="AL"></hplus-avatar>
       <hplus-avatar id="empty" src="" alt="Ada Lovelace"><b slot="fallback">A</b></hplus-avatar>
       <hplus-avatar id="broken" src="/people/broken.svg" alt="Ada Lovelace" fallback="AL"></hplus-avatar>`,
    );
    await page.locator("#broken").evaluate((host) => {
      window.events = [];
      for (const type of ["load", "error"]) host.addEventListener(type, () => window.events.push(type));
    });
    expect(await page.locator("#none").evaluate(look)).toEqual(fallback("idle"));
    expect(await page.locator("#empty").evaluate(look)).toEqual(fallback("idle"));
    await expect.poll(() => page.locator("#broken").evaluate(look)).toEqual(fallback("error"));
    await expect(page.getByRole("img", { name: "Ada Lovelace", exact: true })).toHaveCount(3);
    await page.locator("#broken").evaluate((host) => (host.src = "/people/broken.svg"));
    await expect.poll(() => requests.filter((name) => name === "broken.svg").length).toBe(2);
    await expect.poll(() => page.locator("#broken").evaluate(look)).toEqual(fallback("error"));
    await page.locator("#broken").evaluate((host) => (host.src = "/people/ada.svg"));
    await expect.poll(() => page.locator("#broken").evaluate(look)).toEqual(loaded("/people/ada.svg"));
    expect((await page.evaluate(() => window.events)).at(-1)).toBe("load");
    await page.locator("#broken").evaluate((host) => host.removeAttribute("src"));
    expect(await page.locator("#broken").evaluate(look)).toEqual(fallback("idle"));
  });

  test("never shows the previous image, or a late one, for a new source", async ({ page }) => {
    const { release } = await images(page);
    await load(page, `<hplus-avatar src="/people/ada.svg" alt="Ada" fallback="A"></hplus-avatar>`);
    const host = page.locator("hplus-avatar");
    await expect.poll(() => host.evaluate(look)).toEqual(loaded("/people/ada.svg"));
    const during = await host.evaluate((element, source) => {
      element.src = "/people/slow.svg";
      element.alt = "Slow";
      return new Function(`return ${source}`)()(element);
    }, look.toString());
    expect(during).toEqual(fallback("loading"));
    await host.evaluate((element) => {
      window.events = [];
      element.addEventListener("load", () => window.events.push(element.src));
      element.src = "/people/grace.svg";
      element.alt = "Grace";
    });
    await expect.poll(() => host.evaluate(look)).toEqual(loaded("/people/grace.svg"));
    release();
    await page.waitForTimeout(100);
    expect(await host.evaluate(look)).toEqual(loaded("/people/grace.svg"));
    expect(await page.evaluate(() => window.events)).toEqual(["/people/grace.svg"]);
    // Moving the element keeps the loaded image.
    expect(
      await host.evaluate((element) => {
        const image = element.shadowRoot.querySelector("img");
        document.body.append(element);
        return image === element.shadowRoot.querySelector("img") && element.status;
      }),
    ).toBe("loaded");
  });

  test("passes loading and request attributes on, and a lazy image still loads", async ({ page }) => {
    await images(page);
    await load(
      page,
      `<hplus-avatar src="/people/ada.svg" alt="Ada" loading="lazy" referrerpolicy="no-referrer" crossorigin="anonymous"></hplus-avatar>`,
    );
    const host = page.locator("hplus-avatar");
    await expect.poll(() => host.evaluate(look)).toEqual(loaded("/people/ada.svg"));
    expect(
      await host.evaluate(({ shadowRoot, loading, referrerPolicy, crossOrigin }) => {
        const image = shadowRoot.querySelector("img");
        return [
          [loading, referrerPolicy, crossOrigin],
          [image.loading, image.referrerPolicy, image.crossOrigin],
        ];
      }),
    ).toEqual([
      ["lazy", "no-referrer", "anonymous"],
      ["lazy", "no-referrer", "anonymous"],
    ]);
  });

  test("is decorative with an empty alt, and named by its fallback without one", async ({ page }) => {
    await images(page);
    await load(
      page,
      `<hplus-avatar id="decorative" alt="" fallback="AL"></hplus-avatar><hplus-avatar id="unnamed" fallback="GH"></hplus-avatar>`,
    );
    const part = (id) => page.locator(`#${id} [part=fallback]`);
    await expect(part("decorative")).toHaveAttribute("aria-hidden", "true");
    await expect(part("decorative")).not.toHaveAttribute("role");
    await expect(page.getByRole("img", { name: "GH", exact: true })).toBeVisible();
    for (const id of ["decorative", "unnamed"])
      await page.locator(`#${id}`).evaluate((host) => (host.src = "/people/ada.svg"));
    await expect(page.locator("#unnamed img")).toHaveAttribute("alt", "GH");
    await expect(page.locator("#decorative img")).toHaveAttribute("alt", "");
  });

  test("has no automatically detectable violations with an image or a fallback", async ({ page }) => {
    await images(page);
    await load(
      page,
      `<hplus-avatar src="/people/ada.svg" alt="Ada" fallback="A"></hplus-avatar><hplus-avatar src="/people/broken.svg" alt="Grace" fallback="G"></hplus-avatar>
       <hplus-avatar alt="" fallback="AL"></hplus-avatar>`,
    );
    await expect.poll(() => page.locator("hplus-avatar").first().evaluate(look)).toEqual(loaded("/people/ada.svg"));
    await expect(page.locator("hplus-avatar").nth(1)).toHaveJSProperty("status", "error");
    expect(await violations(page)).toEqual([]);
  });
});
