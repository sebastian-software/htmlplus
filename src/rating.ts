import RatingElement from "./rating.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, validateField, resetField, restoreField } from "./naos-form.js";
import { SdkParts } from "./sdk-parts.js";
import { rating } from "@ui-sdk/core/rating";
import { interactionId } from "./interaction.js";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";

export class HPlusRating extends RatingElement {
  static observedAttributes = [
    "value",
    "count",
    "disabled",
    "readonly",
    "required",
    "dir",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #root = prepareShadow(this);
  #container: HTMLElement;
  #control: HTMLElement;
  #label: HTMLElement;
  #clear: HTMLButtonElement;
  #output: HTMLElement;
  #itemTemplate = this.#root.querySelector("template")!;
  #items: HTMLButtonElement[] = [];
  #id = interactionId("rating");
  #behavior?: ReturnType<typeof rating>;
  #bindings = new SdkParts();
  #value: number | null = null;
  #dirty = false;
  #formDisabled = false;
  #customError = "";
  #labelContext = new LabelContext(this, () => this.#render());

  constructor() {
    super();
    trackTouched(this, () => this.#sync());
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this && !event.defaultPrevented) this.focus();
    });
    this.#container = this.#root.querySelector("[part=root]")!;
    this.#control = this.#root.querySelector("[part=control]")!;
    this.#label = this.#root.querySelector("[part=label]")!;
    this.#clear = this.#root.querySelector("[part=clear-button]")!;
    this.#output = this.#root.querySelector("[part=value-text]")!;
    this.#clear.addEventListener("click", () => {
      if (!this.#disabled && !this.readOnly && this.#behavior) {
        this.#behavior.api.setValue(null);
        queueMicrotask(() => {
          if (this.isConnected) this.focus();
        });
      }
    });
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["value"]);
    this.#labelContext.connect();
    if (!this.#dirty) this.#value = this.defaultValue;
    this.#reconcile();
    this.#behavior = rating(this.#props());
    this.#sync();
    queueMicrotask(() => {
      if (this.isConnected) this.#sync();
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#bindings.clear();
    this.#behavior?.destroy();
    this.#behavior = undefined;
  }
  attributeChangedCallback(): void {
    if (!this.#dirty) this.#value = this.defaultValue;
    if (this.#value !== null) this.#value = Math.min(this.count, this.#value);
    this.#reconcile();
    this.#sync();
  }
  get value(): number | null {
    return this.#value;
  }
  set value(value: number | null) {
    if (value !== null && (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > this.count))
      throw new RangeError("hplus-rating.value must be null or a whole score between 1 and count.");
    this.#dirty = true;
    this.#value = value;
    this.#sync();
  }
  get defaultValue(): number | null {
    const value = Number(this.getAttribute("value"));
    return Number.isInteger(value) && value >= 1 && value <= this.count ? value : null;
  }
  set defaultValue(value: number | null) {
    if (value !== null && (!Number.isInteger(value) || value < 1 || value > this.count))
      throw new RangeError("Default score must be null or a whole score between 1 and count.");
    if (value === null) this.removeAttribute("value");
    else this.setAttribute("value", String(value));
  }
  get count(): number {
    const value = Number(this.getAttribute("count"));
    return Number.isInteger(value) && value >= 1 && value <= 10 ? value : 5;
  }
  set count(value: number) {
    if (!Number.isInteger(value) || value < 1 || value > 10)
      throw new RangeError("Rating count must be between 1 and 10.");
    this.setAttribute("count", String(value));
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
  get readOnly(): boolean {
    return this.hasAttribute("readonly");
  }
  set readOnly(value: boolean) {
    this.toggleAttribute("readonly", Boolean(value));
  }
  get required(): boolean {
    return this.hasAttribute("required");
  }
  set required(value: boolean) {
    this.toggleAttribute("required", Boolean(value));
  }
  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }
  get labels(): NodeList {
    return this.#internals.labels;
  }
  get validity(): ValidityState {
    return this.#internals.validity;
  }
  get validationMessage(): string {
    return this.#internals.validationMessage;
  }
  get willValidate(): boolean {
    return this.#internals.willValidate;
  }
  checkValidity(): boolean {
    return this.#internals.checkValidity();
  }
  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }
  setCustomValidity(message: string): void {
    this.#customError = String(message);
    this.#sync();
  }
  override focus(options?: FocusOptions): void {
    if (!this.#disabled) this.#items[(this.#value ?? 1) - 1]?.focus(options);
  }
  clear(): void {
    this.value = null;
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    super.formDisabledCallback(disabled);
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#value = this.defaultValue;
    this.removeAttribute("data-touched");
    this.#sync();
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    if (state === "") this.value = null;
    else {
      const value = Number(state);
      if (Number.isInteger(value) && value >= 1 && value <= this.count) this.value = value;
    }
  }
  get #disabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  #props() {
    return {
      id: this.#id,
      value: this.#value,
      max: this.count,
      readOnly: this.readOnly,
      required: this.required,
      disabled: this.#disabled,
      getValueLabel: (value: number) => `${value} of ${this.count}`,
      onValueChange: (value: number | null) => {
        const next = value === null || value <= 0 ? null : Math.min(this.count, Math.round(value));
        if (this.#disabled || this.readOnly || next === this.#value) return;
        this.#dirty = true;
        this.#value = next;
        this.#sync();
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      },
    };
  }
  #reconcile(): void {
    const removedFocus = this.#items.slice(this.count).some((item) => this.#root.activeElement === item);
    while (this.#items.length < this.count) {
      const item = this.#itemTemplate.content.firstElementChild!.cloneNode(true) as HTMLButtonElement;
      this.#items.push(item);
      this.#control.append(item);
    }
    this.#bindings.retain([
      this.#container,
      this.#control,
      ...this.#items.slice(0, this.count).flatMap((item) => [item, item.firstElementChild!]),
    ]);
    for (const item of this.#items.splice(this.count)) item.remove();
    if (removedFocus) queueMicrotask(() => this.focus());
  }
  [validateField](internals: ElementInternals): void {
    if (this.#customError) internals.setValidity({ customError: true }, this.#customError, this.#items[0]);
    else if (this.required && this.#value === null)
      internals.setValidity({ valueMissing: true }, "Choose a rating to continue.", this.#items[0]);
    else internals.setValidity({});
  }
  #sync(): void {
    formHandle(this).sync();
    if (this.#value === null) this.#internals.states.delete("rated");
    else this.#internals.states.add("rated");

    this.#behavior?.setOptions(this.#props());
    this.#render();
  }
  #render(): void {
    const api = this.#behavior;
    if (!api) return;
    this.#bindings.apply(this.#control, api.part("root"), ["role", "aria-label"]);
    this.#control.setAttribute("role", "radiogroup");
    this.#control.setAttribute("aria-readonly", String(this.readOnly));
    this.#label.id = `${this.#id}-label`;
    this.#control.setAttribute("aria-labelledby", this.#label.id);
    this.#label.textContent = fieldLabel(this, this.labels, "Rating");
    this.#control.setAttribute("aria-invalid", String(visiblyInvalid(this)));
    this.#control.setAttribute("aria-required", String(this.required));
    const description = referencedText(this, "aria-describedby");
    if (description) this.#control.setAttribute("aria-description", description);
    else this.#control.removeAttribute("aria-description");
    this.#container.toggleAttribute("data-disabled", this.#disabled);
    this.#container.toggleAttribute("data-readonly", this.readOnly);
    this.#clear.disabled = this.#disabled || this.readOnly || this.#value === null;
    this.#clear.setAttribute("aria-label", `Clear ${this.#label.textContent}`);
    this.#output.textContent = this.#value === null ? "Not rated" : `${this.#value} of ${this.count}`;
    this.#items.forEach((item, index) => {
      this.#bindings.apply(item.firstElementChild as HTMLElement, api.part("item", { index: index + 1 }), [
        "style",
        "data-checked",
        "data-highlighted",
      ]);
      this.#bindings.apply(item, api.part("radio", { value: String(index + 1) }), ["style", "aria-hidden", "tabindex"]);
      item.setAttribute("aria-label", `${index + 1} of ${this.count}`);
      const checked = this.#value === index + 1;
      item.setAttribute("aria-checked", String(checked));
      item.toggleAttribute("data-checked", checked);
      item.tabIndex = this.#disabled ? -1 : index === (this.#value ?? 1) - 1 ? 0 : -1;
      item.disabled = this.#disabled;
      item.part.toggle("selected-item", checked);
    });
  }
}
