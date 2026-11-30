import ChoiceGroupElement from "./choice-group.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, submitValue, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { toggleGroup } from "@ui-sdk/core/toggle";
import { radioGroup } from "@ui-sdk/core/radio";
import { SdkParts } from "./sdk-parts.js";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { readOptionChoices } from "./option-choices.js";
import { textValue, upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { direction, interactionId } from "./interaction.js";

type Choice = { value: string; label: string; description: string; disabled: boolean };
type Item = {
  node: HTMLElement;
  input?: HTMLInputElement;
  control?: HTMLElement;
  text: HTMLElement;
  description: HTMLElement;
};

/** Shared option reconciliation and form ownership for two selection patterns. */
abstract class ChoiceGroup extends ChoiceGroupElement {
  static observedAttributes = [
    "value",
    "name",
    "disabled",
    "required",
    "orientation",
    "dir",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  protected current: string[] = [];
  #internals = formHandle(this).internals;
  #root = prepareShadow(this);
  #control: HTMLElement;
  #id = interactionId("choices");
  #itemTemplate: HTMLTemplateElement;
  #items = new Map<string, Item>();
  #tabStop?: string;
  #bindings = new SdkParts();
  #radio?: ReturnType<typeof radioGroup>;
  #toggle?: ReturnType<typeof toggleGroup>;
  #observer = new MutationObserver(() => this.#sync());
  #dirty = false;
  #formDisabled = false;
  #error = "";
  #labelContext = new LabelContext(this, () => this.#render());
  protected constructor(private readonly radioMode: boolean) {
    super();
    this.#itemTemplate = this.#root.querySelector(
      radioMode ? 'template[data-option="radio"]' : 'template[data-option="toggle"]',
    )!;
    this.#control = this.#root.querySelector("[part=root]")!;
    this.#root.addEventListener("input", (event) => {
      event.stopPropagation();
      const input = event.target;
      if (this.radioMode && input instanceof HTMLInputElement && input.checked) this.#radio?.api.setValue(input.value);
    });
    this.#root.addEventListener("change", (event) => event.stopPropagation());
    this.#root.addEventListener("keydown", (event) => {
      if (
        !(event instanceof KeyboardEvent) ||
        !this.radioMode ||
        this.#disabled ||
        event.defaultPrevented ||
        !(event.target instanceof HTMLInputElement)
      )
        return;
      const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      if (!keys.includes(event.key)) return;
      // Explicit wrapping skips disabled options consistently in each browser.
      const choices = this.#choices.filter((choice) => !choice.disabled);
      if (!choices.length) return;
      let forward = event.key === "ArrowDown" || event.key === "ArrowRight";
      if (direction(this) === "rtl" && ["ArrowLeft", "ArrowRight"].includes(event.key)) forward = !forward;
      const index = choices.findIndex((choice) => choice.value === (event.target as HTMLInputElement).value);
      const next = choices[(index + (forward ? 1 : -1) + choices.length) % choices.length]!;
      event.preventDefault();
      this.#radio?.api.setValue(next.value);
      this.#items.get(next.value)?.input?.focus();
    });
    trackTouched(this, () => this.#sync());
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this) this.focus();
    });
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["value"]);
    this.#labelContext.connect();
    if (this.radioMode) this.#radio = radioGroup(this.#radioOptions());
    else this.#toggle = toggleGroup(this.#toggleOptions());
    this.#sync();
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["value", "label", "disabled", "data-description"],
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#observer.disconnect();
    this.#bindings.clear();
    this.#radio?.destroy();
    this.#toggle?.destroy();
    this.#radio = undefined;
    this.#toggle = undefined;
  }
  attributeChangedCallback(name: string): void {
    if (name === "value" && !this.#dirty) this.current = this.defaults;
    this.#sync();
  }
  get #choices(): Choice[] {
    return readOptionChoices(this);
  }
  protected get selected(): string[] {
    const enabled = new Set(this.#choices.filter((choice) => !choice.disabled).map((choice) => choice.value));
    const values = [...new Set(this.current)].filter((value) => enabled.has(value));
    return this.multiple ? values : values.slice(0, 1);
  }
  protected get defaults(): string[] {
    const value = this.getAttribute("value") ?? "";
    if (this.radioMode) return value ? [value] : [];
    try {
      const values: unknown = JSON.parse(value);
      return Array.isArray(values) ? values.filter((value): value is string => typeof value === "string") : [];
    } catch {
      return [];
    }
  }
  protected assign(value: string[]): void {
    this.#dirty = true;
    this.current = [...value];
    this.#sync();
  }
  get multiple(): boolean {
    return !this.radioMode && this.hasAttribute("multiple");
  }
  set multiple(value: boolean) {
    this.toggleAttribute("multiple", !this.radioMode && Boolean(value));
  }
  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "vertical" || (this.radioMode && !this.hasAttribute("orientation"))
      ? "vertical"
      : "horizontal";
  }
  set orientation(value: "horizontal" | "vertical") {
    this.setAttribute("orientation", value);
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
    this.#error = String(message);
    this.#sync();
  }
  override focus(options?: FocusOptions): void {
    const selected = this.selected[0];
    const item =
      (selected && this.#items.get(selected)) ||
      Array.from(this.#items.values()).find((item) => !(item.input ?? (item.node as HTMLButtonElement)).disabled);
    (item?.input ?? item?.node)?.focus(options);
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    super.formDisabledCallback(disabled);
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.current = this.defaults;
    this.removeAttribute("data-touched");
    this.#sync();
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    try {
      const values: unknown = JSON.parse(state);
      if (Array.isArray(values)) this.assign(values.filter((value): value is string => typeof value === "string"));
    } catch {
      /* Ignore an unsupported restoration payload. */
    }
  }
  get #disabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  #commit(value: string[]): void {
    if (this.#disabled || JSON.stringify(value) === JSON.stringify(this.selected)) return;
    this.#dirty = true;
    this.current = value;
    this.#sync();
    for (const type of ["input", "change"]) this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
  }
  [submitValue](): string | FormData | null {
    const value = this.selected;
    if (this.radioMode) return value[0] ?? null;
    const data = new FormData();
    if (this.name) for (const item of value) data.append(this.name, item);
    return data;
  }
  [saveState](): string {
    return JSON.stringify(this.current);
  }
  [validateField](internals: ElementInternals): void {
    const anchor = Array.from(this.#items.values()).find(
      (item) => !(item.input ?? (item.node as HTMLButtonElement)).disabled,
    );
    const missing = this.required && this.selected.length === 0;
    internals.setValidity(
      this.#error ? { customError: true } : missing ? { valueMissing: true } : {},
      this.#error || (missing ? "Choose an option." : ""),
      anchor?.input ?? anchor?.node,
    );
  }
  #sync(): void {
    const value = this.selected;
    formHandle(this).sync();

    this.#radio?.setOptions(this.#radioOptions());
    this.#toggle?.setOptions(this.#toggleOptions());
    this.#render();
    for (const [choice, item] of this.#items) if (item.input) item.input.checked = value.includes(choice);
  }
  #radioOptions() {
    return {
      id: this.#id,
      value: this.selected[0] ?? null,
      disabled: this.#disabled,
      onValueChange: (value: string | null) => this.#commit(value ? [value] : []),
    };
  }
  #toggleOptions() {
    return {
      id: this.#id,
      value: this.selected,
      multiple: this.multiple,
      disabled: this.#disabled,
      orientation: this.orientation,
      onValueChange: (value: string[]) => this.#commit(value),
    };
  }
  #render(): void {
    if (!this.#radio && !this.#toggle) return;
    if (this.#toggle) this.#bindings.apply(this.#control, this.#toggle.part("group"));
    this.#control.setAttribute("role", this.radioMode || !this.multiple ? "radiogroup" : "group");
    this.#control.dataset.orientation = this.orientation;
    this.#control.removeAttribute("aria-labelledby");
    this.#control.setAttribute("aria-label", fieldLabel(this, this.labels, this.radioMode ? "Options" : "Toggles"));
    this.#control.setAttribute("aria-description", referencedText(this, "aria-describedby"));
    this.#control.setAttribute("aria-invalid", String(visiblyInvalid(this)));
    const keep: Element[] = [this.#control];
    const values = new Set<string>();
    const enabled = this.#choices.filter((choice) => !choice.disabled);
    if (!enabled.some((choice) => choice.value === this.#tabStop))
      this.#tabStop = enabled.find((choice) => this.selected.includes(choice.value))?.value ?? enabled[0]?.value;
    for (const choice of this.#choices) {
      values.add(choice.value);
      let item = this.#items.get(choice.value);
      if (!item) {
        const node = this.#itemTemplate.content.firstElementChild!.cloneNode(true) as HTMLElement;
        item = {
          node,
          text: node.querySelector("[part=label]")!,
          description: node.querySelector("[part=description]")!,
        };
        if (this.radioMode) {
          item.input = node.querySelector("input")!;
          item.control = node.querySelector("[part=control]")!;
        } else {
          node.addEventListener("focus", () => {
            if (this.#tabStop === choice.value) return;
            this.#tabStop = choice.value;
            this.#render();
          });
          node.addEventListener("click", () => this.#toggle?.api.toggle(choice.value));
          node.addEventListener("keydown", (event) => {
            if (!(event instanceof KeyboardEvent)) return;
            const keys =
              this.orientation === "vertical"
                ? ["ArrowUp", "ArrowDown"]
                : direction(this) === "rtl"
                  ? ["ArrowRight", "ArrowLeft"]
                  : ["ArrowLeft", "ArrowRight"];
            const step = keys.indexOf(event.key);
            if (step < 0 && event.key !== "Home" && event.key !== "End") return;
            event.preventDefault();
            const enabled = this.#choices.filter((option) => !option.disabled);
            const index = enabled.findIndex((option) => option.value === choice.value);
            const next =
              enabled[
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? enabled.length - 1
                    : (index + (step ? 1 : -1) + enabled.length) % enabled.length
              ];
            if (next) this.#items.get(next.value)?.node.focus();
          });
        }
        this.#items.set(choice.value, item);
      }
      // Move only when necessary: machine focus updates must keep native nodes in place.
      if (item.node.parentNode !== this.#control) this.#control.append(item.node);
      if (item.text.textContent !== choice.label) item.text.textContent = choice.label;
      if (item.description.textContent !== choice.description) item.description.textContent = choice.description;
      item.description.id = `${this.#id}-description-${encodeURIComponent(choice.value)}`;

      if (this.#radio && item.input && item.control) {
        const input = item.input;
        input.name = this.#id;
        input.value = choice.value;
        input.checked = this.selected.includes(choice.value);
        input.disabled = this.#disabled || choice.disabled;
        input.setAttribute("aria-label", choice.label);
        item.control.dataset.state = input.checked ? "checked" : "unchecked";
        item.node.toggleAttribute("data-disabled", input.disabled);
        if (choice.description) item.input!.setAttribute("aria-describedby", item.description.id);
        else item.input!.removeAttribute("aria-describedby");
        keep.push(item.input!, item.control!, item.text);
      } else if (this.#toggle) {
        item.node.setAttribute("role", this.multiple ? "button" : "radio");
        item.node.removeAttribute(this.multiple ? "aria-checked" : "aria-pressed");
        item.node.setAttribute(
          this.multiple ? "aria-pressed" : "aria-checked",
          String(this.selected.includes(choice.value)),
        );
        (item.node as HTMLButtonElement).disabled = this.#disabled || choice.disabled;
        item.node.tabIndex = !this.#disabled && this.#tabStop === choice.value ? 0 : -1;
        item.node.dataset.state = this.selected.includes(choice.value) ? "on" : "off";
        if (choice.description) item.node.setAttribute("aria-describedby", item.description.id);
        else item.node.removeAttribute("aria-describedby");
      }
      item.node.part.toggle("selected-option", this.selected.includes(choice.value));
      keep.push(item.node);
    }
    for (const [value, item] of this.#items)
      if (!values.has(value)) {
        item.node.remove();
        this.#items.delete(value);
      }
    const nodes = this.#choices.map((choice) => this.#items.get(choice.value)!.node);
    nodes.forEach((node, index) => {
      if (this.#control.children[index] !== node)
        this.#control.insertBefore(node, this.#control.children[index] ?? null);
    });
    this.#bindings.retain(keep);
  }
}

export class HPlusRadioGroup extends ChoiceGroup {
  constructor() {
    super(true);
  }
  get value(): string {
    return this.selected[0] ?? "";
  }
  set value(value: string) {
    const text = textValue(value);
    this.assign(text ? [text] : []);
  }
  get defaultValue(): string {
    return this.getAttribute("value") ?? "";
  }
  set defaultValue(value: string) {
    this.setAttribute("value", value);
  }
}
export class HPlusToggleGroup extends ChoiceGroup {
  static override observedAttributes = [...ChoiceGroup.observedAttributes, "multiple"];
  constructor() {
    super(false);
  }
  get value(): string[] {
    return this.selected;
  }
  set value(value: string[]) {
    this.assign(Array.isArray(value) ? value.map(String) : []);
  }
  get defaultValue(): string[] {
    return this.defaults;
  }
  set defaultValue(value: string[]) {
    this.setAttribute("value", JSON.stringify(value));
  }
}
