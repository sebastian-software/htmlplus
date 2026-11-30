import DateRangePickerView from "./date-range-picker.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, submitValue, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { interactionId } from "./interaction.js";
import type { CalendarDate } from "@internationalized/date";
import { CalendarViews } from "./calendar.js";
import { dateTextFormat, localToday, parseCalendarDate } from "./date-value.js";
import type { DateTextFormat } from "./date-value.js";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { createIcon } from "./icons.js";
import { isEditing } from "./editing.js";
import { LocaleContext, resolvedLocale, localeWeekStart } from "./locale.js";
import { enableImplicitSubmission } from "./implicit-submission.js";

export type DateRangeValue = [string | null, string | null];
const firstDate = parseCalendarDate("0001-01-01")!;
const lastDate = parseCalendarDate("9999-12-31")!;
const sides = ["start", "end"] as const;
function dateRange(value: unknown): DateRangeValue {
  if (
    !Array.isArray(value) ||
    value.length !== 2 ||
    !value.every((item) => item === null || (typeof item === "string" && Boolean(parseCalendarDate(item))))
  ) {
    throw new RangeError("Use two YYYY-MM-DD calendar dates, with null for an empty boundary.");
  }
  return [value[0], value[1]];
}

/** Two native editors and two named form values around the UI SDK's range calendar. */
export class HPlusDateRangePicker extends DateRangePickerView {
  static observedAttributes = [
    "value",
    "name",
    "start-name",
    "end-name",
    "start-label",
    "end-label",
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
  #id = interactionId("date-range-picker");
  #control: HTMLElement;
  #inputs: [HTMLInputElement, HTMLInputElement];
  #labels: HTMLElement[] = [];
  #trigger: HTMLButtonElement;
  #clear: HTMLButtonElement;
  #content: HTMLElement;
  #views: CalendarViews;
  #canonical: DateRangeValue = [null, null];
  #dirty = false;
  #formDisabled = false;
  #customError = "";
  #labelContext = new LabelContext(this, () => this.#render());
  #composing = [false, false];
  #pendingEdit = [false, false];
  #format: DateTextFormat = dateTextFormat("en-US")!;
  #localeValid = true;
  #localeContext = new LocaleContext(this, (locale) => {
    const format = dateTextFormat(locale);
    this.#localeValid = Boolean(format);
    this.#format = format ?? dateTextFormat("en-US")!;
    this.#canonical.forEach((date, index) => {
      if (date) this.#inputs[index]!.value = this.#format.format(parseCalendarDate(date)!);
    });
    this.hidePicker();
    this.#sync(true);
  });

  constructor() {
    super();
    const shadow = prepareShadow(this);
    this.#control = shadow.querySelector("[part=control]")!;
    this.#inputs = [shadow.querySelector("[part~=start-input]")!, shadow.querySelector("[part~=end-input]")!];
    enableImplicitSubmission(this, this.#inputs);
    this.#inputs.forEach((input, index) => {
      input.id = `${this.#id}-${sides[index]}`;
      const label = shadow.querySelector<HTMLLabelElement>(`[part=${sides[index]}-label]`)!;
      label.htmlFor = input.id;
      this.#labels.push(label);
      input.addEventListener("input", (event) => {
        event.stopPropagation();
        if (this.#disabled || this.readOnly) return;
        this.#dirty = true;
        this.#pendingEdit[index] = true;
        this.#canonical[index] = !this.#composing[index] ? (this.#format.parse(input.value)?.toString() ?? null) : null;
        this.#sync(!this.#composing[index]);
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      });
      input.addEventListener("change", (event) => {
        event.stopPropagation();
        if (!this.#pendingEdit[index]) return;
        this.#pendingEdit[index] = false;
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      });
      input.addEventListener("compositionstart", () => {
        this.#composing[index] = true;
      });
      input.addEventListener("compositionend", () => {
        this.#composing[index] = false;
        this.#canonical[index] = this.#format.parse(input.value)?.toString() ?? null;
        this.#sync(true);
      });
      input.addEventListener("keydown", (event) => {
        if (this.#composing[index] || event.isComposing) return;
        if (event.key === "F4" || (event.altKey && event.key === "ArrowDown")) {
          event.preventDefault();
          this.showPicker();
        } else if (event.key === "Escape" && this.#views.open) {
          event.preventDefault();
          this.hidePicker();
        }
      });
      input.addEventListener("focus", () => {
        if (this.#views.open) this.hidePicker();
      });
    });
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
      true,
      (value) => {
        if (this.#disabled || this.readOnly || this.#config.message) return;
        const before = JSON.stringify(this.displayValue);
        this.#canonical = [
          parseCalendarDate(value[0]?.toString() ?? "")?.toString() ?? null,
          parseCalendarDate(value[1]?.toString() ?? "")?.toString() ?? null,
        ];
        this.#dirty = true;
        this.#pendingEdit = [false, false];
        this.#write();
        this.#sync();
        if (before !== JSON.stringify(this.displayValue)) this.#emitCommit();
      },
      (open) => {
        this.#trigger.setAttribute("aria-expanded", String(open));
        if (open) this.#internals.states.add("open");
        else this.#internals.states.delete("open");
      },
    );
    this.#clear.addEventListener("click", () => {
      if (this.#disabled || this.readOnly) return;
      const changed = this.displayValue.some(Boolean);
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

    this.#sync();
    queueMicrotask(() => {
      if (this.isConnected) this.#render();
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#localeContext.disconnect();
    this.#views.close();
    this.#pendingEdit = [false, false];
  }
  attributeChangedCallback(name: string): void {
    if (name === "locale" || name === "lang") this.#localeContext.update();
    if (name === "value" && !this.#dirty) this.#restoreDefault();
    this.#sync(["value", "min", "max", "locale"].includes(name));
  }
  get value(): DateRangeValue {
    return [...this.#canonical];
  }
  set value(value: DateRangeValue) {
    const next = dateRange(value);
    this.#dirty = true;
    next.forEach((date, index) => {
      if (date !== this.#canonical[index] || (date === null && !isEditing(this.#inputs[index]!)))
        this.#inputs[index]!.value = date ? this.#format.format(parseCalendarDate(date)!) : "";
    });
    this.#canonical = next;
    this.#sync(true);
  }
  get displayValue(): [string, string] {
    return [this.#inputs[0].value, this.#inputs[1].value];
  }
  set displayValue(value: [string, string]) {
    if (!Array.isArray(value) || value.length !== 2 || !value.every((item) => typeof item === "string"))
      throw new TypeError("Use two date input strings.");
    this.#dirty = true;
    this.#inputs.forEach((input, index) => {
      input.value = value[index]!;
      this.#canonical[index] = this.#format.parse(input.value)?.toString() ?? null;
    });
    this.#sync(true);
  }
  get defaultValue(): DateRangeValue {
    try {
      return dateRange(JSON.parse(this.getAttribute("value") ?? "[null,null]"));
    } catch {
      return [null, null];
    }
  }
  set defaultValue(value: DateRangeValue) {
    this.setAttribute("value", JSON.stringify(dateRange(value)));
  }
  get name(): string {
    return this.getAttribute("name") ?? "";
  }
  set name(value: string) {
    this.setAttribute("name", value);
  }
  get startName(): string {
    return this.getAttribute("start-name") || `${this.name}.start`;
  }
  set startName(value: string) {
    this.setAttribute("start-name", value);
  }
  get endName(): string {
    return this.getAttribute("end-name") || `${this.name}.end`;
  }
  set endName(value: string) {
    this.setAttribute("end-name", value);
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
    this.#inputs[0].focus(options);
  }
  showPicker(): void {
    if (!this.#disabled && !this.readOnly && !this.#config.message) this.#views.show(this.#focusDate);
  }
  hidePicker(): void {
    this.#views?.close();
  }
  clear(): void {
    this.#canonical = [null, null];
    this.#write();
    this.#dirty = true;
    this.#pendingEdit = [false, false];
    this.hidePicker();
    this.#sync(true);
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    if (disabled) this.#pendingEdit = [false, false];
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#composing = [false, false];
    this.#pendingEdit = [false, false];
    this.#restoreDefault();
    this.removeAttribute("data-touched");
    this.hidePicker();
    this.#sync(true);
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    try {
      const parsed: unknown = JSON.parse(state);
      if (
        !Array.isArray(parsed) ||
        parsed.length !== 3 ||
        !Array.isArray(parsed[1]) ||
        parsed[1].length !== 2 ||
        !parsed[1].every((item) => typeof item === "string") ||
        typeof parsed[2] !== "string"
      )
        return;
      this.#canonical = dateRange(parsed[0]);
      this.#inputs.forEach((input, index) => {
        const date = this.#canonical[index];
        input.value =
          date && parsed[2] !== this.locale ? this.#format.format(parseCalendarDate(date)!) : parsed[1][index];
      });
      this.#dirty = true;
      this.#pendingEdit = [false, false];
      this.hidePicker();
      this.#sync(true);
    } catch {
      /* Ignore incompatible restoration state. */
    }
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
    let date = parseCalendarDate(this.#canonical[0] ?? this.#canonical[1] ?? "") ?? localToday();
    if (!config.message) {
      if (date.compare(config.min) < 0) date = config.min;
      if (date.compare(config.max) > 0) date = config.max;
    }
    return date;
  }
  get #props() {
    const config = this.#config,
      [start, end] = this.#canonical.map((value) => parseCalendarDate(value ?? ""));
    const selectable =
      !config.message &&
      start &&
      (!end || start.compare(end) <= 0) &&
      [start, end].every((date) => !date || (date.compare(config.min) >= 0 && date.compare(config.max) <= 0));
    return {
      value: selectable ? (end ? [start, end] : [start]) : [],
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
  #write(): void {
    this.#canonical.forEach((date, index) => {
      this.#inputs[index]!.value = date ? this.#format.format(parseCalendarDate(date)!) : "";
    });
  }
  #restoreDefault(): void {
    try {
      this.#canonical = dateRange(JSON.parse(this.getAttribute("value") ?? "[null,null]"));
      this.#write();
    } catch {
      this.#canonical = [null, null];
      this.#inputs[0].value = this.getAttribute("value") ?? "";
      this.#inputs[1].value = "";
    }
  }
  #emitCommit(): void {
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }
  [submitValue](): FormData {
    const data = new FormData();
    if (this.name && !this.#config.message)
      this.#canonical.forEach((date, index) => {
        if (date) data.append(index === 0 ? this.startName : this.endName, date);
      });
    return data;
  }
  [saveState](): string {
    return JSON.stringify([this.value, this.displayValue, this.locale]);
  }
  [validateField](internals: ElementInternals): void {
    const config = this.#config;
    let flags: ValidityStateFlags = {},
      message = this.#customError || config.message,
      anchor = this.#inputs[0];
    if (message) flags = { customError: true };
    for (const [index, input] of this.#inputs.entries()) {
      const date = parseCalendarDate(this.#canonical[index] ?? "");
      if (!message) {
        if (input.value.trim() && !date) {
          flags = { badInput: true };
          message = `Enter a complete ${sides[index]} date (${this.#format.placeholder}) or YYYY-MM-DD.`;
          anchor = input;
        } else if (date && date.compare(config.min) < 0) {
          flags = { rangeUnderflow: true };
          message = `Choose ${config.min.toString()} or a later ${sides[index]} date.`;
          anchor = input;
        } else if (date && date.compare(config.max) > 0) {
          flags = { rangeOverflow: true };
          message = `Choose ${config.max.toString()} or an earlier ${sides[index]} date.`;
          anchor = input;
        }
      }
    }
    const [start, end] = this.#canonical;
    if (!message && start && end && start > end) {
      flags = { customError: true };
      message = "The start date must not exceed the end date.";
      anchor = this.#inputs[1];
    }
    if (!message && (!start || !end) && (this.required || Boolean(start || end))) {
      flags = { valueMissing: true };
      message = `Choose ${!start ? "a start" : "an end"} date to complete the range.`;
      anchor = this.#inputs[start ? 1 : 0];
    }
    internals.setValidity(flags, message, anchor);
  }
  #sync(resetFocus = false): void {
    const config = this.#config;
    const [start, end] = this.#canonical;
    for (const input of this.#inputs) {
      input.disabled = this.#disabled;
      input.readOnly = this.readOnly;
      input.placeholder = this.placeholder;
      input.lang = this.#format.locale;
    }
    formHandle(this).sync();
    this.#clear.hidden = !this.displayValue.some(Boolean);
    this.#clear.disabled = this.#disabled || this.readOnly;
    if (this.#disabled || this.readOnly || config.message) this.hidePicker();
    this.#views?.update(this.#props);
    if (resetFocus && this.#views?.open) this.#views.close();
    if (start && end) this.#internals.states.add("selected");
    else this.#internals.states.delete("selected");
    this.#render();
  }
  #render(): void {
    this.#trigger.disabled = this.#disabled;
    this.#trigger.setAttribute("aria-expanded", String(this.#views?.open ?? false));
    this.#control.toggleAttribute("data-disabled", this.#disabled);
    const label = fieldLabel(this, this.labels, "Date range");
    this.#control.setAttribute("role", "group");
    this.#control.setAttribute("aria-label", label);
    this.#inputs.forEach((input, index) => {
      const sideLabel = this.getAttribute(`${sides[index]}-label`) || `${index === 0 ? "Start" : "End"} date`;
      this.#labels[index]!.textContent = sideLabel;
      input.setAttribute("aria-label", `${label}: ${sideLabel}`);
      input.setAttribute(
        "aria-description",
        [
          referencedText(this, "aria-describedby"),
          `Format: ${this.#format.placeholder}; ISO YYYY-MM-DD also accepted. Both dates complete a range.`,
        ]
          .filter(Boolean)
          .join(" "),
      );
      input.setAttribute("aria-invalid", String(visiblyInvalid(this)));
      input.setAttribute("aria-required", String(this.required || this.#canonical.some(Boolean)));
      input.setAttribute("aria-keyshortcuts", "Alt+ArrowDown F4");
    });
    this.#trigger.setAttribute("aria-label", `Open calendar for ${label}`);
    this.#trigger.setAttribute("aria-haspopup", "dialog");
    this.#clear.setAttribute("aria-label", `Clear ${label}`);
    this.#content.setAttribute("role", "dialog");
    this.#content.setAttribute("aria-modal", "false");
    this.#content.setAttribute("aria-label", `${label} calendar`);
  }
}
