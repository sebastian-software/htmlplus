import { CalendarDate, startOfWeek } from "@internationalized/date";
import { ancestors, hostLocale } from "./i18n.js";

/** Explicit locale overrides inherited HTML language. Only it can fail: inherited language was not authored for this control. */
export function resolvedLocale(element: HTMLElement): string {
  return element.getAttribute("locale")?.trim() || hostLocale(element);
}

/** Observe only the language context, rather than every mutation in the document. */
export class LocaleContext {
  #observer = new MutationObserver((records) =>
    records.some((record) => record.attributeName === "slot") ? this.connect() : this.update(),
  );
  #value?: string;
  #slots: EventTarget[] = [];
  #slotChanged = (): void => this.connect();
  constructor(
    private readonly element: HTMLElement,
    private readonly changed: (locale: string) => void,
  ) {}
  connect(): void {
    this.disconnect();
    for (const node of ancestors(this.element)) {
      this.#observer.observe(node, {
        attributes: true,
        attributeFilter: node === this.element ? ["lang", "locale", "slot"] : ["lang", "slot"],
      });
      if (node instanceof HTMLSlotElement) {
        this.#slots.push(node);
        node.addEventListener("slotchange", this.#slotChanged);
      }
      if (node.shadowRoot) {
        this.#slots.push(node.shadowRoot);
        node.shadowRoot.addEventListener("slotchange", this.#slotChanged);
      }
    }
    this.update();
  }
  disconnect(): void {
    this.#observer.disconnect();
    for (const slot of this.#slots) slot.removeEventListener("slotchange", this.#slotChanged);
    this.#slots = [];
  }
  update(): void {
    const value = resolvedLocale(this.element);
    if (value === this.#value) return;
    this.#value = value;
    this.changed(value);
  }
}

/** Inherited direction has no event, so a control reacting to it observes its ancestors. */
export class DirectionContext {
  #observer = new MutationObserver(() => this.changed());
  constructor(
    private readonly element: HTMLElement,
    private readonly changed: () => void,
  ) {}
  connect(): void {
    for (const node of ancestors(this.element))
      this.#observer.observe(node, { attributes: true, attributeFilter: ["dir"] });
  }
  disconnect(): void {
    this.#observer.disconnect();
  }
}

/** Intl uses 1–7 for Monday–Sunday; the calendar uses 0–6 for Sunday–Saturday. */
export function localeWeekStart(locale: string): number {
  const value = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  const firstDay = value.getWeekInfo?.().firstDay ?? value.weekInfo?.firstDay;
  // The date model supplies locale week data when Intl.Locale lacks this API.
  return firstDay === undefined
    ? startOfWeek(new CalendarDate(2028, 1, 1), locale)
        .toDate("UTC")
        .getUTCDay()
    : firstDay % 7;
}
