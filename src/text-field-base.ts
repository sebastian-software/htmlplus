import { formHandle, presentValidity, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { prepareShadow } from "./naos.js";
import type { NaosField } from "./naos-form.js";
import type { FieldValidation } from "./validation.js";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { textValue, upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { isEditing } from "./editing.js";
import { enableImplicitSubmission } from "./implicit-submission.js";

/** Hooks for a field that names more than its editor. Symbols keep them out of the public element API. */
export const defaultLabel = Symbol("defaultLabel");
export const presentLabel = Symbol("presentLabel");

/** A shared protected interface for specialized text editors. */
declare class TextFieldHooks extends NaosField {
  protected readonly internals: ElementInternals;
  protected get restorationState(): string | null;
  protected get upgradedProperties(): readonly string[];
  protected get defaultDisplayValue(): string;
  protected get dirty(): boolean;
  protected markDirty(): void;
  protected presentValue(value: string): string;
  protected editorLength(length: string): string;
  protected get [defaultLabel](): string;
  protected [presentLabel](name: string, description: string): void;
}

export declare class TextFieldControl extends TextFieldHooks {
  get input(): HTMLInputElement;
  get displayValue(): string;
  detail: string;
  get value(): string;
  set value(value: string);
  get defaultValue(): string;
  set defaultValue(value: string);
  get name(): string;
  set name(value: string);
  get disabled(): boolean;
  set disabled(value: boolean);
  get required(): boolean;
  set required(value: boolean);
  get readOnly(): boolean;
  set readOnly(value: boolean);
  get defaultPattern(): string;
  get defaultInputMode(): string;
  get defaultAutocomplete(): AutoFill;
  normalizeValue(value: string): string;
  validateValue(value: string): FieldValidation;
  [validateField](internals: ElementInternals): HTMLElement;
  [presentValidity](internals: ElementInternals): void;
  [resetField](): void;
  [restoreField](state: string | File | FormData, mode: "restore" | "autocomplete"): void;
  refresh(): void;
  attributeChangedCallback(name: string): void;
}

export function textField(layout: typeof NaosField): typeof TextFieldControl {
  const View = layout as typeof TextFieldHooks;
  /** A native editor with a separate canonical value owned by ElementInternals. */
  class TextField extends View {
    static observedAttributes = [
      "value",
      "name",
      "disabled",
      "readonly",
      "required",
      "pattern",
      "minlength",
      "maxlength",
      "placeholder",
      "autocomplete",
      "inputmode",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
    ];
    #form = formHandle(this);
    protected readonly internals = this.#form.internals;
    #input: HTMLInputElement;
    #dirty = false;
    #formDisabled = false;
    #labelContext = new LabelContext(this, () => this.#label());
    detail = "";

    constructor() {
      super();
      const root = prepareShadow(this);
      this.#input = root.querySelector("input")!;
      this.internals.role = "group";
      enableImplicitSubmission(this, [this.#input]);
      this.#input.addEventListener("input", this.#onInput);
      this.#input.addEventListener("change", (event) => {
        event.stopPropagation();
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      });
      this.#input.addEventListener("compositionend", () => this.refresh());
      trackTouched(this, () => this.refresh());
    }

    protected get upgradedProperties(): readonly string[] {
      return ["value"];
    }
    connectedCallback(): void {
      super.connectedCallback();
      upgradeProperties(this, this.upgradedProperties);
      this.#labelContext.connect();
      this.refresh();
      queueMicrotask(() => this.#label());
    }
    disconnectedCallback(): void {
      super.disconnectedCallback();
      this.#labelContext.disconnect();
    }
    attributeChangedCallback(name: string): void {
      if (name === "value" && !this.#dirty) this.#input.value = this.defaultDisplayValue;
      this.refresh();
    }
    get input(): HTMLInputElement {
      return this.#input;
    }
    get value(): string {
      return this.normalizeValue(this.#input.value);
    }
    set value(value: string) {
      const text = textValue(value);
      this.#dirty = true;
      if (!isEditing(this.#input) || this.normalizeValue(text) !== this.value)
        this.#input.value = this.presentValue(text);
      this.refresh();
    }
    get displayValue(): string {
      return this.#input.value;
    }
    get defaultValue(): string {
      return this.getAttribute("value") ?? "";
    }
    protected get defaultDisplayValue(): string {
      return this.defaultValue;
    }
    protected get dirty(): boolean {
      return this.#dirty;
    }
    protected markDirty(): void {
      this.#dirty = true;
    }
    protected presentValue(value: string): string {
      return this.normalizeValue(value);
    }
    /** Native length limits count editor text, which can differ from the canonical value. */
    protected editorLength(length: string): string {
      return length;
    }
    protected get restorationState(): string | null {
      return this.#input.value;
    }
    [saveState](): string | null {
      return this.restorationState;
    }
    set defaultValue(value: string) {
      this.setAttribute("value", value);
    }
    get name(): string {
      return this.getAttribute("name") ?? "";
    }
    set name(value: string) {
      this.setAttribute("name", value);
    }
    get disabled(): boolean {
      return this.hasAttribute("disabled");
    }
    set disabled(value: boolean) {
      this.toggleAttribute("disabled", Boolean(value));
    }
    get required(): boolean {
      return this.hasAttribute("required");
    }
    set required(value: boolean) {
      this.toggleAttribute("required", Boolean(value));
    }
    get readOnly(): boolean {
      return this.hasAttribute("readonly");
    }
    set readOnly(value: boolean) {
      this.toggleAttribute("readonly", Boolean(value));
    }
    get defaultPattern(): string {
      return "";
    }
    get defaultInputMode(): string {
      return "text";
    }
    get defaultAutocomplete(): AutoFill {
      return "off";
    }
    normalizeValue(value: string): string {
      return value;
    }
    validateValue(_value: string): FieldValidation {
      return { message: "", detail: "" };
    }

    refresh(): void {
      const input = this.#input;
      input.disabled = this.disabled || this.#formDisabled;
      input.readOnly = this.readOnly;
      input.placeholder = this.getAttribute("placeholder") ?? "";
      input.inputMode = this.getAttribute("inputmode") ?? this.defaultInputMode;
      input.setAttribute("autocomplete", this.getAttribute("autocomplete") ?? this.defaultAutocomplete);
      input.setAttribute("aria-required", String(this.required));
      for (const attribute of ["minlength", "maxlength"]) {
        if (this.hasAttribute(attribute))
          input.setAttribute(attribute, this.editorLength(this.getAttribute(attribute)!));
        else input.removeAttribute(attribute);
      }
      this.#label();
      this.#form.sync();
    }
    [presentValidity](internals: ElementInternals): void {
      if (this.readOnly) internals.setValidity({});
      this.#input.setAttribute("aria-invalid", String(visiblyInvalid(this)));
    }
    [validateField](internals: ElementInternals): HTMLInputElement {
      const input = this.#input;
      const value = this.value;
      const result = this.validateValue(value);
      this.detail = result.detail;
      let flags: ValidityStateFlags = {};
      let message = "";
      if (!this.readOnly) {
        if (this.required && !value) {
          flags = { valueMissing: true };
          message = "Fill out this field.";
        } else if (value && result.message) {
          flags = { [result.flag ?? "patternMismatch"]: true };
          message = result.message;
        } else if (value) {
          const pattern = this.getAttribute("pattern") ?? this.defaultPattern;
          let mismatch = false;
          if (pattern) {
            try {
              mismatch = !new RegExp(`^(?:${pattern})$`, "v").test(value);
            } catch {
              /* HTML ignores invalid patterns. */
            }
          }
          const min = this.getAttribute("minlength");
          const max = this.getAttribute("maxlength");
          if (mismatch) {
            flags = { patternMismatch: true };
            message = "Match the requested format.";
          } else if (min !== null && value.length < Number(min)) {
            flags = { tooShort: true };
            message = `Use at least ${min} characters.`;
          } else if (max !== null && value.length > Number(max)) {
            flags = { tooLong: true };
            message = `Use no more than ${max} characters.`;
          }
        }
      }
      internals.setValidity(flags, message, input);
      return input;
    }
    override focus(options?: FocusOptions): void {
      this.#input.focus(options);
    }
    formDisabledCallback(disabled: boolean): void {
      this.#formDisabled = disabled;
      this.refresh();
    }
    [resetField](): void {
      this.#dirty = false;
      this.#input.value = this.defaultDisplayValue;
      this.removeAttribute("data-touched");
      this.refresh();
    }
    [restoreField](state: string | File | FormData): void {
      if (typeof state !== "string") return;
      this.#dirty = true;
      this.#input.value = state;
      this.refresh();
    }
    /** Name of a field without a label. */
    protected get [defaultLabel](): string {
      return "Text field";
    }
    protected [presentLabel](name: string, description: string): void {
      this.#input.setAttribute("aria-label", name);
      this.#input.setAttribute("aria-description", description);
    }
    #label(): void {
      this[presentLabel](fieldLabel(this, this.labels, this[defaultLabel]), referencedText(this, "aria-describedby"));
    }
    #onInput = (event: Event): void => {
      this.#dirty = true;
      if (event instanceof InputEvent && event.isComposing) return;
      // Canonical serialization does not assign the editor's value.
      this.refresh();
    };
  }

  return TextField;
}
