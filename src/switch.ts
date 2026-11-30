import SwitchElement from "./switch.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, presentValidity } from "./naos-form.js";
import { trackTouched, visiblyInvalid } from "./touched.js";

export class HPlusSwitch extends SwitchElement {
  static observedAttributes = ["checked", "disabled", "required", "value"];
  #internals = formHandle(this).internals;
  #formDisabled = false;

  constructor() {
    super();
    prepareShadow(this);
    this.#internals.role = "switch";
    this.addEventListener("click", this.#onClick);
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

  override connectedCallback(): void {
    super.connectedCallback();
    this.#sync();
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
  [presentValidity](): void {
    this.#internals.ariaChecked = String(this.checked);
    this.#internals.ariaDisabled = String(this.#isDisabled);
    this.#internals.ariaRequired = String(this.required);
    this.tabIndex = this.#isDisabled ? -1 : 0;
    if (this.checked) this.#internals.states.add("checked");
    else this.#internals.states.delete("checked");

    this.#internals.ariaInvalid = String(visiblyInvalid(this));
  }
  #onClick = (event: MouseEvent): void => {
    if (this.#isDisabled) {
      event.preventDefault();
      return;
    }
    this.checked = !this.checked;
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  };
}
