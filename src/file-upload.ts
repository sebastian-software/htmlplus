import FileUploadElement from "./file-upload.generated.js";
import { prepareShadow } from "./naos.js";
import {
  formHandle,
  presentValidity,
  resetField,
  restoreField,
  saveState,
  submitValue,
  validateField,
} from "./naos-form.js";
import { addFiles, fileProblem, formatFileSize, type FileConstraints, type FileRejection } from "./file-selection.js";
import { fieldLabel, handleOwnClicks, LabelContext, referencedText } from "./field-label.js";
import { fillNamed, fillText, hostLocale, i18nText, pluralForm, pluralText } from "./i18n.js";
import type { I18nOverrides, PluralText } from "./i18n.js";
import { setAttribute, setText } from "./dom.js";
import { createIcon } from "./icons.js";
import { LocaleContext } from "./locale.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { upgradeProperties } from "./upgrade.js";
import { validationAnchor } from "./validation-anchor.js";

/** Built-in strings of File Upload. Rejection messages can use every placeholder named beside them. */
export interface FileUploadText {
  /** Name of a field without a label. */
  label: string;
  /** Dropzone text of a single-file field. */
  message: string;
  /** Dropzone text with `multiple`. */
  messageMultiple: string;
  /** Button that opens the native picker. */
  browse: string;
  /** The same button with `multiple`. */
  browseMultiple: string;
  /** Name of a file's remove button. `{file}` is its name. */
  remove: string;
  /** Button that removes every file. */
  clear: string;
  /** Announced after a person changes the selection. `{count}` is the number of files. */
  selected: PluralText;
  /** Announced after a person removes the last file. */
  none: string;
  /** Validation message of a required field without a file. */
  required: string;
  /** `{file}` is not covered by `accept`. */
  type: string;
  /** `{file}` is larger than `{size}`. */
  tooLarge: string;
  /** `{file}` is smaller than `{size}`. */
  tooSmall: string;
  /** `{file}` does not fit into a selection of `{count}`, which also picks the plural form. */
  tooMany: PluralText;
  /** `{file}` is already selected. */
  duplicate: string;
  /** `{file}` is a dropped folder. */
  folder: string;
  /** Rejected files beyond the ones listed. `{count}` is their number. */
  moreRejected: PluralText;
}
export type FileUploadI18n = I18nOverrides<FileUploadText>;

/** Detail of the `filereject` event. */
export interface FileRejectDetail {
  readonly rejections: readonly FileRejection[];
}

const fileUploadText: FileUploadText = {
  label: "Files",
  message: "Drop a file here, or",
  messageMultiple: "Drop files here, or",
  browse: "Choose file",
  browseMultiple: "Choose files",
  remove: "Remove {file}",
  clear: "Remove all",
  selected: { one: "{count} file selected.", other: "{count} files selected." },
  none: "No files selected.",
  required: "Choose a file.",
  type: "{file}: this file type is not accepted.",
  tooLarge: "{file}: larger than {size}.",
  tooSmall: "{file}: smaller than {size}.",
  tooMany: {
    one: "{file}: no more than {count} file can be selected.",
    other: "{file}: no more than {count} files can be selected.",
  },
  duplicate: "{file}: already selected.",
  folder: "{file}: folders cannot be added.",
  moreRejected: { one: "{count} more file was not added.", other: "{count} more files were not added." },
};
const reasonText = {
  type: "type",
  "too-large": "tooLarge",
  "too-small": "tooSmall",
  duplicate: "duplicate",
  folder: "folder",
} as const;
const listedRejections = 5;

export class HPlusFileUpload extends FileUploadElement {
  static override observedAttributes = [
    "name",
    "accept",
    "multiple",
    "max-files",
    "max-file-size",
    "min-file-size",
    "required",
    "disabled",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #root = prepareShadow(this);
  #label = this.#part("label");
  #dropzone = this.#part("dropzone");
  #input = this.#part<HTMLInputElement>("input");
  #message = this.#part("message");
  #trigger = this.#part<HTMLButtonElement>("trigger");
  #list = this.#part("list");
  #clear = this.#part<HTMLButtonElement>("clear-button");
  #status = this.#part("status");
  #template = this.#root.querySelector("template")!;
  #anchor = validationAnchor(this, this.#part("root"));
  #items = new Map<File, HTMLElement>();
  #files: File[] = [];
  #rejections: readonly FileRejection[] = [];
  /** Only a person's own changes are announced, not assignments. */
  #announced = false;
  #i18n: FileUploadI18n = {};
  #formDisabled = false;
  #labelContext = new LabelContext(this, () => this.#render());
  #localeContext = new LocaleContext(this, () => {
    this.#render();
    this.#renderStatus();
  });

  constructor() {
    super();
    this.#internals.role = "group";
    // Safari drops the list semantics of an unstyled list unless they are explicit.
    this.#list.setAttribute("role", "list");
    trackTouched(this, () => this.#sync());
    handleOwnClicks(this);
    // A label activates its control with a click on the host, which opens the picker as on a native file input.
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] !== this || event.defaultPrevented) return;
      this.focus();
      this.showPicker();
    });
    // The trigger sits in the dropzone, so one listener serves both.
    this.#dropzone.addEventListener("click", () => this.showPicker());
    for (const type of ["click", "input", "cancel"])
      this.#input.addEventListener(type, (event) => event.stopPropagation());
    this.#input.addEventListener("change", (event) => {
      event.stopPropagation();
      const files = Array.from(this.#input.files ?? []);
      // Forget the native selection, so choosing the same file again is another change.
      this.#input.value = "";
      this.#add(files);
    });
    this.#clear.addEventListener("click", () => this.#change([]));
    const container = this.#part("root");
    container.addEventListener("dragenter", this.#onDrag);
    container.addEventListener("dragover", this.#onDrag);
    container.addEventListener("dragleave", (event) => {
      if (!(event.relatedTarget instanceof Node && container.contains(event.relatedTarget))) this.#drag(false);
    });
    container.addEventListener("drop", this.#onDrop);
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["i18n", "maxFiles", "maxFileSize", "minFileSize", "files"]);
    this.#labelContext.connect();
    this.#localeContext.connect();
    this.#sync();
    queueMicrotask(() => this.#render());
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#localeContext.disconnect();
    this.#drag(false);
  }
  attributeChangedCallback(): void {
    this.#sync();
  }

  /** The selected files, in order. Assignment replaces them silently; constraints then show up as validity. */
  get files(): File[] {
    return [...this.#files];
  }
  set files(value: Iterable<File> | null | undefined) {
    const files = [...new Set(value ?? [])];
    if (!files.every((file) => file instanceof File))
      throw new TypeError("hplus-file-upload.files must contain only File objects.");
    // Frameworks write back the selection a person just made. That must not clear its messages.
    if (this.#holds(files)) return;
    this.#assign(files);
  }
  /** Removes every file without emitting events. */
  clear(): void {
    this.#assign([]);
  }
  /** Removes one selected file without emitting events. */
  removeFile(file: File): void {
    if (this.#files.includes(file)) this.#assign(this.#files.filter((item) => item !== file));
  }
  /** Opens the native picker. Browsers require a user gesture. */
  showPicker(): void {
    if (!this.#disabled) this.#input.click();
  }
  override focus(options?: FocusOptions): void {
    this.#trigger.focus(options);
  }

  get name(): string {
    return this.getAttribute("name") ?? "";
  }
  set name(value: string) {
    this.setAttribute("name", value);
  }
  get accept(): string {
    return this.getAttribute("accept") ?? "";
  }
  set accept(value: string) {
    this.setAttribute("accept", value);
  }
  get multiple(): boolean {
    return this.hasAttribute("multiple");
  }
  set multiple(value: boolean) {
    this.toggleAttribute("multiple", Boolean(value));
  }
  /** Largest number of files with `multiple`; `null` means no limit. */
  get maxFiles(): number | null {
    return this.#limit("max-files") || null;
  }
  set maxFiles(value: number | null | undefined) {
    if (value === 0) throw new RangeError("hplus-file-upload.maxFiles must be null or at least 1.");
    this.#setLimit("max-files", value);
  }
  /** Largest accepted size of one file in bytes; `null` means no limit. */
  get maxFileSize(): number | null {
    return this.#limit("max-file-size");
  }
  set maxFileSize(value: number | null | undefined) {
    this.#setLimit("max-file-size", value);
  }
  /** Smallest accepted size of one file in bytes; `null` means no limit. */
  get minFileSize(): number | null {
    return this.#limit("min-file-size");
  }
  set minFileSize(value: number | null | undefined) {
    this.#setLimit("min-file-size", value);
  }
  get required(): boolean {
    return this.hasAttribute("required");
  }
  set required(value: boolean) {
    this.toggleAttribute("required", Boolean(value));
  }
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", Boolean(value));
  }
  /** Replaces built-in English strings. Assign a new object to change them; omitted entries stay English. */
  get i18n(): FileUploadI18n {
    return this.#i18n;
  }
  set i18n(value: FileUploadI18n | null | undefined) {
    this.#i18n = value ?? {};
    this.#sync();
    this.#renderStatus();
  }

  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    super.formDisabledCallback(disabled);
    this.#sync();
  }
  /** One entry per file under `name`, like a native file input, but nothing at all while empty. */
  [submitValue](): FormData | null {
    if (!this.name || !this.#files.length) return null;
    const data = new FormData();
    for (const file of this.#files) data.append(this.name, file);
    return data;
  }
  /** File contents cannot be stored in session history, so there is nothing to restore. */
  [saveState](): null {
    return null;
  }
  [restoreField](): void {
    // State from another version of the page cannot recreate files. The current selection stays.
  }
  [resetField](): void {
    this.removeAttribute("data-touched");
    this.#assign([]);
  }
  [validateField](internals: ElementInternals): HTMLElement {
    const constraints = this.#constraints;
    let flags: ValidityStateFlags = {},
      message = "";
    if (this.required && !this.#files.length) {
      flags = { valueMissing: true };
      message = this.#text("required");
    } else if (this.#files.length > constraints.maxFiles) {
      flags = { rangeOverflow: true };
      message = this.#rejectionText({ file: this.#files[constraints.maxFiles]!, reason: "too-many" });
    } else {
      // Selected files always passed; assigned ones and later constraint changes can still conflict.
      for (const file of this.#files) {
        const reason = fileProblem(file, constraints);
        if (!reason) continue;
        flags =
          reason === "type"
            ? { typeMismatch: true }
            : reason === "too-large"
              ? { rangeOverflow: true }
              : { rangeUnderflow: true };
        message = this.#rejectionText({ file, reason });
        break;
      }
    }
    const anchor = this.#anchor(this.#trigger);
    internals.setValidity(flags, message, anchor);
    return anchor;
  }
  [presentValidity](internals: ElementInternals): void {
    internals.ariaRequired = String(this.required);
    internals.ariaDisabled = String(this.#disabled);
    setAttribute(this.#trigger, "aria-invalid", String(visiblyInvalid(this)));
  }

  #part<Part extends HTMLElement = HTMLElement>(name: string): Part {
    return this.#root.querySelector<Part>(`[part=${name}]`)!;
  }
  #text<Key extends keyof FileUploadText>(key: Key): FileUploadText[Key] {
    return i18nText(fileUploadText, this.#i18n, key);
  }
  /** Built-in English plurals must not follow the page language. */
  #plural(key: "selected" | "tooMany" | "moreRejected"): [PluralText, string] {
    return [this.#text(key), this.#i18n[key] ? hostLocale(this) : "en-US"];
  }
  /** Like native limits, an attribute that is not a whole number is ignored. */
  #limit(attribute: string): number | null {
    const text = this.getAttribute(attribute)?.trim() ?? "";
    return /^\d+$/.test(text) ? Number(text) : null;
  }
  #setLimit(attribute: string, value: number | null | undefined): void {
    if (value === null || value === undefined) this.removeAttribute(attribute);
    else if (!Number.isSafeInteger(value) || value < 0)
      throw new RangeError(`hplus-file-upload ${attribute} must be null or a whole number.`);
    else this.setAttribute(attribute, String(value));
  }
  get #constraints(): FileConstraints {
    return {
      accept: this.accept,
      maxFiles: this.multiple ? (this.maxFiles ?? Infinity) : 1,
      maxFileSize: this.maxFileSize,
      minFileSize: this.minFileSize,
    };
  }
  get #disabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  #holds(files: readonly File[]): boolean {
    return files.length === this.#files.length && files.every((file, index) => file === this.#files[index]);
  }

  #assign(files: File[]): void {
    this.#files = files;
    this.#rejections = [];
    this.#announced = false;
    this.#sync();
    this.#renderStatus();
  }
  #add(incoming: readonly File[], folders?: ReadonlySet<File>): void {
    if (this.#disabled || !incoming.length) return;
    const { files, rejections } = addFiles(this.#files, incoming, this.#constraints, folders);
    this.#change(files, rejections);
  }
  #change(files: File[], rejections: readonly FileRejection[] = []): void {
    if (this.#disabled) return;
    const changed = !this.#holds(files);
    this.#files = files;
    this.#rejections = rejections;
    this.#announced = true;
    this.#sync();
    this.#renderStatus();
    if (changed) {
      this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    }
    if (rejections.length)
      this.dispatchEvent(
        new CustomEvent<FileRejectDetail>("filereject", { detail: { rejections }, bubbles: true, composed: true }),
      );
  }

  #onDrag = (event: DragEvent): void => {
    if (!event.dataTransfer?.types.includes("Files")) return;
    // Also cancel while disabled: the browser would otherwise leave the page to open the file.
    event.preventDefault();
    event.dataTransfer.dropEffect = this.#disabled ? "none" : "copy";
    this.#drag(!this.#disabled);
  };
  #onDrop = (event: DragEvent): void => {
    const data = event.dataTransfer;
    if (!data?.types.includes("Files")) return;
    event.preventDefault();
    this.#drag(false);
    const files = Array.from(data.files);
    // A dropped folder looks like an untyped file whose contents cannot be read.
    const folderNames = new Set(
      Array.from(data.items, (item) => item.webkitGetAsEntry?.())
        .filter((entry) => entry?.isDirectory)
        .map((entry) => entry!.name),
    );
    this.#add(files, new Set(files.filter((file) => folderNames.has(file.name))));
  };
  #drag(active: boolean): void {
    this.#dropzone.toggleAttribute("data-dragging", active);
    this.#internals.states[active ? "add" : "delete"]("dragging");
  }

  #sync(): void {
    formHandle(this).sync();
    this.#render();
  }
  #render(): void {
    const disabled = this.#disabled;
    if (disabled) this.#drag(false);
    setText(this.#label, fieldLabel(this, this.labels, this.#text("label")));
    setText(this.#message, this.#text(this.multiple ? "messageMultiple" : "message"));
    setText(this.#trigger, this.#text(this.multiple ? "browseMultiple" : "browse"));
    setText(this.#clear, this.#text("clear"));
    setAttribute(this.#trigger, "aria-description", referencedText(this, "aria-describedby") || null);
    this.#input.accept = this.accept;
    this.#input.multiple = this.multiple;
    this.#input.disabled = this.#trigger.disabled = this.#clear.disabled = disabled;
    this.#internals.states[this.#files.length ? "add" : "delete"]("filled");
    this.#renderItems();
  }
  #renderItems(): void {
    const items = new Map(this.#files.map((file) => [file, this.#items.get(file) ?? this.#createItem(file)]));
    const showClear = items.size > 1;
    this.#retainFocus(items, showClear);
    for (const [file, item] of this.#items) if (!items.has(file)) item.remove();
    this.#items = items;
    const locale = hostLocale(this);
    let index = 0;
    for (const [file, item] of items) {
      // Reinserting a node would drop its focus.
      const current = this.#list.children[index++] ?? null;
      if (current !== item) this.#list.insertBefore(item, current);
      setText(item.querySelector("[part=item-size]")!, formatFileSize(file.size, locale));
      const remove = item.querySelector("button")!;
      remove.disabled = this.#disabled;
      setAttribute(remove, "aria-label", fillText(this.#text("remove"), file.name));
    }
    this.#list.hidden = !items.size;
    this.#clear.hidden = !showClear;
  }
  /** Moves focus off a disappearing button first, so it stays in the field and does not count as leaving it. */
  #retainFocus(items: ReadonlyMap<File, HTMLElement>, showClear: boolean): void {
    const active = this.#root.activeElement;
    if (!active) return;
    if (active === this.#clear) {
      if (!showClear) this.#trigger.focus();
      return;
    }
    const previous = [...this.#items];
    const index = previous.findIndex(([file, item]) => item.contains(active) && !items.has(file));
    if (index < 0) return;
    const kept = [...previous.slice(index + 1), ...previous.slice(0, index).reverse()].find(([file]) =>
      items.has(file),
    );
    (kept?.[1].querySelector("button") ?? this.#trigger).focus();
  }
  #createItem(file: File): HTMLElement {
    const item = this.#template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    item.querySelector("[part=item-name]")!.textContent = file.name;
    const remove = item.querySelector("button")!;
    const icon = createIcon("close");
    icon.part.add("remove-icon");
    remove.append(icon);
    remove.addEventListener("click", () => this.#change(this.#files.filter((selected) => selected !== file)));
    return item;
  }
  #rejectionText({ file, reason }: FileRejection): string {
    if (reason === "too-many") {
      const count = this.#constraints.maxFiles;
      const [forms, locale] = this.#plural("tooMany");
      return fillNamed(pluralForm(forms, count, locale), { file: file.name, count });
    }
    const limit = reason === "too-large" ? this.maxFileSize : reason === "too-small" ? this.minFileSize : null;
    return fillNamed(this.#text(reasonText[reason]), {
      file: file.name,
      size: limit === null ? "" : formatFileSize(limit, hostLocale(this)),
    });
  }
  /** The live region repeats the count for screen readers and shows why files were left out. */
  #renderStatus(): void {
    const lines: HTMLElement[] = [];
    if (this.#announced) {
      const count = document.createElement("span");
      count.className = "announcement";
      const [forms, locale] = this.#plural("selected");
      count.textContent = this.#files.length ? pluralText(forms, this.#files.length, locale) : this.#text("none");
      lines.push(count);
    }
    const messages = this.#rejections.slice(0, listedRejections).map((rejection) => this.#rejectionText(rejection));
    const more = this.#rejections.length - messages.length;
    if (more > 0) {
      const [forms, locale] = this.#plural("moreRejected");
      messages.push(pluralText(forms, more, locale));
    }
    for (const message of messages) {
      const line = document.createElement("span");
      line.part.add("rejection");
      line.textContent = message;
      lines.push(line);
    }
    this.#status.replaceChildren(...lines);
  }
}
