import ToggleElement from "./toggle.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, validateField, resetField } from "./naos-form.js";
import { interactionId } from "./interaction.js";
import { toggle } from "@ui-sdk/core/toggle";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";

export class HPlusToggle extends ToggleElement {
  static observedAttributes = [
    "pressed",
    "disabled",
    "required",
    "value",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #root = prepareShadow(this);
  #button: HTMLButtonElement;
  #behavior?: ReturnType<typeof toggle>;
  #id = interactionId("toggle");
  #pressed = false;
  #dirty = false;
  #formDisabled = false;
  #customError = "";
  #labelContext = new LabelContext(this, () => this.#render());

  constructor() {
    super();
    this.#button = this.#root.querySelector("button")!;
    this.#root.querySelector("slot")!.addEventListener("slotchange", () => this.#render());
    this.#button.addEventListener("click", () => this.#behavior?.api.toggle({ reason: "press" }));
    trackTouched(this, () => this.#sync());
    this.addEventListener("click", (event) => {
      // External label activation and host.click() arrive on the host, not its button.
      if (event.composedPath()[0] !== this || event.defaultPrevented || this.#disabled || !this.#behavior) return;
      this.#button.focus();
      this.#behavior.api.toggle({ reason: "press" });
    });
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["pressed"]);
    this.#labelContext.connect();
    this.#behavior = toggle(this.#options());
    this.#sync();
  }
  #options() {
    return {
      id: this.#id,
      pressed: this.#pressed,
      disabled: this.#disabled,
      onPressedChange: (pressed: boolean) => {
        if (this.#disabled || pressed === this.#pressed) return;
        this.#dirty = true;
        this.#pressed = pressed;
        this.#sync();
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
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
    if (name === "pressed" && !this.#dirty) this.#pressed = this.defaultPressed;
    this.#sync();
  }
  get pressed(): boolean {
    return this.#pressed;
  }
  set pressed(value: boolean) {
    this.#dirty = true;
    this.#pressed = Boolean(value);
    this.#sync();
  }
  get defaultPressed(): boolean {
    return this.hasAttribute("pressed");
  }
  set defaultPressed(value: boolean) {
    this.toggleAttribute("pressed", Boolean(value));
  }
  get value(): string {
    return this.getAttribute("value") ?? "on";
  }
  set value(value: string) {
    this.setAttribute("value", String(value));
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
    this.#button.focus(options);
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    super.formDisabledCallback(disabled);
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#pressed = this.defaultPressed;
    this.removeAttribute("data-touched");
    this.#sync();
  }

  get #disabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  [validateField](internals: ElementInternals): void {
    if (this.#customError) internals.setValidity({ customError: true }, this.#customError, this.#button);
    else if (this.required && !this.#pressed)
      internals.setValidity({ valueMissing: true }, "Select this option to continue.", this.#button);
    else internals.setValidity({});
  }
  #sync(): void {
    formHandle(this).sync();
    if (this.#pressed) this.#internals.states.add("pressed");
    else this.#internals.states.delete("pressed");

    this.#behavior?.setOptions(this.#options());
    this.#render();
  }
  #render(): void {
    this.#button.disabled = this.#disabled;
    this.#button.setAttribute("aria-pressed", String(this.#pressed));
    this.#button.toggleAttribute("data-pressed", this.#pressed);
    const name = fieldLabel(this, this.labels, "");
    if (name) this.#button.setAttribute("aria-label", name);
    else this.#button.removeAttribute("aria-label");
    const description = referencedText(this, "aria-describedby");
    if (description) this.#button.setAttribute("aria-description", description);
    else this.#button.removeAttribute("aria-description");
    this.#button.setAttribute("aria-invalid", String(visiblyInvalid(this)));
  }
}
