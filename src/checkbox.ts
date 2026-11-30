import CheckboxElement from "./checkbox.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, validateField, resetField, restoreField } from "./naos-form.js";
import { checkbox } from "@ui-sdk/core/checkbox";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { interactionId } from "./interaction.js";

/** Native checked and indeterminate remain independent, including submission. */
export class HPlusCheckbox extends CheckboxElement {
  static observedAttributes = [
    "checked",
    "indeterminate",
    "disabled",
    "readonly",
    "required",
    "value",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #root = prepareShadow(this);
  #id = interactionId("checkbox");
  #input: HTMLInputElement;

  #behavior?: ReturnType<typeof checkbox>;
  #checked = false;
  #indeterminate = false;
  #dirty = false;
  #formDisabled = false;
  #error = "";
  #labelContext = new LabelContext(this, () => this.#render());
  constructor() {
    super();
    this.#input = this.#root.querySelector("input")!;
    this.#input.addEventListener("click", (event) => {
      if (this.readOnly || this.#disabled) {
        event.preventDefault();
        return;
      }
      this.#behavior?.api.setChecked(this.#input.checked, { reason: "press" });
    });
    this.#root.querySelector("slot")!.addEventListener("slotchange", () => this.#render());
    trackTouched(this, () => this.#sync());
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this && !event.defaultPrevented && !this.#disabled && !this.readOnly) {
        this.#input.focus();
        this.#input.click();
      }
    });
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["checked", "indeterminate"]);
    this.#labelContext.connect();
    this.#behavior = checkbox(this.#options());
    this.#sync();
  }
  #options() {
    return {
      id: this.#id,
      checked: this.#state,
      disabled: this.#disabled,
      readOnly: this.readOnly,
      onCheckedChange: (checked: boolean | "indeterminate") => {
        if (this.#disabled || this.readOnly) return;
        this.#dirty = true;
        this.#indeterminate = checked === "indeterminate";
        this.#checked = checked === true;
        this.#sync();
        for (const type of ["input", "change"]) this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
      },
    };
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#behavior?.destroy();
    this.#behavior = undefined;
  }
  attributeChangedCallback(name: string): void {
    if (!this.#dirty) {
      if (name === "checked") this.#checked = this.defaultChecked;
      if (name === "indeterminate") this.#indeterminate = this.defaultIndeterminate;
    }
    this.#sync();
  }
  get checked(): boolean {
    return this.#checked;
  }
  set checked(value: boolean) {
    this.#dirty = true;
    this.#checked = Boolean(value);
    this.#sync();
  }
  get indeterminate(): boolean {
    return this.#indeterminate;
  }
  set indeterminate(value: boolean) {
    this.#dirty = true;
    this.#indeterminate = Boolean(value);
    this.#sync();
  }
  get defaultChecked(): boolean {
    return this.hasAttribute("checked");
  }
  set defaultChecked(value: boolean) {
    this.toggleAttribute("checked", Boolean(value));
  }
  get defaultIndeterminate(): boolean {
    return this.hasAttribute("indeterminate");
  }
  set defaultIndeterminate(value: boolean) {
    this.toggleAttribute("indeterminate", Boolean(value));
  }
  get value(): string {
    return this.getAttribute("value") ?? "on";
  }
  set value(value: string) {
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
    this.#error = String(message);
    this.#sync();
  }
  override focus(options?: FocusOptions): void {
    this.#input.focus(options);
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    super.formDisabledCallback(disabled);
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#checked = this.defaultChecked;
    this.#indeterminate = this.defaultIndeterminate;
    this.removeAttribute("data-touched");
    this.#sync();
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    try {
      const value = JSON.parse(state);
      this.#checked = value.checked === true;
      this.#indeterminate = value.indeterminate === true;
      this.#dirty = true;
      this.#sync();
    } catch {
      /* Ignore an unsupported restoration payload. */
    }
  }
  get #disabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  get #state(): boolean | "indeterminate" {
    return this.#indeterminate ? "indeterminate" : this.#checked;
  }
  [validateField](internals: ElementInternals): void {
    internals.setValidity(
      this.#error ? { customError: true } : this.required && !this.#checked ? { valueMissing: true } : {},
      this.#error || (this.required && !this.#checked ? "Select this option to continue." : ""),
      this.#input,
    );
  }
  #sync(): void {
    formHandle(this).sync();

    for (const [state, active] of [
      ["checked", this.#checked],
      ["indeterminate", this.#indeterminate],
    ] as const)
      active ? this.#internals.states.add(state) : this.#internals.states.delete(state);
    this.#behavior?.setOptions(this.#options());
    this.#render();
  }
  #render(): void {
    this.#input.disabled = this.#disabled;
    this.#input.setAttribute("aria-readonly", String(this.readOnly));
    this.#input.setAttribute("aria-invalid", String(visiblyInvalid(this)));
    this.#root.querySelector("label")!.toggleAttribute("data-disabled", this.#disabled);
    this.#root.querySelector<HTMLElement>("[part=control]")!.dataset.state = this.#indeterminate
      ? "indeterminate"
      : this.#checked
        ? "checked"
        : "unchecked";
    this.#input.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:inherit;z-index:1";
    this.#input.checked = this.#checked;
    this.#input.indeterminate = this.#indeterminate;
    this.#input.removeAttribute("aria-labelledby");
    this.#input.setAttribute("aria-label", fieldLabel(this, this.labels, this.textContent?.trim() || "Checkbox"));
    this.#input.setAttribute("aria-description", referencedText(this, "aria-describedby"));
    this.#input.setAttribute("aria-checked", this.#indeterminate ? "mixed" : String(this.#checked));
    this.#input.setAttribute("aria-required", String(this.required));
    const indicator = this.#root.querySelector<SVGElement>("svg")!;
    indicator.style.visibility = this.#indeterminate || this.#checked ? "visible" : "hidden";
    indicator.querySelector("path")!.setAttribute("d", this.#indeterminate ? "M3 8h10" : "m3 8 3 3 7-7");
  }
}
