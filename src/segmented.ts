import SegmentedElement from "./segmented.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, submitValue, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { LabelContext, fieldLabel } from "./field-label.js";
import { readOptionChoices, enabledChoice } from "./option-choices.js";
import { textValue, upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";

/** A compact single choice, retaining native radio navigation inside the control. */
export class HPlusSegmented extends SegmentedElement {
  static observedAttributes = ["value", "name", "disabled", "required", "aria-label", "aria-labelledby"];
  #internals = formHandle(this).internals;
  #control: HTMLElement;
  #itemTemplate: HTMLTemplateElement;
  #value = "";
  #dirty = false;
  #formDisabled = false;
  #customError = "";
  #observer = new MutationObserver(() => this.#render());
  #labelContext = new LabelContext(this, () => this.#sync());
  constructor() {
    super();
    const root = prepareShadow(this);
    this.#control = root.querySelector("[part=control]")!;
    this.#itemTemplate = root.querySelector("template")!;
    this.#internals.role = "radiogroup";
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this) this.focus();
    });
    root.addEventListener("change", (event) => {
      event.stopPropagation();
      const input = event.target;
      if (!(input instanceof HTMLInputElement)) return;
      this.#value = input.value;
      this.#dirty = true;
      this.#sync();
      this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    });
    // Native input events already bubble across the shadow boundary once.
    root.addEventListener("input", (event) => {
      const input = event.target;
      if (input instanceof HTMLInputElement) {
        this.#value = input.value;
        this.#dirty = true;
        this.#sync();
      }
    });
    trackTouched(this, () => this.#sync());
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["value"]);
    this.#labelContext.connect();
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["value", "disabled", "label"],
    });
    this.#render();
    queueMicrotask(() => this.#sync());
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#observer.disconnect();
  }
  attributeChangedCallback(name: string): void {
    if (name === "value" && !this.#dirty) this.#value = this.defaultValue;
    this.#sync();
  }
  get value(): string {
    return enabledChoice(this.#options, this.#value)?.value ?? "";
  }
  set value(value: string) {
    this.#dirty = true;
    this.#value = textValue(value);
    this.#sync();
  }
  get defaultValue(): string {
    return this.getAttribute("value") ?? "";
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
    (
      this.#control.querySelector<HTMLInputElement>("input:checked:not(:disabled)") ??
      this.#control.querySelector<HTMLInputElement>("input:not(:disabled)")
    )?.focus(options);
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
  [restoreField](state: string): void {
    this.value = state;
  }
  get #options(): ReturnType<typeof readOptionChoices> {
    return readOptionChoices(this);
  }
  #render(): void {
    const focusedValue =
      this.shadowRoot?.activeElement instanceof HTMLInputElement ? this.shadowRoot.activeElement.value : null;
    this.#control.replaceChildren(
      ...this.#options.map((option) => {
        const label = this.#itemTemplate.content.firstElementChild!.cloneNode(true) as HTMLLabelElement;
        label.querySelector("input")!.value = option.value;
        label.querySelector("span")!.textContent = option.label;
        return label;
      }),
    );
    this.#sync();
    if (focusedValue !== null)
      Array.from(this.#control.querySelectorAll("input"))
        .find((input) => input.value === focusedValue && !input.disabled)
        ?.focus();
  }
  [submitValue](): string | null {
    return this.value || null;
  }
  [saveState](): string {
    return this.#value;
  }
  [validateField](internals: ElementInternals): void {
    const anchor = this.#control.querySelector<HTMLInputElement>("input:not(:disabled)");
    const message = this.#customError || (this.required && !this.value ? "Choose an option." : "");
    internals.setValidity(
      message ? (this.#customError ? { customError: true } : { valueMissing: true }) : {},
      message,
      anchor ?? undefined,
    );
  }
  #sync(): void {
    const options = this.#options,
      enabledValue = enabledChoice(options, this.#value)?.value ?? null;
    for (const input of this.#control.querySelectorAll("input")) {
      input.checked = input.value === enabledValue;
      input.nextElementSibling!.part.toggle("selected-option", input.checked);
      input.disabled =
        this.disabled || this.#formDisabled || Boolean(options.find((item) => item.value === input.value)?.disabled);
      input.setAttribute("aria-required", String(this.required));
    }
    this.#internals.ariaLabel = fieldLabel(this, this.labels, "Choose an option");
    this.#internals.ariaRequired = String(this.required);
    formHandle(this).sync();

    this.#internals.ariaInvalid = String(visiblyInvalid(this));
  }
}
