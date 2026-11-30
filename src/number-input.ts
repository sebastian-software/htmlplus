import { bindRepeat } from "@ui-sdk/core";
import { numberInput } from "@ui-sdk/core/number-input";
import { NumberParser } from "@internationalized/number";
import { label } from "./compound-input.js";
import NumberEditor from "./number-input.generated.js";
import { textField } from "./text-field-base.js";
import { interactionId } from "./interaction.js";
import { validateField } from "./naos-form.js";
import { visiblyInvalid } from "./touched.js";
import { isEditing } from "./editing.js";
import { LocaleContext } from "./locale.js";
import { textValue } from "./upgrade.js";

// The editor never displays grouping, so a separator is more likely a mistaken decimal mark than a group.
function parseNumber(text: string, locale: string): number {
  return new NumberParser(locale, { useGrouping: false }).parse(text);
}

export class HPlusNumberInput extends textField(NumberEditor) {
  static override observedAttributes = [
    ...super.observedAttributes,
    "min",
    "max",
    "step",
    "locale",
    "lang",
    "dir",
    "increment-label",
    "decrement-label",
  ];
  #id = interactionId("number");
  #behavior?: ReturnType<typeof numberInput>;

  #control: HTMLElement;
  #releaseSteppers: Array<() => void> = [];

  #activeLocale = "en-US";
  #localeDraft = false;
  #localeContext = new LocaleContext(this, (requested) => {
    const raw = this.input.value,
      value = this.#localeDraft ? NaN : parseNumber(raw, this.#activeLocale);
    try {
      this.#activeLocale = new Intl.NumberFormat(requested).resolvedOptions().locale;
    } catch {
      this.#activeLocale = "en-US";
    }
    if (!this.dirty) this.input.value = this.defaultDisplayValue;
    else if (raw.trim() && Number.isFinite(value))
      this.input.value = new Intl.NumberFormat(this.locale, { useGrouping: false, maximumFractionDigits: 20 }).format(
        value,
      );
    else this.#localeDraft = Boolean(raw.trim());
    this.input.lang = this.locale;
    this.refresh();
  });
  constructor() {
    super();
    this.#control = this.shadowRoot!.querySelector<HTMLElement>('[part="control"]')!;
    this.input.addEventListener("keydown", (event) => {
      if (event.isComposing || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
      event.preventDefault();
      this.#stepBy(event.key === "ArrowUp" ? "increment" : "decrement", event.shiftKey);
    });
    this.input.id = `${this.#id}-editor`;
    this.input.addEventListener(
      "input",
      () => {
        this.#localeDraft = false;
      },
      true,
    );
  }
  get locale(): string {
    return this.#activeLocale;
  }
  override get defaultInputMode(): string {
    return "decimal";
  }
  protected override get upgradedProperties(): readonly string[] {
    return ["value", "valueAsNumber"];
  }
  protected override get defaultDisplayValue(): string {
    const value = Number(this.defaultValue);
    return this.defaultValue.trim() && Number.isFinite(value)
      ? new Intl.NumberFormat(this.locale, { useGrouping: false, maximumFractionDigits: 20 }).format(value)
      : "";
  }
  override attributeChangedCallback(name: string): void {
    if (name === "locale" || name === "lang") this.#localeContext.update();
    if (name === "value" && !this.dirty) this.#localeDraft = false;
    super.attributeChangedCallback(name);
  }
  set locale(value: string) {
    this.setAttribute("locale", value);
  }
  get valueAsNumber(): number {
    return this.#localeDraft ? NaN : parseNumber(this.input.value, this.locale);
  }
  set valueAsNumber(value: number) {
    this.value = Number.isFinite(value) ? String(value) : "";
  }
  get min(): number {
    return this.hasAttribute("min") ? Number(this.getAttribute("min")) : Number.MIN_SAFE_INTEGER;
  }
  set min(value: number) {
    this.setAttribute("min", String(value));
  }
  get max(): number {
    return this.hasAttribute("max") ? Number(this.getAttribute("max")) : Number.MAX_SAFE_INTEGER;
  }
  set max(value: number) {
    this.setAttribute("max", String(value));
  }
  get #anyStep(): boolean {
    return this.getAttribute("step")?.trim().toLowerCase() === "any";
  }
  // As with native step="any", no step constraint applies; stepping controls still move by one.
  get step(): number {
    return this.hasAttribute("step") && !this.#anyStep ? Number(this.getAttribute("step")) : 1;
  }
  set step(value: number | "any") {
    this.setAttribute("step", String(value));
  }
  override normalizeValue(value: string): string {
    const number = this.#localeDraft ? NaN : parseNumber(value, this.locale);
    return value.trim() && Number.isFinite(number) ? String(number) : "";
  }
  override get value(): string {
    return this.normalizeValue(this.input.value);
  }
  override set value(value: string) {
    const text = textValue(value),
      number = Number(text);
    if (isEditing(this.input) && this.value === (text.trim() && Number.isFinite(number) ? String(number) : "")) {
      this.markDirty();
      this.refresh();
      return;
    }
    this.#localeDraft = false;
    const formatted =
      text.trim() && Number.isFinite(number)
        ? new Intl.NumberFormat(this.locale, { useGrouping: false, maximumFractionDigits: 20 }).format(number)
        : "";
    // The base setter owns dirty/default behavior; restore the localized editor afterward.
    super.value = text;
    this.input.value = formatted;
    this.refresh();
  }
  override connectedCallback(): void {
    this.#localeContext.connect();
    if (!this.dirty) this.input.value = this.defaultDisplayValue;
    super.connectedCallback();
    this.#behavior = numberInput(this.#options());
    for (const action of ["increment", "decrement"] as const) {
      const button = this.#control.querySelector<HTMLButtonElement>(`[part=${action}-trigger]`)!;
      this.#releaseSteppers.push(
        bindRepeat(button, {
          disabled: () => button.disabled,
          onStep: () => {
            const changed = this.#stepBy(action);
            this.input.focus();
            return changed;
          },
        }),
      );
    }
    this.refresh();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const release of this.#releaseSteppers.splice(0)) release();
    this.#localeContext.disconnect();
    this.#behavior?.destroy();
    this.#behavior = undefined;
  }
  override formResetCallback(): void {
    this.#localeDraft = false;
    super.formResetCallback();
  }
  override formStateRestoreCallback(state: string): void {
    this.#localeDraft = false;
    super.formStateRestoreCallback(state);
  }
  override [validateField](internals: ElementInternals): void {
    super[validateField](internals);
    const raw = this.input.value.trim(),
      value = this.valueAsNumber;
    let flags: ValidityStateFlags = {},
      message = "";
    if (!this.readOnly && !this.validity.customError) {
      if (![this.min, this.max, this.step].every(Number.isFinite) || this.min > this.max || this.step <= 0) {
        flags = { customError: true };
        message = "Set finite bounds and a positive step.";
      } else if (raw && !Number.isFinite(value)) {
        flags = { badInput: true };
        message = "Enter a number.";
      } else if (this.required && !raw) {
        flags = { valueMissing: true };
        message = "Enter a number.";
      } else if (raw && value < this.min) {
        flags = { rangeUnderflow: true };
        message = `Use a value of at least ${this.min}.`;
      } else if (raw && value > this.max) {
        flags = { rangeOverflow: true };
        message = `Use a value no greater than ${this.max}.`;
      } else if (raw && !this.#anyStep) {
        const base = this.hasAttribute("min") ? this.min : 0,
          ticks = (value - base) / this.step;
        if (Math.abs(ticks - Math.round(ticks)) > 1e-7) {
          flags = { stepMismatch: true };
          message = `Use increments of ${this.step}.`;
        }
      }
      internals.setValidity(flags, message, this.input);
      this.input.setAttribute("aria-invalid", String(visiblyInvalid(this)));
    }
  }
  override refresh(): void {
    super.refresh();
    this.#behavior?.setOptions(this.#options());
    this.#render();
  }
  #stepBy(action: "increment" | "decrement", large = false) {
    if (!this.#behavior || this.input.disabled || this.readOnly || this.#options().disabled) return false;
    if (!this.#anyStep) return this.#behavior.api[action]({ large });
    // A native any-step field keeps the fractional offset when moving by one.
    const from = Number.isFinite(this.valueAsNumber) ? this.valueAsNumber : 0;
    return this.#commitStep(
      Math.max(this.min, Math.min(this.max, from + (action === "increment" ? 1 : -1) * (large ? 10 : 1))),
    );
  }
  #commitStep(value: number | null) {
    if (value === this.valueAsNumber) return false;
    this.value = value === null ? "" : String(value);
    for (const type of ["input", "change"]) this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
    return true;
  }
  #options() {
    const valid = [this.min, this.max, this.step].every(Number.isFinite) && this.min <= this.max && this.step > 0;
    return {
      id: this.#id,
      value: Number.isFinite(this.valueAsNumber) ? this.valueAsNumber : null,
      min: valid && this.hasAttribute("min") ? this.min : undefined,
      max: valid && this.hasAttribute("max") ? this.max : undefined,
      step: valid ? this.step : 1,
      locale: this.locale,
      disabled: this.input.disabled || !valid,
      readOnly: this.readOnly,
      onValueChange: (value: number | null) => this.#commitStep(value),
    };
  }
  #render(): void {
    if (!this.#behavior) return;
    this.input.setAttribute("role", "spinbutton");
    this.input.setAttribute("aria-valuemin", String(this.min));
    this.input.setAttribute("aria-valuemax", String(this.max));
    if (Number.isFinite(this.valueAsNumber)) this.input.setAttribute("aria-valuenow", this.value);
    else this.input.removeAttribute("aria-valuenow");
    label(this);
    for (const action of ["increment", "decrement"] as const) {
      const button = this.#control.querySelector<HTMLButtonElement>(`[part=${action}-trigger]`)!;
      button.disabled = this.#options().disabled || this.readOnly;
      button.setAttribute(
        "aria-label",
        this.getAttribute(`${action}-label`) || (action === "increment" ? "Increase value" : "Decrease value"),
      );
      button.setAttribute("aria-controls", this.input.id);
    }
  }
}
