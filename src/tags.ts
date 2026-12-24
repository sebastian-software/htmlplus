import { presentValidity } from "./naos-form.js";
import Tags from "./tags.generated.js";
import { fieldLabel, LabelContext, referencedText } from "./field-label.js";
import { parseTags, resetTags, tagsText, validateTags, type TagsI18n } from "./tags-behavior.js";
import { i18nText } from "./i18n.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { upgradeProperties } from "./upgrade.js";
import { uniqueTags } from "./validation.js";

// Naos exposes the same ElementInternals it uses for native submission.
const formControlKey = Symbol.for("naos.formControl");

export class HPlusTags extends Tags {
  static override get observedAttributes(): string[] {
    return [
      ...Tags.observedAttributes.filter((name) => name !== "read-only"),
      "value",
      "readonly",
      "placeholder",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
    ];
  }
  declare readonly [formControlKey]: { readonly internals: ElementInternals; sync(): void };
  #dirty = false;
  #labelContext = new LabelContext(this, () => this.#label());

  constructor() {
    super();
    this[formControlKey].internals.role = "group";
    trackTouched(this, () => this[formControlKey].sync());
  }
  override connectedCallback(): void {
    upgradeProperties(this, ["i18n", "value"]);
    super.connectedCallback();
    this.#labelContext.connect();
    this.#label();
    queueMicrotask(() => this.#label());
  }
  override disconnectedCallback(): void {
    this.#labelContext.disconnect();
    super.disconnectedCallback();
  }
  override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === "value") {
      if (!this.#dirty) this.#replaceTags(this.defaultValue);
    } else if (name === "placeholder" || name.startsWith("aria-")) this.#label();
    // Naos reads `disabled="false"` as false; like native fields, only the attribute's presence counts here.
    else if (name === "readonly") super.readOnly = newValue !== null;
    else if (name === "disabled" || name === "required") super[name] = newValue !== null;
    else super.attributeChangedCallback(name, oldValue, newValue);
    if (!this.isConnected) this[formControlKey].sync();
  }
  override get value(): string[] {
    return [...super.value];
  }
  override set value(values: readonly string[]) {
    if (!Array.isArray(values) || !values.every((value) => typeof value === "string"))
      throw new TypeError("hplus-tags.value must be an array of strings.");
    this.#dirty = true;
    this.#clearDraft();
    this.#replaceTags(uniqueTags(values));
    if (!this.isConnected) this[formControlKey].sync();
  }
  get defaultValue(): string[] {
    return uniqueTags(parseTags(this.getAttribute("value")) ?? []);
  }
  set defaultValue(values: readonly string[]) {
    this.setAttribute("value", JSON.stringify(uniqueTags(values)));
  }
  override get readOnly(): boolean {
    return this.hasAttribute("readonly");
  }
  override set readOnly(value: boolean) {
    this.toggleAttribute("readonly", Boolean(value));
  }
  /** Replaces built-in English strings. Assign a new object to change them; omitted entries stay English. */
  override get i18n(): TagsI18n {
    return super.i18n;
  }
  override set i18n(value: TagsI18n | null | undefined) {
    super.i18n = value ?? {};
    this.#label();
    this[formControlKey].sync();
  }
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector("input")?.focus(options);
  }
  [resetTags](): void {
    this.#dirty = false;
    this.removeAttribute("data-touched");
    this.#clearDraft();
    this.#replaceTags(this.defaultValue);
    if (!this.isConnected) this[formControlKey].sync();
  }
  [presentValidity](): void {
    this.shadowRoot?.querySelector("input")?.setAttribute("aria-invalid", String(visiblyInvalid(this)));
  }
  [validateTags](internals: ElementInternals, required: boolean, disabled: boolean): HTMLInputElement | undefined {
    internals.ariaRequired = String(required);
    internals.ariaDisabled = String(disabled);
    const input = this.shadowRoot?.querySelector("input") ?? undefined;
    if (required && !super.value.length)
      internals.setValidity({ valueMissing: true }, i18nText(tagsText, super.i18n, "required"), input);
    else internals.setValidity({});
    input?.setAttribute("aria-required", String(required));
    return input;
  }
  #clearDraft(): void {
    const input = this.shadowRoot?.querySelector("input");
    if (input) input.value = "";
  }
  #replaceTags(values: string[]): void {
    const focused = this.shadowRoot?.activeElement;
    const index = focused instanceof HTMLButtonElement ? Number(focused.dataset.index) : -1;
    super.value = values;
    if (index >= 0) this.shadowRoot?.querySelector<HTMLButtonElement>(`button[data-index="${index}"]`)?.focus();
  }
  #label(): void {
    const input = this.shadowRoot?.querySelector("input");
    if (!input) return;
    input.placeholder = this.getAttribute("placeholder") ?? i18nText(tagsText, super.i18n, "placeholder");
    input.setAttribute("aria-label", fieldLabel(this, this.labels, i18nText(tagsText, super.i18n, "label")));
    input.setAttribute("aria-description", referencedText(this, "aria-describedby"));
  }
}
