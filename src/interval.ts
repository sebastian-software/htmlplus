import IntervalView from "./interval.generated.js";
import { formHandle, submitValue, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { prepareShadow } from "./naos.js";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { isEditing } from "./editing.js";
import { enableImplicitSubmission } from "./implicit-submission.js";

export type IntervalValue = readonly [number | null, number | null];

function pair(value: unknown): value is IntervalValue {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((item) => item === null || (typeof item === "number" && Number.isFinite(item)))
  );
}

/** Two numeric boundaries, serialized under explicit, independent field names. */
export class HPlusInterval extends IntervalView {
  static observedAttributes = [
    "value",
    "name",
    "lower-name",
    "upper-name",
    "lower-label",
    "upper-label",
    "disabled",
    "readonly",
    "required",
    "min",
    "max",
    "step",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #inputs: [HTMLInputElement, HTMLInputElement];
  #dirty = false;
  #formDisabled = false;
  #customError = "";
  #labelContext = new LabelContext(this, () => this.#sync());

  constructor() {
    super();
    const root = prepareShadow(this);
    this.#inputs = [root.querySelectorAll("input")[0]!, root.querySelectorAll("input")[1]!];
    this.#internals.role = "group";
    enableImplicitSubmission(this, this.#inputs);
    for (const input of this.#inputs) {
      input.addEventListener("input", () => {
        this.#dirty = true;
        this.#sync();
      });
      input.addEventListener("change", (event) => {
        event.stopPropagation();
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      });
    }
    trackTouched(this, () => this.#sync());
  }
  connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["value"]);
    this.#labelContext.connect();
    this.#sync();
    queueMicrotask(() => this.#sync());
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
  }
  attributeChangedCallback(name: string): void {
    if (name === "value" && !this.#dirty) this.#write(this.defaultValue);
    this.#sync();
  }
  get value(): IntervalValue {
    return this.#inputs.map((input) => (input.value === "" ? null : input.valueAsNumber)) as unknown as IntervalValue;
  }
  set value(value: IntervalValue) {
    if (!pair(value)) throw new TypeError("hplus-interval.value must be [number | null, number | null].");
    this.#dirty = true;
    const unchanged = value[0] === this.value[0] && value[1] === this.value[1];
    if (!unchanged || !this.#inputs.some(isEditing)) this.#write(value);
    this.#sync();
  }
  get defaultValue(): IntervalValue {
    try {
      const value: unknown = JSON.parse(this.getAttribute("value") ?? "[null,null]");
      return pair(value) ? value : [null, null];
    } catch {
      return [null, null];
    }
  }
  set defaultValue(value: IntervalValue) {
    if (!pair(value)) throw new TypeError("hplus-interval.defaultValue must contain two finite numbers or nulls.");
    this.setAttribute("value", JSON.stringify(value));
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
    this.#inputs[0].focus(options);
  }
  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#write(this.defaultValue);
    this.removeAttribute("data-touched");
    this.#sync();
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    try {
      const values: unknown = JSON.parse(state);
      if (Array.isArray(values) && values.length === 2 && values.every((item) => typeof item === "string")) {
        this.#dirty = true;
        this.#inputs.forEach((input, index) => {
          input.value = values[index]!;
        });
        this.#sync();
      }
    } catch {
      /* Ignore incompatible restored state. */
    }
  }
  #write(value: IntervalValue): void {
    this.#inputs.forEach((input, index) => {
      input.value = value[index] === null ? "" : String(value[index]);
    });
  }
  #sync(): void {
    formHandle(this).sync();
  }
  [submitValue](): FormData {
    const data = new FormData();
    this.#inputs.forEach((input, index) => {
      const side = index === 0 ? "lower" : "upper";
      if (this.name && input.value !== "")
        data.append(this.getAttribute(`${side}-name`) || `${this.name}.${index === 0 ? "min" : "max"}`, input.value);
    });
    return data;
  }
  [saveState](): string {
    return JSON.stringify(this.#inputs.map((input) => input.value));
  }
  [validateField](internals: ElementInternals): void {
    const label = fieldLabel(this, this.labels, "Interval"),
      description = referencedText(this, "aria-describedby");
    this.#internals.ariaLabel = label;
    let flags: ValidityStateFlags = {};
    let message = "";
    let anchor = this.#inputs[0];
    this.#inputs.forEach((input, index) => {
      const side = index === 0 ? "lower" : "upper";
      const sideLabel = this.getAttribute(`${side}-label`) ?? (index === 0 ? "From" : "To");
      this.shadowRoot!.querySelector(`[part=${side}-label]`)!.textContent = sideLabel;
      input.setAttribute("aria-label", `${label}: ${sideLabel}`);
      input.setAttribute("aria-description", description);
      input.disabled = this.disabled || this.#formDisabled;
      input.readOnly = this.readOnly;
      input.required = this.required;
      for (const attribute of ["min", "max", "step"]) {
        if (this.hasAttribute(attribute)) input.setAttribute(attribute, this.getAttribute(attribute)!);
        else input.removeAttribute(attribute);
      }
      if (!message && !input.validity.valid) {
        for (const flag of ["valueMissing", "badInput", "rangeUnderflow", "rangeOverflow", "stepMismatch"] as const)
          if (input.validity[flag]) flags[flag] = true;
        message = input.validationMessage;
        anchor = input;
      }
    });
    const [lower, upper] = this.value;
    if (!message && lower !== null && upper !== null && lower > upper) {
      flags = { customError: true };
      message = "The lower boundary must not exceed the upper boundary.";
      anchor = this.#inputs[1];
    }
    if (this.#customError) {
      flags = { customError: true };
      message = this.#customError;
    }
    if (this.readOnly) {
      flags = {};
      message = "";
    }
    internals.setValidity(flags, message, anchor);
    for (const input of this.#inputs) input.setAttribute("aria-invalid", String(visiblyInvalid(this)));
  }
}
