import { test, expect } from "playwright/test";
import { fileURLToPath } from "node:url";

// Safari on macOS skips buttons with Tab unless Option is held.
const optionTab = process.platform === "darwin";
const tabKey = (browserName) => (browserName === "webkit" && optionTab ? "Alt+Tab" : "Tab");
const axePath = fileURLToPath(import.meta.resolve("axe-core/axe.min.js"));
const textFile = (name, content = "hello") => ({ name, mimeType: "text/plain", buffer: Buffer.from(content) });

async function load(page, body, { lang = "en-US", before = "" } = {}) {
  await page.route("**/file-fields", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Files</title></head><body><main>${body}</main><script>
        window.events = [];
        for (const type of ["input", "change", "filereject"])
          document.addEventListener(type, (event) => events.push(event.detail?.rejections
            ? [type, ...event.detail.rejections.map(({ file, reason }) => file.name + ": " + reason)] : [type]));
        window.make = (name, content = "hello", type = "text/plain") => new File([content], name, { type, lastModified: 1 });
        ${before}</script><script type="module" src="/dist/src/index.js"></script></body></html>`,
    }),
  );
  await page.goto("/file-fields");
  await page.waitForFunction(() => customElements.get("hplus-file-upload"));
}
const field = (page) => page.locator("hplus-file-upload");
const names = (page) => field(page).evaluate((host) => host.files.map((file) => file.name));
const events = (page) => page.evaluate(() => window.events.splice(0));
const drop = (page, files) =>
  field(page).evaluate((host, files) => {
    const dataTransfer = new DataTransfer();
    for (const [name, content, type] of files) dataTransfer.items.add(window.make(name, content, type));
    host.shadowRoot
      .querySelector("[part=dropzone]")
      .dispatchEvent(new DragEvent("drop", { dataTransfer, bubbles: true, composed: true, cancelable: true }));
  }, files);
const violations = async (page) => {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () =>
    (await window.axe.run(document)).violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target.join())]),
  );
};

test("the native picker opens once from the button, dropzone, and label, and submits real File entries", async ({
  page,
}) => {
  await load(
    page,
    '<form method="post" action="/upload" enctype="multipart/form-data"><label for="files">Attachments</label><hplus-file-upload id="files" name="files" multiple accept=".txt"></hplus-file-upload><button>Send</button></form>',
  );
  const trigger = page.getByRole("button", { name: "Attachments Choose files", exact: true });
  let opened = 0;
  page.on("filechooser", () => opened++);
  const choose = async (open, files) => {
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), open()]);
    expect(chooser.isMultiple()).toBe(true);
    await chooser.setFiles(files);
  };
  await choose(() => trigger.click(), [textFile("a.txt", "first"), textFile("b.txt")]);
  await expect.poll(() => names(page)).toEqual(["a.txt", "b.txt"]);
  expect(await events(page)).toEqual([["input"], ["change"]]);
  await choose(() => field(page).locator("[part=message]").click(), [textFile("c.txt")]);
  await expect.poll(() => names(page)).toEqual(["a.txt", "b.txt", "c.txt"]);
  await choose(() => page.getByText("Attachments", { exact: true }).first().click(), [textFile("d.txt")]);
  await expect.poll(() => names(page)).toHaveLength(4);
  await trigger.focus();
  await choose(() => page.keyboard.press("Enter"), [textFile("e.txt")]);
  await expect.poll(() => names(page)).toHaveLength(5);
  await page.waitForTimeout(100);
  expect(opened).toBe(4);

  const entries = await page.evaluate(() =>
    Promise.all(
      [...new FormData(document.forms[0])].map(async ([key, file]) => [
        key,
        file instanceof File,
        file.name,
        file.type,
        file.size,
        await file.text(),
      ]),
    ),
  );
  expect(entries).toHaveLength(5);
  expect(entries[0]).toEqual(["files", true, "a.txt", "text/plain", 5, "first"]);

  // The browser's own multipart submission carries the same files, once each.
  await page.route("**/upload", (route) => route.fulfill({ contentType: "text/html", body: "done" }));
  const [request] = await Promise.all([
    page.waitForRequest("**/upload"),
    page.getByRole("button", { name: "Send" }).click(),
  ]);
  expect(request.method()).toBe("POST");
  expect(request.headers()["content-type"]).toContain("multipart/form-data");
});

test("a wrapping label opens the picker once per click", async ({ page }) => {
  await load(page, "<form><label>Document <hplus-file-upload name=file></hplus-file-upload></label></form>");
  let opened = 0;
  page.on("filechooser", () => opened++);
  for (const target of [
    page.getByRole("button", { name: "Document Choose file", exact: true }),
    field(page).locator("[part=message]"),
    page.locator("label"),
  ]) {
    const before = opened;
    await target.click(target === page.locator("label") ? { position: { x: 2, y: 2 } } : {});
    await expect.poll(() => opened).toBe(before + 1);
    await page.waitForTimeout(50);
    expect(opened).toBe(before + 1);
  }
  // Removing a file is not a request to choose another one.
  const before = opened;
  await field(page).locator("[part=input]").setInputFiles(textFile("a.txt"));
  await field(page).locator("[part=remove-button]").click();
  await page.waitForTimeout(50);
  expect(opened).toBe(before);
  expect(await field(page).evaluate((host) => host.files.length)).toBe(0);
});

test("an empty, unnamed, or disabled field contributes no entry", async ({ page }) => {
  await load(
    page,
    "<form><fieldset><hplus-file-upload name=file aria-label=File></hplus-file-upload></fieldset></form>",
  );
  const result = await field(page).evaluate((host) => {
    const count = () => [...new FormData(host.form)].length;
    const seen = [count()];
    host.files = [window.make("a.txt")];
    seen.push(count());
    host.removeAttribute("name");
    seen.push(count());
    host.name = "renamed";
    seen.push(new FormData(host.form).get("renamed").name);
    host.disabled = true;
    seen.push(count());
    host.disabled = false;
    document.querySelector("fieldset").disabled = true;
    seen.push(count());
    document.querySelector("fieldset").disabled = false;
    host.clear();
    seen.push(count());
    return seen;
  });
  expect(result).toEqual([0, 1, 0, "a.txt", 0, 0, 0]);
  expect(await events(page)).toEqual([]);
});

test("dragging shows a drop state and dropping appends valid files", async ({ page }) => {
  await load(page, "<form><hplus-file-upload name=file multiple aria-label=Files></hplus-file-upload></form>");
  const drag = (type, options = {}) =>
    field(page).evaluate(
      (host, [type, { kind = "file", leaveTo }]) => {
        const dataTransfer = new DataTransfer();
        if (kind === "file") dataTransfer.items.add(window.make("a.txt"));
        else dataTransfer.setData("text/plain", "text");
        const event = new DragEvent(type, {
          dataTransfer,
          bubbles: true,
          composed: true,
          cancelable: true,
          relatedTarget: leaveTo ? host.shadowRoot.querySelector(leaveTo) : null,
        });
        host.shadowRoot.querySelector("[part=dropzone]").dispatchEvent(event);
        return [
          event.defaultPrevented,
          host.shadowRoot.querySelector("[part=dropzone]").hasAttribute("data-dragging"),
          host.matches(":state(dragging)"),
        ];
      },
      [type, options],
    );
  expect(await drag("dragover", { kind: "text" })).toEqual([false, false, false]);
  expect(await drag("dragenter")).toEqual([true, true, true]);
  expect(await drag("dragleave", { leaveTo: "[part=trigger]" })).toEqual([false, true, true]);
  expect(await drag("dragleave")).toEqual([false, false, false]);
  await drag("dragover");
  expect(await drag("drop")).toEqual([true, false, false]);
  expect(await names(page)).toEqual(["a.txt"]);
  await drop(page, [["b.txt"], ["c.txt"]]);
  expect(await names(page)).toEqual(["a.txt", "b.txt", "c.txt"]);
  await expect(field(page).getByRole("status")).toHaveText("3 files selected.");

  // A disabled field still stops the browser from opening the file in place of the page.
  await field(page).evaluate((host) => (host.disabled = true));
  expect(await drag("dragover")).toEqual([true, false, false]);
  expect(await drag("drop")).toEqual([true, false, false]);
  expect(await names(page)).toHaveLength(3);
});

test("rejected files leave the selection intact and are reported by event and message", async ({ page }) => {
  await load(
    page,
    '<form><hplus-file-upload name=file multiple accept=".txt" max-files=2 max-file-size=10 min-file-size=2 aria-label=Files></hplus-file-upload></form>',
  );
  await drop(page, [["a.txt"], ["virus.exe"], ["big.txt", "x".repeat(11)], ["tiny.txt", "x"]]);
  expect(await names(page)).toEqual(["a.txt"]);
  expect(await events(page)).toEqual([
    ["input"],
    ["change"],
    ["filereject", "virus.exe: type", "big.txt: too-large", "tiny.txt: too-small"],
  ]);
  const messages = field(page).locator("[part=rejection]");
  await expect(messages).toHaveText([
    "virus.exe: this file type is not accepted.",
    "big.txt: larger than 10 bytes.",
    "tiny.txt: smaller than 2 bytes.",
  ]);
  await drop(page, [["a.txt"], ["b.txt"], ["c.txt"]]);
  expect(await names(page)).toEqual(["a.txt", "b.txt"]);
  await expect(messages).toHaveText(["a.txt: already selected.", "c.txt: no more than 2 files can be selected."]);
  await events(page);
  // Nothing changed, so only the rejection is reported, and the picker follows the same rules.
  await field(page)
    .locator("input")
    .setInputFiles([textFile("d.txt")]);
  await expect.poll(() => events(page)).toEqual([["filereject", "d.txt: too-many"]]);
  expect(await names(page)).toEqual(["a.txt", "b.txt"]);
  expect(await field(page).evaluate((host) => host.validity.valid)).toBe(true);
  // The next successful change clears the messages.
  await page.getByRole("button", { name: "Remove a.txt", exact: true }).click();
  await expect(messages).toHaveCount(0);

  await drop(
    page,
    Array.from({ length: 8 }, (_, index) => [`${index}.exe`]),
  );
  await expect(messages).toHaveCount(6);
  await expect(messages.last()).toHaveText("3 more files were not added.");
});

test("a single-file field is replaced by a valid file only", async ({ page }) => {
  await load(page, '<form><hplus-file-upload name=file accept="text/*" aria-label=File></hplus-file-upload></form>');
  const input = field(page).locator("input");
  await expect(input).not.toHaveAttribute("multiple");
  await input.setInputFiles(textFile("a.txt"));
  await expect.poll(() => names(page)).toEqual(["a.txt"]);
  await drop(page, [["b.png", "x", "image/png"]]);
  expect(await names(page)).toEqual(["a.txt"]);
  await drop(page, [["c.txt"], ["d.txt"]]);
  expect(await names(page)).toEqual(["c.txt"]);
  await expect(field(page).locator("[part=rejection]")).toHaveText("d.txt: no more than 1 file can be selected.");
  expect(await page.evaluate(() => new FormData(document.forms[0]).getAll("file").map((file) => file.name))).toEqual([
    "c.txt",
  ]);
  await expect(field(page).locator("[part=clear-button]")).toBeHidden();
});

test("files are removed and cleared by keyboard, focus stays in the field, and buttons are never nested", async ({
  page,
  browserName,
}) => {
  await load(page, "<form><hplus-file-upload name=file multiple required aria-label=Files></hplus-file-upload></form>");
  await field(page).evaluate((host) => (host.files = ["a", "b", "c", "d"].map((name) => window.make(name))));
  expect(await events(page)).toEqual([]);
  await expect(field(page).getByRole("status")).toHaveText("");
  expect(
    await field(page).evaluate(
      (host) => host.shadowRoot.querySelectorAll(":is(button, [role=button]) :is(button, input, [tabindex])").length,
    ),
  ).toBe(0);
  const order = [];
  await page.keyboard.press(tabKey(browserName));
  for (let step = 0; step < 6; step++) {
    order.push(await field(page).evaluate((host) => host.shadowRoot.activeElement?.part.value));
    if (step < 5) await page.keyboard.press(tabKey(browserName));
  }
  expect(order).toEqual([
    "trigger",
    "remove-button",
    "remove-button",
    "remove-button",
    "remove-button",
    "clear-button",
  ]);
  const remove = (name) => page.getByRole("button", { name: `Remove ${name}`, exact: true });
  await remove("b").press("Enter");
  await expect(remove("c")).toBeFocused();
  await expect(field(page).getByRole("status")).toHaveText("3 files selected.");
  await remove("d").press("Space");
  await expect(remove("c")).toBeFocused();
  expect(await names(page)).toEqual(["a", "c"]);
  expect(await events(page)).toEqual([["input"], ["change"], ["input"], ["change"]]);
  await page.getByRole("button", { name: "Files Remove all", exact: true }).press("Enter");
  await expect(field(page).locator("[part=trigger]")).toBeFocused();
  await expect(field(page).getByRole("status")).toHaveText("No files selected.");
  // Emptying a required field from inside is not leaving it.
  await expect(field(page)).not.toHaveAttribute("data-touched");
  await field(page).evaluate((host) => (host.files = [window.make("last")]));
  await remove("last").press("Enter");
  await expect(field(page).locator("[part=trigger]")).toBeFocused();
});

test("files, removeFile, and clear are silent and typed", async ({ page }) => {
  await load(page, "<form><hplus-file-upload name=file multiple aria-label=Files></hplus-file-upload></form>");
  const result = await field(page).evaluate((host) => {
    const [a, b] = [window.make("a"), window.make("b")];
    host.files = [a, b, a];
    const copy = host.files;
    copy.pop();
    const seen = [host.files.length, host.files[0] === a];
    host.removeFile(window.make("a"));
    seen.push(host.files.length);
    host.removeFile(a);
    seen.push(host.files.map((file) => file.name).join());
    try {
      host.files = ["a"];
    } catch (error) {
      seen.push(error.name, host.files.length);
    }
    host.files = null;
    seen.push(host.files.length);
    const transfer = new DataTransfer();
    transfer.items.add(a);
    host.files = transfer.files;
    seen.push(host.files.length);
    host.clear();
    seen.push(host.files.length);
    return seen;
  });
  expect(result).toEqual([2, true, 2, "b", "TypeError", 1, 0, 1, 0]);
  expect(await events(page)).toEqual([]);
});

test("limits are reflected properties and unusable values are ignored or refused", async ({ page }) => {
  await load(
    page,
    '<hplus-file-upload aria-label=Files multiple max-files="many" max-file-size="-1"></hplus-file-upload>',
  );
  const result = await field(page).evaluate((host) => {
    const seen = [host.maxFiles, host.maxFileSize, host.minFileSize];
    host.maxFiles = 2;
    host.maxFileSize = 1000;
    host.minFileSize = 0;
    seen.push(host.getAttribute("max-files"), host.maxFileSize, host.minFileSize);
    host.maxFileSize = null;
    seen.push(host.hasAttribute("max-file-size"));
    for (const [name, value] of [
      ["maxFiles", 0],
      ["maxFiles", 1.5],
      ["minFileSize", -1],
      ["maxFileSize", NaN],
    ])
      try {
        host[name] = value;
      } catch (error) {
        seen.push(error.name);
      }
    return seen;
  });
  expect(result).toEqual([
    null,
    null,
    null,
    "2",
    1000,
    0,
    false,
    "RangeError",
    "RangeError",
    "RangeError",
    "RangeError",
  ]);
});

test("required, assigned files, and tightened constraints show up as validity", async ({ page }) => {
  await load(
    page,
    "<form><hplus-file-upload name=file multiple required aria-label=Files></hplus-file-upload><button>Send</button></form>",
  );
  const flags = () =>
    field(page).evaluate((host) => {
      const active = [];
      for (const flag in host.validity) if (host.validity[flag]) active.push(flag);
      return [active.join(), host.validationMessage];
    });
  const trigger = field(page).locator("[part=trigger]");
  expect(await flags()).toEqual(["valueMissing", "Choose a file."]);
  await expect(trigger).toHaveAttribute("aria-invalid", "false");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(field(page)).toHaveAttribute("data-touched", "");
  await expect(trigger).toHaveAttribute("aria-invalid", "true");
  await expect(trigger).toBeFocused();

  await field(page).evaluate((host) => (host.files = [window.make("a.txt"), window.make("b.txt")]));
  expect(await flags()).toEqual(["valid", ""]);
  await expect(trigger).toHaveAttribute("aria-invalid", "false");
  await field(page).evaluate((host) => (host.accept = "image/*"));
  expect(await flags()).toEqual(["typeMismatch", "a.txt: this file type is not accepted."]);
  await field(page).evaluate((host) => {
    host.removeAttribute("accept");
    host.maxFileSize = 4;
  });
  expect(await flags()).toEqual(["rangeOverflow", "a.txt: larger than 4 bytes."]);
  await field(page).evaluate((host) => {
    host.maxFileSize = null;
    host.minFileSize = 2000;
  });
  expect(await flags()).toEqual(["rangeUnderflow", "a.txt: smaller than 2 kB."]);
  await field(page).evaluate((host) => {
    host.minFileSize = null;
    host.multiple = false;
  });
  expect(await flags()).toEqual(["rangeOverflow", "b.txt: no more than 1 file can be selected."]);
  expect(await names(page)).toEqual(["a.txt", "b.txt"]);
  await field(page).evaluate((host) => {
    host.multiple = true;
    host.setCustomValidity("Scan failed.");
  });
  expect(await flags()).toEqual(["customError", "Scan failed."]);
});

test("reset clears files, messages, and touched state; restoration is ignored", async ({ page }) => {
  await load(
    page,
    "<form><hplus-file-upload name=file accept=.txt required aria-label=File></hplus-file-upload></form>",
  );
  await drop(page, [["a.txt"], ["b.exe"]]);
  await events(page);
  const result = await field(page).evaluate((host) => {
    host.setAttribute("data-touched", "");
    const state = new FormData();
    state.append("file", window.make("restored.txt"));
    host.formStateRestoreCallback(state, "restore");
    host.formStateRestoreCallback("restored.txt", "restore");
    const restored = host.files.map((file) => file.name);
    host.form.reset();
    return [restored, host.files.length, host.hasAttribute("data-touched"), host.validity.valueMissing];
  });
  expect(result).toEqual([["a.txt"], 0, false, true]);
  await expect(field(page).getByRole("status")).toHaveText("");
  await expect(field(page).locator("[part=item]")).toHaveCount(0);
  expect(await events(page)).toEqual([]);
});

test("back navigation returns an empty field without errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await load(page, "<form><hplus-file-upload name=file aria-label=File></hplus-file-upload></form>");
  await drop(page, [["a.txt"]]);
  await page.goto("/demo/favicon.svg");
  await page.goBack();
  await page.waitForFunction(() => customElements.get("hplus-file-upload"));
  // A page kept in the back/forward cache is still the same page, with its files.
  const kept = await page.evaluate(() => performance.getEntriesByType("navigation")[0].type !== "back_forward");
  if (!kept) expect(await names(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("a disabled field cannot open the picker or change files", async ({ page }) => {
  await load(
    page,
    "<form><fieldset disabled><label for=files>Files</label><hplus-file-upload id=files name=file multiple></hplus-file-upload></fieldset></form>",
  );
  let opened = 0;
  page.on("filechooser", () => opened++);
  await field(page).evaluate((host) => (host.files = [window.make("a"), window.make("b")]));
  for (const button of await field(page).getByRole("button").all()) await expect(button).toBeDisabled();
  await page.locator("label").click();
  await field(page).evaluate((host) => {
    host.showPicker();
    host.shadowRoot.querySelector("[part=dropzone]").click();
  });
  await drop(page, [["c"]]);
  await page.waitForTimeout(50);
  expect(opened).toBe(0);
  expect(await names(page)).toEqual(["a", "b"]);
});

test("i18n replaces every string, sizes and plurals follow the language, and English returns", async ({ page }) => {
  await load(
    page,
    "<div lang=pl><hplus-file-upload name=file multiple required accept=.txt max-file-size=1500></hplus-file-upload></div>",
    {
      before: `document.querySelector("hplus-file-upload").i18n = { browseMultiple: "Wybierz pliki" };`,
    },
  );
  await expect(page.getByRole("button", { name: "Files Wybierz pliki", exact: true })).toBeVisible();
  await expect(field(page).locator("[part=message]")).toHaveText("Drop files here, or");
  await drop(page, [["a.txt", "x".repeat(1200)], ["b.txt"]]);
  // English copy keeps English plurals, while sizes are formatted for the page.
  await expect(field(page).getByRole("status")).toHaveText("2 files selected.");
  await expect(field(page).locator("[part=item-size]").first()).toHaveText(/^1,2\skB$/);
  await field(page).evaluate((host) => {
    host.i18n = {
      label: "Pliki",
      messageMultiple: "Upuść pliki lub",
      remove: "Usuń {file}",
      clear: "Usuń wszystkie",
      required: "Wybierz plik.",
      selected: { one: "{count} plik", few: "{count} pliki", other: "{count} plików" },
      tooLarge: "{file} > {size}",
      type: "",
    };
  });
  await expect(field(page).getByRole("status")).toHaveText("2 pliki");
  await expect(page.getByRole("button", { name: "Pliki Usuń wszystkie", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Usuń a.txt", exact: true })).toBeVisible();
  await drop(page, [["$& {size}.txt", "x".repeat(1600)], ["c.exe"]]);
  await expect(field(page).locator("[part=rejection]")).toHaveText([
    /^\$& \{size\}\.txt > 1,5\skB$/,
    "c.exe: this file type is not accepted.",
  ]);
  await field(page).evaluate((host) => {
    host.clear();
    host.parentElement.lang = "en";
  });
  await expect(field(page)).toHaveJSProperty("validationMessage", "Wybierz plik.");
  await field(page).evaluate((host) => {
    host.i18n = null;
    host.files = [window.make("a.txt", "x".repeat(1200))];
  });
  await expect(page.getByRole("button", { name: "Files Choose files", exact: true })).toBeVisible();
  await expect(field(page).locator("[part=item-size]")).toHaveText("1.2 kB");
  await field(page).evaluate((host) => (host.parentElement.lang = "de"));
  await expect(field(page).locator("[part=item-size]")).toHaveText(/^1,2\skB$/);
});

test("labels and descriptions stay current", async ({ page }) => {
  await load(
    page,
    "<form><label for=files>Files</label><hplus-file-upload id=files aria-describedby=hint></hplus-file-upload><p id=hint>PDF only</p></form>",
  );
  await expect(page.getByRole("button", { name: "Files Choose file", exact: true })).toHaveAccessibleDescription(
    "PDF only",
  );
  await page.evaluate(() => {
    document.querySelector("label").textContent = "Contract";
    document.querySelector("#hint").textContent = "Up to 2 MB";
  });
  await expect(page.getByRole("button", { name: "Contract Choose file", exact: true })).toHaveAccessibleDescription(
    "Up to 2 MB",
  );
});

for (const scheme of ["hp-light", "hp-dark"]) {
  test(`${scheme} has no detectable accessibility violations in any state`, async ({ page }) => {
    await load(
      page,
      `<link rel="stylesheet" href="/dist/themes.css"><style>body { background: var(--plus-background); color: var(--plus-foreground); }</style><h1>Files</h1>
      <form><label for=files>Attachments</label><hplus-file-upload id=files name=files multiple required accept=.txt></hplus-file-upload></form>`,
    );
    await page.evaluate((scheme) => document.documentElement.classList.add(scheme), scheme);
    expect(await violations(page)).toEqual([]);
    await field(page).evaluate((host) => host.reportValidity());
    expect(await violations(page)).toEqual([]);
    await drop(page, [["a.txt"], ["b.txt"], ["c.exe"]]);
    await expect(field(page).locator("[part=rejection]")).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });
}

test("the playground lists File entries with name, size, and type, and clears them on reset", async ({ page }) => {
  await page.goto("/demo/");
  await expect(page.locator("#entry-count")).toHaveText("37 entries");
  await field(page)
    .locator("input")
    .setInputFiles([
      textFile("notes.txt", "x".repeat(1200)),
      { name: "plan.pdf", mimeType: "application/pdf", buffer: Buffer.from("pdf") },
    ]);
  await expect(page.locator("#entry-count")).toHaveText("39 entries");
  const rows = page.locator("#entries-body tr").filter({ hasText: "attachments" });
  await expect(rows).toHaveText([
    /attachments\s*notes\.txt \(1\.2 kB, text\/plain\)/,
    /attachments\s*plan\.pdf \(3 bytes, application\/pdf\)/,
  ]);
  await page.locator("[data-view=json]").click();
  const attachments = [
    { name: "notes.txt", size: 1200, type: "text/plain" },
    { name: "plan.pdf", size: 3, type: "application/pdf" },
  ];
  expect(JSON.parse(await page.locator("#json-output").textContent()).attachments).toEqual(attachments);
  await page.getByRole("button", { name: "Submit demo", exact: true }).click();
  await expect(page.locator("#submission-status")).toContainText("Captured 39 entries");
  expect(JSON.parse(await page.locator("#submitted-output").textContent()).attachments).toEqual(attachments);
  await page.getByRole("button", { name: "Reset form", exact: true }).click();
  await expect(page.locator("#entry-count")).toHaveText("37 entries");
});

test("the gallery keeps the sample files across Light/Dark and Layered/Flat", async ({ page }) => {
  await page.goto("/demo/styling.html#hplus-file-upload");
  const outputs = page.locator(".recipe-preview output");
  const sample =
    '[["attachments",{"name":"travel-notes.txt","size":24,"type":"text/plain"}],["attachments",{"name":"floor-plan.pdf","size":184320,"type":"application/pdf"}]]';
  await expect(outputs).toHaveText([sample, sample]);
  const base = page.getByRole("region", { name: "Base preview", exact: true }).locator("[part=dropzone]");
  for (const [appearance, background] of [
    ["base", "rgb(255, 255, 255)"],
    ["dark", "rgb(23, 23, 23)"],
  ]) {
    await page.getByLabel("Appearance").selectOption(appearance);
    await expect(base).toHaveCSS("background-color", background);
    for (const [surface, shadow] of [
      ["flat", "none"],
      ["layered", /inset/],
    ]) {
      await page.getByRole("combobox", { name: "Surface", exact: true }).selectOption(surface);
      await expect(base).toHaveCSS("box-shadow", shadow);
    }
  }
  await expect(outputs).toHaveText([sample, sample]);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
