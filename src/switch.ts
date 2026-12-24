import SwitchElement from "./switch.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, presentValidity, validateField } from "./naos-form.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { validationAnchor } from "./validation-anchor.js";

export class HPlusSwitch extends SwitchElement {
  static observedAttributes = ["checked", "disabled", "required", "value"];
  #formDisabled = false;
  #anchor = validationAnchor(this, prepareShadow(this));

  constructor() {
    super();
    formHandle(this).internals.role = "switch";
    this.addEventListener("click", (event) => {
      if (this.#isDisabled) {
        event.preventDefault();
        return;
      }
      this.checked = !this.checked;
      for (const type of ["input", "change"]) this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
    });
    trackTouched(this, () => this.#sync());
    this.addEventListener("keydown", (event) => {
      if (event.key === " ") event.preventDefault();
    });
    this.addEventListener("keyup", (event) => {
      if (event.key === " " && !this.#isDisabled) {
        event.preventDefault();
        this.click();
      }
    });
  }

  attributeChangedCallback(): void {
    this.#sync();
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
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    super.formDisabledCallback(disabled);
    this.#sync();
  }
  get #isDisabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  #sync(): void {
    formHandle(this).sync();
  }
  [validateField](internals: ElementInternals): HTMLElement {
    const anchor = this.#anchor(this);
    const valueMissing = this.required && !this.checked;
    internals.setValidity({ valueMissing }, "Turn on this option to continue.", anchor);
    return anchor;
  }
  [presentValidity](internals: ElementInternals): void {
    internals.ariaChecked = String(this.checked);
    internals.ariaDisabled = String(this.#isDisabled);
    internals.ariaRequired = String(this.required);
    this.tabIndex = this.#isDisabled ? -1 : 0;
    internals.states[this.checked ? "add" : "delete"]("checked");
    internals.ariaInvalid = String(visiblyInvalid(this));
  }
}
