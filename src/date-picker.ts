import DatePickerView from "./date-picker.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, submitValue, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { interactionId } from "./interaction.js";
import type { CalendarDate } from "@internationalized/date";
import { dateTextFormat, localToday, parseCalendarDate } from "./date-value.js";
import type { DateTextFormat } from "./date-value.js";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { textValue, upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { createIcon } from "./icons.js";
import { CalendarViews } from "./calendar.js";
import { isEditing } from "./editing.js";
import { LocaleContext, resolvedLocale, localeWeekStart } from "./locale.js";
import { enableImplicitSubmission } from "./implicit-submission.js";

const firstDate = parseCalendarDate("0001-01-01")!;
const lastDate = parseCalendarDate("9999-12-31")!;

/** Native editor and form owner around the UI SDK's calendar navigation and popup behavior. */
export class HPlusDatePicker extends DatePickerView {
  static observedAttributes = [
    "value",
    "name",
    "min",
    "max",
    "locale",
    "lang",
    "disabled",
    "readonly",
    "required",
    "placeholder",
    "dir",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #id = interactionId("date-picker");
  #control: HTMLElement;
  #input: HTMLInputElement;
  #trigger: HTMLButtonElement;
  #clear: HTMLButtonElement;
  #content: HTMLElement;
  #views: CalendarViews;
  #canonical = "";
  #dirty = false;
  #formDisabled = false;
  #customError = "";
  #labelContext = new LabelContext(this, () => this.#render());
  #composing = false;
  #pendingEdit = false;
  #format: DateTextFormat = dateTextFormat("en-US")!;
  #localeValid = true;
  #localeContext = new LocaleContext(this, (locale) => {
    const format = dateTextFormat(locale);
    this.#localeValid = Boolean(format);
    this.#format = format ?? dateTextFormat("en-US")!;
    if (this.#canonical) this.#input.value = this.#format.format(parseCalendarDate(this.#canonical)!);
    this.hidePicker();
    this.#sync(true);
  });

  constructor() {
    super();
    const shadow = prepareShadow(this);
    this.#control = shadow.querySelector("[part=control]")!;
    this.#input = shadow.querySelector("input")!;
    this.#input.id = `${this.#id}-editor`;
    this.#content = shadow.querySelector("[part=content]")!;
    this.#trigger = shadow.querySelector("[part=trigger]")!;
    this.#clear = shadow.querySelector("[part=clear-button]")!;
    this.#trigger.append(createIcon("calendar"));
    this.#clear.append(createIcon("close"));
    shadow.querySelector("[part=prev-button]")!.append(createIcon("chevron-left"));
    shadow.querySelector("[part=next-button]")!.append(createIcon("chevron-right"));
    this.#trigger.id = `${this.#id}-trigger`;
    this.#content.id = `${this.#id}-dialog`;
    this.#trigger.setAttribute("aria-controls", this.#content.id);
    this.#views = new CalendarViews(
      this.#content,
      false,
      (value) => {
        if (this.#disabled || this.readOnly || this.#config.message) return;
        const before = this.value,
          raw = value[0]?.toString() ?? "";
        this.#canonical = parseCalendarDate(raw)?.toString() ?? "";
        this.#dirty = true;
        this.#pendingEdit = false;
        this.#input.value = this.#canonical ? this.#format.format(parseCalendarDate(this.#canonical)!) : "";
        this.#sync();
        if (before !== this.value) this.#emitCommit();
      },
      (open) => {
        this.#trigger.setAttribute("aria-expanded", String(open));
        if (open) this.#internals.states.add("open");
        else this.#internals.states.delete("open");
      },
    );
    enableImplicitSubmission(this, [this.#input]);
    this.#input.addEventListener("input", (event) => {
      event.stopPropagation();
      if (this.#disabled || this.readOnly) return;
      this.#dirty = true;
      this.#pendingEdit = true;
      this.#canonical = !this.#composing ? (this.#format.parse(this.displayValue)?.toString() ?? "") : "";
      this.#sync(!this.#composing);
      this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    });
    this.#input.addEventListener("change", (event) => {
      event.stopPropagation();
      if (!this.#pendingEdit) return;
      this.#pendingEdit = false;
      this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    });
    this.#input.addEventListener("compositionstart", () => {
      this.#composing = true;
    });
    this.#input.addEventListener("compositionend", () => {
      this.#composing = false;
      this.#canonical = this.#format.parse(this.displayValue)?.toString() ?? "";
      this.#sync(true);
    });
    this.#input.addEventListener("keydown", (event) => {
      if (this.#composing || event.isComposing) return;
      if (event.key === "F4" || (event.altKey && event.key === "ArrowDown")) {
        event.preventDefault();
        this.showPicker();
      } else if (event.key === "Escape" && this.#views.open) {
        event.preventDefault();
        this.hidePicker();
      }
    });
    this.#input.addEventListener("focus", () => {
      if (this.#views.open) this.hidePicker();
    });
    this.#clear.addEventListener("click", () => {
      if (this.#disabled || this.readOnly) return;
      const changed = Boolean(this.value || this.displayValue);
      this.clear();
      this.focus();
      if (changed) this.#emitCommit();
    });
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this) this.focus();
    });
    trackTouched(this, () => this.#sync());
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.#localeContext.connect();
    this.#labelContext.connect();
    upgradeProperties(this, ["value", "displayValue"]);
    const config = this.#config;

    this.#sync();
    if (config.message) this.hidePicker();
    queueMicrotask(() => {
      if (this.isConnected) this.#render();
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#localeContext.disconnect();
    this.#views.close();
    this.#pendingEdit = false;
  }
  attributeChangedCallback(name: string): void {
    if (name === "locale" || name === "lang") this.#localeContext.update();
    if (name === "value" && !this.#dirty) this.#restoreDefault();
    this.#sync(["value", "min", "max", "locale"].includes(name));
  }
  get value(): string {
    return this.#canonical;
  }
  set value(value: string) {
    const text = textValue(value),
      date = text ? parseCalendarDate(text) : null;
    if (text && !date) throw new RangeError("Use a calendar date in YYYY-MM-DD format or an empty string.");
    this.#dirty = true;
    // Reassigning a complete canonical date must not rewrite a native edit in progress.
    if (text !== this.#canonical || (!text && !isEditing(this.#input))) {
      this.#canonical = text;
      this.#input.value = date ? this.#format.format(date) : "";
    }
    this.#sync(true);
  }
  get displayValue(): string {
    return this.#input.value;
  }
  set displayValue(value: string) {
    this.#dirty = true;
    this.#input.value = textValue(value);
    this.#canonical = this.#format.parse(this.displayValue)?.toString() ?? "";
    this.#sync(true);
  }
  get defaultValue(): string {
    return this.getAttribute("value") ?? "";
  }
  set defaultValue(value: string) {
    this.setAttribute("value", String(value));
  }
  get name(): string {
    return this.getAttribute("name") ?? "";
  }
  set name(value: string) {
    this.setAttribute("name", value);
  }
  get min(): string {
    return this.getAttribute("min") ?? "";
  }
  set min(value: string) {
    this.setAttribute("min", value);
  }
  get max(): string {
    return this.getAttribute("max") ?? "";
  }
  set max(value: string) {
    this.setAttribute("max", value);
  }
  get locale(): string {
    return resolvedLocale(this);
  }
  set locale(value: string) {
    this.setAttribute("locale", value);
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
  get placeholder(): string {
    return this.getAttribute("placeholder") ?? this.#format.placeholder;
  }
  set placeholder(value: string) {
    this.setAttribute("placeholder", value);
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
    this.#input.focus(options);
  }
  showPicker(): void {
    if (!this.#disabled && !this.readOnly && !this.#config.message) this.#views.show(this.#focusDate);
  }
  hidePicker(): void {
    this.#views?.close();
  }
  clear(): void {
    this.#canonical = "";
    this.#input.value = "";
    this.#dirty = true;
    this.#pendingEdit = false;
    this.hidePicker();
    this.#sync();
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    if (disabled) this.#pendingEdit = false;
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#composing = false;
    this.#pendingEdit = false;
    this.#restoreDefault();
    this.removeAttribute("data-touched");
    this.hidePicker();
    this.#sync(true);
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    try {
      const parsed: unknown = JSON.parse(state);
      if (Array.isArray(parsed) && parsed.length === 3 && parsed.every((value) => typeof value === "string")) {
        this.#canonical = parseCalendarDate(parsed[0]!)?.toString() ?? "";
        this.#input.value =
          this.#canonical && parsed[2] !== this.locale
            ? this.#format.format(parseCalendarDate(this.#canonical)!)
            : parsed[1]!;
        this.#dirty = true;
        this.#pendingEdit = false;
        this.hidePicker();
        this.#sync(true);
        return;
      }
    } catch {
      /* A plain ISO value is also accepted as restoration state. */
    }
    if (!state || parseCalendarDate(state)) this.value = state;
  }
  get #disabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  get #config(): { min: CalendarDate; max: CalendarDate; message: string } {
    const min = this.min ? parseCalendarDate(this.min) : firstDate,
      max = this.max ? parseCalendarDate(this.max) : lastDate;
    const message = !this.#localeValid
      ? "Use a supported locale tag."
      : !min || !max
        ? "Use YYYY-MM-DD for minimum and maximum dates."
        : min.compare(max) > 0
          ? "The minimum date must not exceed the maximum."
          : "";
    return { min: min ?? firstDate, max: max ?? lastDate, message };
  }
  get #focusDate(): CalendarDate {
    const config = this.#config;
    let date = parseCalendarDate(this.#canonical) ?? localToday();
    if (!config.message) {
      if (date.compare(config.min) < 0) date = config.min;
      if (date.compare(config.max) > 0) date = config.max;
    }
    return date;
  }
  get #props() {
    const config = this.#config,
      date = parseCalendarDate(this.#canonical);
    const selectable = date && !config.message && date.compare(config.min) >= 0 && date.compare(config.max) <= 0;
    return {
      value: selectable ? [date] : [],
      min: config.message ? firstDate : config.min,
      max: config.message ? lastDate : config.max,
      locale: this.#format.locale,
      startOfWeek: localeWeekStart(this.#format.locale),
      disabled: this.#disabled || Boolean(config.message),
      readOnly: this.readOnly,
      required: this.required,
      invalid: visiblyInvalid(this),
    };
  }
  #restoreDefault(): void {
    const date = parseCalendarDate(this.defaultValue);
    this.#canonical = date?.toString() ?? "";
    this.#input.value = date ? this.#format.format(date) : this.defaultValue;
  }
  #emitCommit(): void {
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }
  [submitValue](): string | null {
    return this.#config.message ? null : this.#canonical || null;
  }
  [saveState](): string {
    return JSON.stringify([this.#canonical, this.displayValue, this.locale]);
  }
  [validateField](internals: ElementInternals): void {
    const config = this.#config,
      date = parseCalendarDate(this.#canonical);
    let flags: ValidityStateFlags = {},
      message = this.#customError || config.message;
    if (message) flags = { customError: true };
    else if (this.displayValue.trim() && !date) {
      flags = { badInput: true };
      message = `Enter a complete date (${this.#format.placeholder}) or YYYY-MM-DD.`;
    } else if (date && date.compare(config.min) < 0) {
      flags = { rangeUnderflow: true };
      message = `Choose ${config.min.toString()} or a later date.`;
    } else if (date && date.compare(config.max) > 0) {
      flags = { rangeOverflow: true };
      message = `Choose ${config.max.toString()} or an earlier date.`;
    } else if (this.required && !date) {
      flags = { valueMissing: true };
      message = "Choose a date.";
    }
    internals.setValidity(flags, message, this.#input);
  }
  #sync(resetFocus = false): void {
    const config = this.#config,
      date = parseCalendarDate(this.#canonical);
    formHandle(this).sync();
    this.#input.disabled = this.#disabled;
    this.#input.readOnly = this.readOnly;
    this.#input.placeholder = this.placeholder;
    this.#input.lang = this.#format.locale;
    this.#clear.hidden = !this.displayValue;
    this.#clear.disabled = this.#disabled || this.readOnly;
    if (this.#disabled || this.readOnly || config.message) this.hidePicker();
    this.#views?.update(this.#props);
    if (resetFocus && this.#views?.open) this.#views.close();
    if (date) this.#internals.states.add("selected");
    else this.#internals.states.delete("selected");
    this.#render();
  }
  #render(): void {
    this.#trigger.disabled = this.#disabled;
    this.#trigger.setAttribute("aria-expanded", String(this.#views?.open ?? false));
    this.#control.toggleAttribute("data-disabled", this.#disabled);
    const label = fieldLabel(this, this.labels, "Date");
    this.#input.setAttribute("aria-label", label);
    this.#input.setAttribute(
      "aria-description",
      [referencedText(this, "aria-describedby"), `Format: ${this.#format.placeholder}; ISO YYYY-MM-DD also accepted.`]
        .filter(Boolean)
        .join(" "),
    );
    this.#input.setAttribute("aria-invalid", String(visiblyInvalid(this)));
    this.#input.setAttribute("aria-required", String(this.required));
    this.#input.setAttribute("aria-keyshortcuts", "Alt+ArrowDown F4");
    this.#trigger.setAttribute("aria-label", `Open calendar for ${label}`);
    this.#trigger.setAttribute("aria-haspopup", "dialog");
    this.#clear.setAttribute("aria-label", `Clear ${label}`);
    this.#content.setAttribute("role", "dialog");
    this.#content.setAttribute("aria-modal", "false");
    this.#content.setAttribute("aria-label", `${label} calendar`);
  }
}
