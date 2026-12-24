import EditableElement from "./editable.generated.js";
import { defaultLabel, presentLabel, textField } from "./text-field-base.js";
import { presentValidity, resetField, restoreField, validateField } from "./naos-form.js";
import { setAttribute, setText } from "./dom.js";
import { handleOwnClicks } from "./field-label.js";
import { fillNamed, i18nText, type I18nOverrides } from "./i18n.js";
import { visiblyInvalid } from "./touched.js";
import { validationAnchor } from "./validation-anchor.js";

export type EditableSubmitMode = "enter" | "blur" | "both" | "none";
export type EditableActivationMode = "click" | "dblclick" | "focus";

/** Built-in strings of Editable. */
export interface EditableText {
  /** Name of a field without a label. */
  label: string;
  /** Shown for an empty value without a `placeholder` attribute. */
  placeholder: string;
  /** Name of the preview button. `{label}` is the field name and `{value}` the visible text. */
  edit: string;
  /** Name of the preview while the field is read-only, with the same placeholders. */
  view: string;
  /** Name of the save button, with `{label}`. */
  save: string;
  /** Name of the cancel button, with `{label}`. */
  cancel: string;
  /** Validation message of a required, empty field. */
  required: string;
  /** Validation message for `pattern`. */
  pattern: string;
  /** Validation message for `minlength`, with `{count}`. */
  tooShort: string;
  /** Validation message for `maxlength`, with `{count}`. */
  tooLong: string;
}
export type EditableI18n = I18nOverrides<EditableText>;

/** Detail of the `editingchange` event. */
export interface EditingChangeDetail {
  readonly editing: boolean;
  readonly reason: "edit" | "commit" | "cancel";
}

const editableText: EditableText = {
  label: "Text",
  placeholder: "Add text…",
  edit: "Edit {label}: {value}",
  view: "{label}: {value}",
  save: "Save {label}",
  cancel: "Cancel editing {label}",
  required: "Fill out this field.",
  pattern: "Match the requested format.",
  tooShort: "Use at least {count} characters.",
  tooLong: "Use no more than {count} characters.",
};

export class HPlusEditable extends textField(EditableElement) {
  static override observedAttributes = [...super.observedAttributes, "submit-mode", "activation-mode"];
  #control = this.shadowRoot!.querySelector<HTMLElement>("[part=control]")!;
  #preview = this.#button("preview");
  #previewText = this.#control.querySelector<HTMLElement>("[part=preview-text]")!;
  #actions = this.#control.querySelector<HTMLElement>("[part=actions]")!;
  #save = this.#button("save-button");
  #cancel = this.#button("cancel-button");
  #anchor = validationAnchor(this, this.#control);
  #editing = false;
  /** The value that cancel returns to. */
  #before = "";
  #restoringFocus = false;
  #i18n: EditableI18n = {};

  constructor() {
    super();
    handleOwnClicks(this);
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] !== this || event.defaultPrevented) return;
      if (this.activationMode === "dblclick") this.focus();
      else this.edit();
    });
    // Keyboards and assistive technology click without a pointer count, whatever the pointer gesture is.
    this.#preview.addEventListener("click", (event) => {
      if (event.detail === 0 || this.activationMode !== "dblclick") this.edit();
    });
    this.#preview.addEventListener("dblclick", () => this.edit());
    this.#preview.addEventListener("focus", () => {
      if (this.activationMode === "focus" && !this.#restoringFocus) this.edit();
    });
    // Holding Enter must not alternate between editing and committing.
    this.#preview.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && event.repeat) event.preventDefault();
    });
    this.input.addEventListener("keydown", this.#onKeydown);
    // Enter belongs to editing here. This also covers the keypress of the Enter that opened the editor.
    this.input.addEventListener("keypress", (event) => {
      if (event.key === "Enter") event.preventDefault();
    });
    // Commit reports `change` once, so the editor's own event is dropped before the field forwards it.
    this.#control.addEventListener("change", (event) => event.stopImmediatePropagation(), true);
    this.#actions.addEventListener("mousedown", (event) => event.preventDefault());
    this.#save.addEventListener("click", () => this.commit());
    this.#cancel.addEventListener("click", () => this.cancel());
    this.#control.addEventListener("focusout", this.#onFocusout);
  }
  protected override get upgradedProperties(): readonly string[] {
    return ["i18n", "value"];
  }

  /** Whether the text input is shown. The `editing` custom state follows it. */
  get editing(): boolean {
    return this.#editing;
  }
  /** What commits an edit besides the save button; leaving the field any other way cancels it. */
  get submitMode(): EditableSubmitMode {
    const mode = this.getAttribute("submit-mode");
    return mode === "enter" || mode === "blur" || mode === "none" ? mode : "both";
  }
  set submitMode(value: EditableSubmitMode) {
    this.setAttribute("submit-mode", value);
  }
  /** The pointer gesture that starts editing. Enter and Space on the preview always do. */
  get activationMode(): EditableActivationMode {
    const mode = this.getAttribute("activation-mode");
    return mode === "dblclick" || mode === "focus" ? mode : "click";
  }
  set activationMode(value: EditableActivationMode) {
    this.setAttribute("activation-mode", value);
  }
  /** Like a native text input, `-1` means no limit. */
  get maxLength(): number {
    const value = this.getAttribute("maxlength")?.trim() ?? "";
    return /^\d+$/.test(value) ? Number(value) : -1;
  }
  set maxLength(value: number) {
    if (value < 0) this.removeAttribute("maxlength");
    else this.setAttribute("maxlength", String(value));
  }
  get placeholder(): string {
    return this.getAttribute("placeholder") ?? "";
  }
  set placeholder(value: string) {
    this.setAttribute("placeholder", value);
  }
  /** Replaces built-in English strings. Assign a new object to change them; omitted entries stay English. */
  get i18n(): EditableI18n {
    return this.#i18n;
  }
  set i18n(value: EditableI18n | null | undefined) {
    this.#i18n = value ?? {};
    this.refresh();
  }

  /** Shows the text input, focuses it, and selects its text. */
  edit(): void {
    if (this.#editing || !this.#editable || !this.isConnected) return;
    this.#before = this.value;
    this.#present(true);
    this.#report("edit");
  }
  /** Keeps the edited text and returns to the preview. */
  commit(): void {
    if (!this.#editing) return;
    const changed = this.value !== this.#before;
    this.#present(false);
    if (changed) this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    this.#report("commit");
  }
  /** Returns to the preview and to the value from before editing. */
  cancel(): void {
    if (!this.#editing) return;
    const changed = this.value !== this.#before;
    this.#present(false);
    if (changed) {
      this.value = this.#before;
      this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    }
    this.#report("cancel");
  }
  override focus(options?: FocusOptions): void {
    if (this.#editing) super.focus(options);
    else this.#preview.focus(options);
  }

  protected override get [defaultLabel](): string {
    return this.#text("label");
  }
  protected override [presentLabel](name: string, description: string): void {
    super[presentLabel](name, description);
    const value = this.#previewText.textContent ?? "";
    this.#preview.ariaLabel = fillNamed(this.#text(this.readOnly ? "view" : "edit"), { label: name, value });
    this.#preview.ariaDescription = description || null;
    this.#save.ariaLabel = fillNamed(this.#text("save"), { label: name });
    this.#cancel.ariaLabel = fillNamed(this.#text("cancel"), { label: name });
  }
  override refresh(): void {
    const { value, input } = this;
    setText(this.#previewText, value || this.placeholder || this.#text("placeholder"));
    this.#control.toggleAttribute("data-empty", !value);
    this.internals.states[value ? "delete" : "add"]("empty");
    super.refresh();
    input.placeholder = this.placeholder || this.#text("placeholder");
    this.#preview.disabled = input.disabled;
    setAttribute(this.#preview, "aria-disabled", this.readOnly ? "true" : null);
    // A field that becomes disabled or read-only keeps the text the form already has.
    if (this.#editing && !this.#editable) this.#present(false);
  }
  override [validateField](internals: ElementInternals): HTMLElement {
    const editor = super[validateField](internals);
    // The browser can only focus and point at the part that is showing.
    const anchor = this.#anchor(this.#editing ? editor : this.#preview);
    const { validity } = internals;
    const [key, limit] = validity.valueMissing
      ? (["required", ""] as const)
      : validity.tooShort
        ? (["tooShort", this.getAttribute("minlength")!] as const)
        : validity.tooLong
          ? (["tooLong", this.getAttribute("maxlength")!] as const)
          : (["pattern", ""] as const);
    if (!validity.valid) internals.setValidity(validity, fillNamed(this.#text(key), { count: limit }), anchor);
    return anchor;
  }
  override [presentValidity](internals: ElementInternals): void {
    super[presentValidity](internals);
    setAttribute(this.#preview, "aria-invalid", String(visiblyInvalid(this)));
  }
  override [resetField](): void {
    this.#present(false);
    super[resetField]();
  }
  override [restoreField](state: string | File | FormData, mode: "restore" | "autocomplete"): void {
    this.#present(false);
    super[restoreField](state, mode);
  }

  #button(part: string): HTMLButtonElement {
    return this.#control.querySelector<HTMLButtonElement>(`[part=${part}]`)!;
  }
  #text(key: keyof EditableText): string {
    return i18nText(editableText, this.#i18n, key);
  }
  get #editable(): boolean {
    return !this.input.disabled && !this.readOnly;
  }
  /** Shows the arriving part before hiding the other, so focus moves within the field instead of leaving it. */
  #present(editing: boolean): void {
    if (editing === this.#editing) return;
    this.#editing = editing;
    this.internals.states[editing ? "add" : "delete"]("editing");
    const [shown, hidden] = editing
      ? [[this.input, this.#actions], [this.#preview]]
      : [[this.#preview], [this.input, this.#actions]];
    for (const part of shown) part.hidden = false;
    this.refresh();
    if (editing) {
      this.input.focus();
      this.input.select();
    } else if (this.shadowRoot!.activeElement) {
      this.#restoringFocus = true;
      this.#preview.focus();
      this.#restoringFocus = false;
    }
    for (const part of hidden) part.hidden = true;
  }
  #report(reason: EditingChangeDetail["reason"]): void {
    this.dispatchEvent(
      new CustomEvent<EditingChangeDetail>("editingchange", {
        detail: { editing: this.#editing, reason },
        bubbles: true,
        composed: true,
      }),
    );
  }
  #onKeydown = (event: KeyboardEvent): void => {
    // Safari reports the Enter that ends a composition with key code 229 after the composition is over.
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") {
      event.preventDefault();
      this.cancel();
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat && (this.submitMode === "enter" || this.submitMode === "both")) this.commit();
    }
  };
  #onFocusout = (event: FocusEvent): void => {
    if (!this.#editing || (event.relatedTarget instanceof Node && this.#control.contains(event.relatedTarget))) return;
    // Switching to another window keeps the focused editor, so it is not the end of the edit.
    if (!document.hasFocus()) return;
    if (this.submitMode === "blur" || this.submitMode === "both") this.commit();
    else this.cancel();
  };
}
