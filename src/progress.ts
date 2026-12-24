import ProgressView from "./progress.generated.js";
import { setAttribute, setText } from "./dom.js";
import { fieldLabel, LabelContext, referencedText } from "./field-label.js";
import { hostLocale, i18nText, type I18nOverrides } from "./i18n.js";
import { LocaleContext } from "./locale.js";
import { prepareShadow } from "./naos.js";
import { upgradeProperties } from "./upgrade.js";

const progressText = {
  /** The accessible name when the author supplies none. */
  label: "Progress",
  /** The value text while the amount of work is unknown. */
  indeterminate: "In progress",
};
export type ProgressText = typeof progressText;
export type ProgressI18n = I18nOverrides<ProgressText>;

const states = ["indeterminate", "loading", "complete"] as const;

function percentFormat(locale: string): Intl.NumberFormat {
  // Rounding down keeps 100% for finished work.
  return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0, roundingMode: "floor" });
}

export class HPlusProgress extends ProgressView {
  static observedAttributes = [
    "value",
    "min",
    "max",
    "orientation",
    "show-value",
    "locale",
    "lang",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = this.attachInternals();
  #root: HTMLElement;
  #track: HTMLElement;
  #range: HTMLElement;
  #output: HTMLElement;
  #i18n: ProgressI18n = {};
  #format = percentFormat("en-US");
  #labelContext = new LabelContext(this, () => this.#render());
  #localeContext = new LocaleContext(this, (requested) => {
    try {
      this.#format = percentFormat(requested);
    } catch {
      this.#format = percentFormat(hostLocale(this));
    }
    this.#render();
  });

  constructor() {
    super();
    const shadow = prepareShadow(this);
    this.#root = shadow.querySelector("[part=root]")!;
    this.#output = shadow.querySelector("[part=value-text]")!;
    this.#track = shadow.querySelector("[part=track]")!;
    this.#range = shadow.querySelector("[part=range]")!;
    this.#render();
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["min", "max", "value", "orientation", "showValue", "locale", "i18n"]);
    this.#labelContext.connect();
    this.#localeContext.connect();
    this.#render();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#localeContext.disconnect();
  }
  attributeChangedCallback(name: string): void {
    if (name === "locale" || name === "lang") {
      if (this.isConnected) this.#localeContext.update();
    } else this.#render();
  }
  /** The amount within `min` and `max`, or `null` while it is unknown. */
  get value(): number | null {
    const value = this.#number("value");
    return value === null ? null : Math.min(Math.max(value, this.min), this.max);
  }
  set value(value: number | null) {
    this.#setNumber("value", value);
  }
  get min(): number {
    return this.#number("min") ?? 0;
  }
  set min(value: number) {
    this.#setNumber("min", value);
  }
  /** Never below `min`. An empty range holds no work, so it counts as complete. */
  get max(): number {
    return Math.max(this.#number("max") ?? 100, this.min);
  }
  set max(value: number) {
    this.#setNumber("max", value);
  }
  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
  }
  set orientation(value: "horizontal" | "vertical") {
    this.setAttribute("orientation", value);
  }
  get showValue(): boolean {
    return this.hasAttribute("show-value");
  }
  set showValue(value: boolean) {
    this.toggleAttribute("show-value", Boolean(value));
  }
  /** The locale that formats the percentage. */
  get locale(): string {
    return this.#format.resolvedOptions().locale;
  }
  set locale(value: string) {
    this.setAttribute("locale", value);
  }
  /** Replaces built-in English strings. Assign a new object to change them; omitted entries stay English. */
  get i18n(): ProgressI18n {
    return this.#i18n;
  }
  set i18n(value: ProgressI18n | null | undefined) {
    this.#i18n = value ?? {};
    this.#render();
  }

  #number(name: string): number | null {
    const text = this.getAttribute(name)?.trim();
    const value = text ? Number(text) : NaN;
    return Number.isFinite(value) ? value : null;
  }
  #setNumber(name: string, value: number | null): void {
    if (value === null || value === undefined) this.removeAttribute(name);
    else if (Number.isFinite(value)) this.setAttribute(name, String(value));
    else throw new TypeError(`hplus-progress.${name} must be a finite number.`);
  }
  #render(): void {
    const { min, max, value, orientation } = this;
    const ratio = value === null ? null : max > min ? (value - min) / (max - min) : 1;
    const state = ratio === null ? "indeterminate" : ratio === 1 ? "complete" : "loading";
    const text = ratio === null ? i18nText(progressText, this.#i18n, "indeterminate") : this.#format.format(ratio);

    setAttribute(this.#track, "aria-label", fieldLabel(this, [], i18nText(progressText, this.#i18n, "label")));
    setAttribute(this.#track, "aria-description", referencedText(this, "aria-describedby") || null);
    setAttribute(this.#track, "aria-valuemin", String(min));
    setAttribute(this.#track, "aria-valuemax", String(max));
    setAttribute(this.#track, "aria-valuenow", value === null ? null : String(value));
    setAttribute(this.#track, "aria-valuetext", text);
    setText(this.#output, text);
    this.#output.hidden = !this.showValue;
    for (const part of [this.#root, this.#output, this.#track, this.#range]) {
      setAttribute(part, "data-state", state);
      setAttribute(part, "data-orientation", orientation);
    }
    if (ratio === null) this.#range.style.removeProperty("--_hp-progress");
    else this.#range.style.setProperty("--_hp-progress", `${ratio * 100}%`);
    for (const name of states) {
      if (name === state) this.#internals.states.add(name);
      else this.#internals.states.delete(name);
    }
  }
}
