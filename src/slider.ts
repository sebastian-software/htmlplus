import SliderElement from "./slider.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, submitValue, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { SdkParts } from "./sdk-parts.js";
import { slider } from "@ui-sdk/core/slider";
import { interactionId } from "./interaction.js";
import { numericBounds, snap } from "./numeric-value.js";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { DirectionContext } from "./locale.js";
import { upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";

export type RangeSliderValue = readonly [number, number];

/** One UI SDK slider shared only by its one-thumb and two-thumb variants. */
class SliderControl extends SliderElement {
  static observedAttributes = [
    "value",
    "min",
    "max",
    "step",
    "disabled",
    "readonly",
    "required",
    "name",
    "lower-name",
    "upper-name",
    "lower-label",
    "upper-label",
    "orientation",
    "dir",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #root = prepareShadow(this);
  #container: HTMLElement;
  #control: HTMLElement;
  #track: HTMLElement;
  #range: HTMLElement;
  #output: HTMLElement;
  #thumbs: HTMLElement[];
  #id = interactionId("slider");
  #behavior?: ReturnType<typeof slider>;
  #bindings = new SdkParts();
  #values: number[] = [0];
  #dirty = false;
  #rangeMode: boolean;
  #formDisabled = false;
  #customError = "";
  #pendingChange = false;
  #labelContext = new LabelContext(this, () => this.#render());
  #directionContext = new DirectionContext(this, () => this.#sync());

  protected constructor(rangeMode: boolean) {
    super();
    this.#rangeMode = rangeMode;
    this.#values = rangeMode ? [0, 100] : [0];
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this && !event.defaultPrevented) this.focus();
    });
    trackTouched(this, () => this.#sync());
    this.#container = this.#root.querySelector("[part=root]")!;
    this.#control = this.#root.querySelector("[part=control]")!;
    this.#track = this.#root.querySelector("[part=track]")!;
    this.#range = this.#root.querySelector("[part=range]")!;
    this.#output = this.#root.querySelector("[part=value-text]")!;
    const thumbTemplate = this.#root.querySelector("template")!;
    this.#thumbs = Array.from({ length: rangeMode ? 2 : 1 }, (_, index) => {
      const thumb = thumbTemplate.content.firstElementChild!.cloneNode(true) as HTMLElement;
      if (rangeMode) thumb.part.add(index ? "upper-thumb" : "lower-thumb");
      thumb.addEventListener("pointerdown", () => {
        if (!this.#disabled) thumb.focus();
      });
      thumb.addEventListener("keydown", (event) => {
        if (this.#disabled || this.readOnly || !this.#behavior) return;
        const { min, max, step } = numericBounds(this);
        const low = this.#values[index - 1] ?? min,
          high = this.#values[index + 1] ?? max;
        const current = this.#values[index]!;
        const rtl = getComputedStyle(this).direction === "rtl";
        const increments: Record<string, number> = {
          ArrowRight: rtl ? -1 : 1,
          ArrowLeft: rtl ? 1 : -1,
          ArrowUp: 1,
          ArrowDown: -1,
          PageUp: 10,
          PageDown: -10,
        };
        const delta = increments[event.key];
        if (delta === undefined && event.key !== "Home" && event.key !== "End") return;
        event.preventDefault();
        const value =
          event.key === "Home"
            ? low
            : event.key === "End"
              ? high
              : current + delta! * step * (event.shiftKey && event.key.startsWith("Arrow") ? 10 : 1);
        const values = [...this.#values];
        values[index] = Math.max(low, Math.min(high, value));
        this.#behavior.api.setValue(values);
      });
      const commit = () => {
        if (!this.#pendingChange) return;
        this.#pendingChange = false;
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      };
      thumb.addEventListener("keyup", commit);
      thumb.addEventListener("blur", commit);
      this.#control.append(thumb);
      return thumb;
    });
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["value"]);
    this.#labelContext.connect();
    this.#directionContext.connect();
    if (!this.#dirty) this.#values = this.defaults;
    this.#normalize();
    this.#behavior = slider(this.#props());
    this.#sync();
    queueMicrotask(() => {
      if (this.isConnected) this.#sync();
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#directionContext.disconnect();
    this.#pendingChange = false;
    this.#bindings.clear();
    this.#behavior?.destroy();
    this.#behavior = undefined;
  }
  attributeChangedCallback(): void {
    if (!this.#dirty) this.#values = this.defaults;
    this.#normalize();
    this.#sync();
  }
  protected get values(): number[] {
    return [...this.#values];
  }
  protected set values(values: number[]) {
    this.#dirty = true;
    this.#values = [...values];
    this.#normalize();
    this.#sync();
  }
  protected get defaults(): number[] {
    const bounds = numericBounds(this);
    let parsed: unknown;
    try {
      parsed = this.#rangeMode
        ? JSON.parse(this.getAttribute("value") ?? "null")
        : this.hasAttribute("value")
          ? Number(this.getAttribute("value"))
          : bounds.min;
    } catch {
      parsed = null;
    }
    const values = this.#rangeMode
      ? Array.isArray(parsed) &&
        parsed.length === 2 &&
        parsed.every((item) => typeof item === "number" && Number.isFinite(item)) &&
        parsed[0] <= parsed[1]
        ? (parsed as number[])
        : [bounds.min, bounds.max]
      : [typeof parsed === "number" && Number.isFinite(parsed) ? parsed : bounds.min];
    return values.map((value) => snap(value, bounds));
  }
  get min(): number {
    return numericBounds(this).min;
  }
  set min(value: number) {
    this.setAttribute("min", String(value));
  }
  get max(): number {
    return numericBounds(this).max;
  }
  set max(value: number) {
    this.setAttribute("max", String(value));
  }
  get step(): number {
    return numericBounds(this).step;
  }
  set step(value: number) {
    this.setAttribute("step", String(value));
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
  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
  }
  set orientation(value: "horizontal" | "vertical") {
    this.setAttribute("orientation", value);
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
    if (!this.#disabled) this.#thumbs[0]!.focus(options);
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    super.formDisabledCallback(disabled);
    if (disabled) this.#pendingChange = false;
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#pendingChange = false;
    this.#values = this.defaults;
    this.removeAttribute("data-touched");
    this.#sync();
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    try {
      const values: unknown = JSON.parse(state);
      if (
        Array.isArray(values) &&
        values.length === this.#thumbs.length &&
        values.every((value) => typeof value === "number" && Number.isFinite(value)) &&
        (values.length === 1 || values[0] <= values[1])
      )
        this.values = values;
    } catch {
      /* Ignore malformed restoration state. */
    }
  }
  get #disabled(): boolean {
    return this.disabled || this.#formDisabled || Boolean(numericBounds(this).error);
  }
  #normalize(): void {
    const bounds = numericBounds(this);
    this.#values = this.#values.map((value) => snap(value, bounds));
  }
  #props() {
    const { min, max, step } = numericBounds(this);
    return {
      min,
      max,
      step,
      value: this.#values,
      id: this.#id,
      largeStep: step * 10,
      orientation: this.orientation,
      disabled: this.#disabled,
      readOnly: this.readOnly,

      onValueChange: (value: number | number[]) => {
        const next = (Array.isArray(value) ? value : [value]).map((item) => snap(item, numericBounds(this)));
        if (this.#disabled || this.readOnly || next.every((item, index) => item === this.#values[index])) return;
        this.#dirty = true;
        this.#values = next;
        this.#pendingChange = true;
        this.#sync();
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      },
      onValueCommit: () => {
        if (!this.#pendingChange) return;
        this.#pendingChange = false;
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      },

      minStepsBetweenThumbs: 0,
    };
  }
  [submitValue](): string | FormData | null {
    if (!this.#rangeMode) return numericBounds(this).error ? null : String(this.#values[0]);
    if (!this.name) return null;
    const data = new FormData();
    if (!numericBounds(this).error) {
      data.append(this.getAttribute("lower-name") ?? `${this.name}.min`, String(this.#values[0]));
      data.append(this.getAttribute("upper-name") ?? `${this.name}.max`, String(this.#values[1]));
    }
    return data;
  }
  [saveState](): string {
    return JSON.stringify(this.#values);
  }
  [validateField](internals: ElementInternals): void {
    const error = this.#customError || numericBounds(this).error;
    internals.setValidity(error ? { customError: true } : {}, error, this.#thumbs[0]);
  }
  #sync(): void {
    formHandle(this).sync();
    this.#behavior?.setOptions(this.#props());
    this.#render();
  }
  #render(): void {
    const api = this.#behavior;
    if (!api) return;
    this.#bindings.apply(this.#container, api.part("root"));
    this.#container.dir = getComputedStyle(this).direction;
    this.#bindings.apply(this.#control, api.part("control"));
    this.#container.toggleAttribute("data-readonly", this.readOnly);
    this.#bindings.apply(this.#track, api.part("track"));
    this.#bindings.apply(this.#range, api.part("indicator"));
    this.#output.textContent = this.#values.join(" – ");
    const label = fieldLabel(this, this.labels, this.#rangeMode ? "Range" : "Value");
    this.#thumbs.forEach((thumb, index) => {
      this.#bindings.apply(thumb, api.part("thumb", { id: String(index), index }));
      thumb.setAttribute("aria-valuenow", String(this.#values[index]));
      thumb.setAttribute("aria-valuemin", String(this.#values[index - 1] ?? numericBounds(this).min));
      thumb.setAttribute("aria-valuemax", String(this.#values[index + 1] ?? numericBounds(this).max));
      thumb.setAttribute("aria-orientation", this.orientation);
      thumb.tabIndex = this.disabled || this.#formDisabled ? -1 : 0;
      thumb.removeAttribute("aria-labelledby");
      thumb.setAttribute(
        "aria-label",
        this.#rangeMode
          ? `${label}: ${this.getAttribute(index ? "upper-label" : "lower-label") || (index ? "Maximum" : "Minimum")}`
          : label,
      );
      thumb.setAttribute("aria-invalid", String(visiblyInvalid(this)));
      thumb.setAttribute("aria-readonly", String(this.readOnly));
      const description = referencedText(this, "aria-describedby");
      if (description) thumb.setAttribute("aria-description", description);
      else thumb.removeAttribute("aria-description");
    });
  }
}

export class HPlusSlider extends SliderControl {
  constructor() {
    super(false);
  }
  get value(): number {
    return this.values[0]!;
  }
  set value(value: number) {
    if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError("hplus-slider.value must be finite.");
    this.values = [value];
  }
  get defaultValue(): number {
    return this.defaults[0]!;
  }
  set defaultValue(value: number) {
    if (!Number.isFinite(value)) throw new TypeError("Default value must be finite.");
    this.setAttribute("value", String(value));
  }
}
export class HPlusRangeSlider extends SliderControl {
  constructor() {
    super(true);
  }
  get value(): RangeSliderValue {
    return this.values as [number, number];
  }
  set value(value: RangeSliderValue) {
    if (
      !Array.isArray(value) ||
      value.length !== 2 ||
      !value.every((item) => typeof item === "number" && Number.isFinite(item))
    )
      throw new TypeError("hplus-range-slider.value must be two finite numbers.");
    if (value[0] > value[1]) throw new RangeError("The lower boundary must not exceed the upper boundary.");
    this.values = [...value];
  }
  get defaultValue(): RangeSliderValue {
    return this.defaults as [number, number];
  }
  set defaultValue(value: RangeSliderValue) {
    if (
      !Array.isArray(value) ||
      value.length !== 2 ||
      !value.every((item) => typeof item === "number" && Number.isFinite(item))
    )
      throw new TypeError("Default value must be two finite numbers.");
    if (value[0] > value[1]) throw new RangeError("The lower boundary must not exceed the upper boundary.");
    this.setAttribute("value", JSON.stringify(value));
  }
}
