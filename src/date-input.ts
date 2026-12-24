import DateInputView from "./date-input.generated.js";
import { prepareShadow } from "./naos.js";
import {
  formHandle,
  presentValidity,
  submitValue,
  saveState,
  validateField,
  resetField,
  restoreField,
} from "./naos-form.js";
import type { CalendarDate } from "@internationalized/date";
import { dateLimits, dateTextFormat, localToday, parseCalendarDate } from "./date-value.js";
import type { DatePart, DateTextFormat } from "./date-value.js";
import { LabelContext, fieldLabel, handleOwnClicks, referencedText } from "./field-label.js";
import { fillText, i18nText } from "./i18n.js";
import type { I18nOverrides } from "./i18n.js";
import { textValue, upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { isEditing } from "./editing.js";
import { direction } from "./interaction.js";
import { setAttribute } from "./dom.js";
import { LocaleContext, resolvedLocale } from "./locale.js";
import { enableImplicitSubmission } from "./implicit-submission.js";

/** Built-in strings of Date Input. */
export interface DateInputText {
  /** Name of a field without a label. */
  label: string;
  /** Names of the three segments. */
  day: string;
  month: string;
  year: string;
  /** Spoken value of a segment without digits. */
  empty: string;
  /** Validation message of a required field without a date. */
  required: string;
  /** Unfinished or impossible date. `{format}` stands for the locale's order, such as `MM/DD/YYYY`. */
  badInput: string;
  /** `{min}` stands for the localized minimum date. */
  rangeUnderflow: string;
  /** `{max}` stands for the localized maximum date. */
  rangeOverflow: string;
}
export type DateInputI18n = I18nOverrides<DateInputText>;

const dateInputText: DateInputText = {
  label: "Date",
  day: "Day",
  month: "Month",
  year: "Year",
  empty: "Empty",
  required: "Enter a date.",
  badInput: "Enter a complete, existing date ({format}).",
  rangeUnderflow: "Enter {min} or a later date.",
  rangeOverflow: "Enter {max} or an earlier date.",
};

const types = ["year", "month", "day"] as const;
/** Digits and the highest number a segment accepts while its neighbors are still unknown. */
const shapes = { year: [4, 9999], month: [2, 12], day: [2, 31] } as const;

interface Segment {
  type: DatePart;
  box: HTMLElement;
  input: HTMLInputElement;
  /** ASCII digits as entered, independent of the locale's digits. */
  text: string;
}
const complete = ({ type, text }: Segment): boolean =>
  Number(text) > 0 && (type !== "year" || text.length === shapes.year[0]);

/** One date-only value edited through a native numeric editor for each locale-ordered part. */
export class HPlusDateInput extends DateInputView {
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
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #control: HTMLElement;
  #row: HTMLElement;
  #segments: Record<DatePart, Segment>;
  /** Segments in locale order. */
  #ordered: Segment[] = [];
  #canonical = "";
  #dirty = false;
  #formDisabled = false;
  #pendingChange = false;
  #i18n: DateInputI18n = {};
  #labelContext = new LabelContext(this, () => this.#render());
  #format: DateTextFormat = dateTextFormat("en-US")!;
  #monthName?: Intl.DateTimeFormat;
  #localeValid = true;
  #localeContext = new LocaleContext(this, (locale) => {
    const format = dateTextFormat(locale);
    this.#localeValid = Boolean(format);
    this.#format = format ?? dateTextFormat("en-US")!;
    this.#layout();
    this.#sync();
  });

  constructor() {
    super();
    const shadow = prepareShadow(this);
    this.#control = shadow.querySelector("[part=control]")!;
    this.#row = shadow.querySelector("[part=segments]")!;
    const template = shadow.querySelector("template")!;
    this.#segments = Object.fromEntries(
      types.map((type) => {
        const box = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
        const input = box.querySelector("input")!;
        input.setAttribute("part", `segment ${type}-segment`);
        return [type, { type, box, input, text: "" }];
      }),
    ) as Record<DatePart, Segment>;
    const segments = types.map((type) => this.#segments[type]);
    this.#layout();
    enableImplicitSubmission(
      this,
      segments.map(({ input }) => input),
    );
    for (const segment of segments) {
      const { input } = segment;
      input.addEventListener("beforeinput", (event) => this.#filter(segment, event));
      input.addEventListener("input", (event) => this.#edit(segment, event as InputEvent));
      input.addEventListener("keydown", (event) => this.#navigate(segment, event));
      input.addEventListener("focus", () => input.select());
      // Safari collapses the selection made on focus when the pointer is released.
      input.addEventListener("click", () => input.select());
      input.addEventListener("blur", () => this.#settle(segment));
    }
    for (const type of ["copy", "cut"] as const) this.#row.addEventListener(type, (event) => this.#copy(event));
    this.#row.addEventListener("paste", (event) => this.#paste(event));
    // Focus moving between segments does not reach the host, so this is the native commit point.
    this.addEventListener("focusout", () => this.#commit());
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this) this.focus();
    });
    handleOwnClicks(this);
    trackTouched(this, () => this.#sync());
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.#localeContext.connect();
    this.#labelContext.connect();
    upgradeProperties(this, ["i18n", "value"]);
    this.#sync();
    queueMicrotask(() => {
      if (this.isConnected) this.#render();
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#localeContext.disconnect();
    this.#pendingChange = false;
  }
  attributeChangedCallback(name: string): void {
    if (name === "locale" || name === "lang") this.#localeContext.update();
    if (name === "value" && !this.#dirty) this.#restoreDefault();
    this.#sync();
  }
  get value(): string {
    return this.#canonical;
  }
  set value(value: string) {
    const text = textValue(value);
    if (text && !parseCalendarDate(text))
      throw new RangeError("Use a calendar date in YYYY-MM-DD format or an empty string.");
    this.#dirty = true;
    // Frameworks write back "" for an unfinished date. That must not erase the segments being edited.
    if (text !== this.#canonical || (!text && !this.#editing)) this.#write(text);
    this.#sync();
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
  get i18n(): DateInputI18n {
    return this.#i18n;
  }
  set i18n(value: DateInputI18n | null | undefined) {
    this.#i18n = value ?? {};
    this.#sync();
  }
  override focus(options?: FocusOptions): void {
    this.#ordered[0]!.input.focus(options);
  }
  clear(): void {
    this.#dirty = true;
    this.#pendingChange = false;
    this.#write("");
    this.#sync();
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    if (disabled) this.#pendingChange = false;
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#pendingChange = false;
    this.#restoreDefault();
    this.removeAttribute("data-touched");
    this.#sync();
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    try {
      const parsed: unknown = JSON.parse(state);
      if (Array.isArray(parsed) && parsed.length === 3 && parsed.every((text) => /^\d{0,4}$/.test(String(text)))) {
        types.forEach((type, index) => {
          this.#segments[type].text = String(parsed[index]);
        });
        this.#dirty = true;
        this.#pendingChange = false;
        this.#update();
        this.#sync();
      }
      return;
    } catch {
      /* A plain ISO value, as autofill supplies, is also accepted. */
    }
    if (!state || parseCalendarDate(state)) this.value = state;
  }
  [submitValue](): string | null {
    return this.#config.message ? null : this.#canonical || null;
  }
  [saveState](): string {
    return JSON.stringify(types.map((type) => this.#segments[type].text));
  }
  [presentValidity](): void {
    this.#render();
  }
  [validateField](internals: ElementInternals): HTMLElement | undefined {
    const { min, max, message } = this.#config,
      date = parseCalendarDate(this.#canonical);
    const unfinished = this.#ordered.find((segment) => !complete(segment));
    const input = this.#ordered[0]!.input;
    if (message) internals.setValidity({ customError: true }, message, input);
    else if (!date && this.#ordered.some(({ text }) => text)) {
      // Three complete segments without a date mean a day the month does not have.
      const anchor = (unfinished ?? this.#segments.day).input;
      internals.setValidity(
        { badInput: true },
        fillText(this.#text("badInput"), this.#format.placeholder.trim()),
        anchor,
      );
      return anchor;
    } else if (date && date.compare(min) < 0)
      internals.setValidity(
        { rangeUnderflow: true },
        fillText(this.#text("rangeUnderflow"), this.#format.format(min)),
        input,
      );
    else if (date && date.compare(max) > 0)
      internals.setValidity(
        { rangeOverflow: true },
        fillText(this.#text("rangeOverflow"), this.#format.format(max)),
        input,
      );
    else if (this.required && !date) internals.setValidity({ valueMissing: true }, this.#text("required"), input);
    else internals.setValidity({});
    return input;
  }

  get #disabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  get #locked(): boolean {
    return this.#disabled || this.readOnly;
  }
  get #config(): ReturnType<typeof dateLimits> {
    return dateLimits(this.min, this.max, this.#localeValid);
  }
  get #editing(): Segment | undefined {
    return this.#ordered.find(({ input }) => isEditing(input));
  }
  #text(key: keyof DateInputText): string {
    return i18nText(dateInputText, this.#i18n, key);
  }
  /** Days of the entered month. An unknown year keeps February 29 reachable. */
  get #monthDays(): number {
    const { year, month } = this.#segments;
    if (!complete(month)) return shapes.day[1];
    const prefix = `${complete(year) ? year.text : "2000"}-${month.text.padStart(2, "0")}`;
    let days: number = shapes.day[1];
    while (days > 28 && !parseCalendarDate(`${prefix}-${days}`)) days--;
    return days;
  }
  #bounds(type: DatePart): [min: number, max: number] {
    if (type === "month") return [1, shapes.month[1]];
    if (type === "day") return [1, this.#monthDays];
    const { min, max, message } = this.#config;
    return message ? [1, shapes.year[1]] : [min.year, max.year];
  }

  #layout(): void {
    const { parts, locale } = this.#format;
    const editing = this.#editing?.box;
    this.#ordered = [];
    const children = parts.map(({ type, text }) => {
      if (type !== "literal") {
        this.#ordered.push(this.#segments[type]);
        return this.#segments[type].box;
      }
      const literal = document.createElement("span");
      literal.setAttribute("part", "literal");
      literal.setAttribute("aria-hidden", "true");
      literal.textContent = text;
      return literal;
    });
    if (editing) {
      // Moving a focused editor would blur it, so its neighbors move around it instead.
      const position = children.indexOf(editing);
      for (const node of Array.from(this.#row.children)) if (node !== editing) node.remove();
      editing.before(...children.slice(0, position));
      editing.after(...children.slice(position + 1));
    } else this.#row.replaceChildren(...children);
    this.#row.dir = this.#format.direction;
    this.#monthName = new Intl.DateTimeFormat(locale, { calendar: "gregory", month: "long", timeZone: "UTC" });
    this.#show();
  }
  /** Rewrites changed segments only, so a caret between two typed digits stays in place. */
  #show(): void {
    for (const { type, box, input, text } of this.#ordered) {
      const placeholder = this.#format.parts.find((part) => part.type === type)!.text;
      const shown = this.#format.digits(text);
      if (input.value !== shown) {
        input.value = shown;
        if (isEditing(input)) input.select();
      }
      input.placeholder = placeholder;
      setAttribute(box, "data-text", shown ? this.#format.digits(text.padStart(placeholder.length, "0")) : placeholder);
    }
  }
  #write(value: string): void {
    const parts = value.split("-");
    types.forEach((type, index) => {
      this.#segments[type].text = parts[index] ?? "";
    });
    this.#update();
  }
  #restoreDefault(): void {
    // An impossible default such as February 30 stays visible and invalid. Other text has no segments to fill.
    this.#write(/^\d{4}-\d{2}-\d{2}$/.test(this.defaultValue) ? this.defaultValue : "");
  }
  /** Derives the canonical date from the segments. */
  #update(): void {
    const { year, month, day } = this.#segments;
    this.#canonical = complete(year)
      ? (parseCalendarDate(`${year.text}-${month.text.padStart(2, "0")}-${day.text.padStart(2, "0")}`)?.toString() ??
        "")
      : "";
    this.#show();
  }
  /** Applies one user edit after the segments changed. */
  #changed(): void {
    this.#dirty = true;
    this.#pendingChange = true;
    this.#update();
    this.#sync();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  }
  #commit(): void {
    if (!this.#pendingChange) return;
    this.#pendingChange = false;
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }
  /** Finishes a segment on blur: one typed digit gains its leading zero, and a lone zero is no entry. */
  #settle(segment: Segment): void {
    if (segment.type === "year" || !segment.text) return;
    const text = Number(segment.text) ? segment.text.padStart(2, "0") : "";
    if (text === segment.text) return;
    segment.text = text;
    this.#update();
    this.#sync();
  }
  #neighbor(segment: Segment, step: number): Segment | undefined {
    return this.#ordered[this.#ordered.indexOf(segment) + step];
  }

  /** Keeps letters and separators out. A separator after typed digits moves on, as in `2/9/2028`. */
  #filter(segment: Segment, event: InputEvent): void {
    const text = event.data?.normalize("NFKC");
    if (!text || /\d/.test(this.#format.ascii(text))) return;
    event.preventDefault();
    const typing = segment.input.selectionStart === segment.input.selectionEnd;
    if (typing && complete(segment)) this.#neighbor(segment, 1)?.input.focus();
  }
  #edit(segment: Segment, event: InputEvent): void {
    event.stopPropagation();
    const raw = segment.input.value.normalize("NFKC");
    const digits = this.#format.ascii(raw).replace(/\D/g, "");
    // Dropped or autofilled text can hold a whole date.
    const date = this.#format.parse(raw);
    if (this.#locked || (raw && !digits)) this.#show();
    else if (date) this.#enterDate(date);
    else this.#enterDigits(segment, digits, event.isComposing);
  }
  #enterDate(date: CalendarDate): void {
    this.#write(date.toString());
    this.#changed();
    this.#editing?.input.select();
  }
  #enterDigits(segment: Segment, digits: string, composing = false): void {
    const [size, limit] = shapes[segment.type];
    // The last digit starts over once the earlier ones cannot continue into a valid number.
    if (digits.length > size || Number(digits) > limit) digits = digits.slice(-1);
    if (digits.length === size && !Number(digits)) digits = "0";
    const done =
      Number(digits) > 0 && (digits.length === size || (segment.type !== "year" && Number(digits) * 10 > limit));
    segment.text = done ? digits.padStart(size, "0") : digits;
    const { input } = segment;
    if (!composing || done) {
      input.value = this.#format.digits(segment.text);
      input.setSelectionRange(input.value.length, input.value.length);
    }
    const next = done && isEditing(input) ? this.#neighbor(segment, 1) : undefined;
    if (next) next.input.focus();
    else if (done) input.select();
    this.#changed();
  }

  #navigate(segment: Segment, event: KeyboardEvent): void {
    if (event.isComposing) return;
    if (event.key === "Backspace" || event.key === "Delete") {
      // Some browsers go back in history when a read-only editor ignores Backspace.
      event.preventDefault();
      if (this.#locked) return;
      if (segment.text) {
        segment.text = "";
        this.#changed();
      } else if (event.key === "Backspace") this.#neighbor(segment, -1)?.input.focus();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "Enter") this.#commit();
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const forward = (event.key === "ArrowRight") === (direction(this.#row) === "ltr");
      const next = this.#neighbor(segment, forward ? 1 : -1);
      // The outer segments leave the key to a surrounding toolbar.
      if (!next) return;
      event.preventDefault();
      next.input.focus();
    } else if (["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key) && !this.#locked) {
      event.preventDefault();
      this.#step(segment, event.key);
    }
  }
  /** Stepping always lands on an existing day. Typed digits are never rewritten this way. */
  #step(segment: Segment, key: string): void {
    const [min, max] = this.#bounds(segment.type);
    const up = key === "ArrowUp",
      current = Number(segment.text);
    let next: number;
    if (key === "Home") next = min;
    else if (key === "End") next = max;
    else if (segment.type === "year")
      next = Math.min(max, Math.max(min, current ? current + (up ? 1 : -1) : localToday().year));
    else if (!current) next = up ? min : max;
    else {
      next = current + (up ? 1 : -1);
      if (next < min || next > max) next = up ? min : max;
    }
    segment.text = String(next).padStart(shapes[segment.type][0], "0");
    const { day } = this.#segments;
    if (Number(day.text) > this.#monthDays) day.text = String(this.#monthDays);
    this.#changed();
    segment.input.select();
  }

  #copy(event: ClipboardEvent): void {
    // An unfinished date copies the digits of its segment, like any text field.
    if (!this.#canonical || !event.clipboardData) return;
    event.preventDefault();
    event.clipboardData.setData("text/plain", this.#canonical);
    if (event.type !== "cut" || this.#locked) return;
    this.#write("");
    this.#changed();
  }
  #paste(event: ClipboardEvent): void {
    event.preventDefault();
    const text = event.clipboardData?.getData("text/plain").normalize("NFKC").trim() ?? "",
      segment = this.#editing;
    if (this.#locked || !segment) return;
    const date = this.#format.parse(text),
      digits = this.#format.ascii(text);
    if (date) this.#enterDate(date);
    else if (/^\d+$/.test(digits) && digits.length <= shapes[segment.type][0]) this.#enterDigits(segment, digits);
  }

  #sync(): void {
    formHandle(this).sync();
    if (this.#canonical) this.#internals.states.add("selected");
    else this.#internals.states.delete("selected");
    this.#render();
  }
  #render(): void {
    const disabled = this.#disabled,
      invalid = visiblyInvalid(this),
      description = referencedText(this, "aria-describedby") || null;
    this.#control.toggleAttribute("data-disabled", disabled);
    setAttribute(this.#control, "aria-label", fieldLabel(this, this.labels, this.#text("label")));
    this.#ordered.forEach((segment, index) => {
      const { type, input, text } = segment;
      const value = Number(text),
        [min, max] = this.#bounds(type);
      input.disabled = disabled;
      input.readOnly = this.readOnly;
      setAttribute(input, "aria-label", this.#text(type));
      setAttribute(input, "aria-valuemin", String(min));
      setAttribute(input, "aria-valuemax", String(max));
      setAttribute(input, "aria-valuenow", value ? String(value) : null);
      setAttribute(input, "aria-valuetext", value ? this.#spoken(type, value) : this.#text("empty"));
      setAttribute(input, "aria-required", String(this.required));
      setAttribute(input, "aria-invalid", String(invalid));
      // Repeating the hint on every segment is noise, unless it carries an error message.
      setAttribute(input, "aria-description", index === 0 || invalid ? description : null);
    });
  }
  #spoken(type: DatePart, value: number): string {
    const number = this.#format.digits(String(value));
    if (type !== "month" || value > shapes.month[1]) return number;
    return `${number} – ${this.#monthName!.format(Date.UTC(2000, value - 1))}`;
  }
}
