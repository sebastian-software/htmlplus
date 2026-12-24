import { CalendarDate, parseDate } from "@internationalized/date";

export function localToday(): CalendarDate {
  const now = new Date();
  return new CalendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** Canonical calendar dates never pass through timestamp parsing or permissive rollover. */
export function parseCalendarDate(value: string): CalendarDate | null {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  try {
    const date = parseDate(value);
    return date.toString() === value ? date : null;
  } catch {
    return null;
  }
}

export const firstDate = parseCalendarDate("0001-01-01")!;
export const lastDate = parseCalendarDate("9999-12-31")!;

/** Inclusive boundaries of one date field. A message reports a configuration that no date can satisfy. */
export function dateLimits(
  minimum: string,
  maximum: string,
  localeValid: boolean,
): { min: CalendarDate; max: CalendarDate; message: string } {
  const min = minimum ? parseCalendarDate(minimum) : firstDate,
    max = maximum ? parseCalendarDate(maximum) : lastDate;
  const message = !localeValid
    ? "Use a supported locale tag."
    : !min || !max
      ? "Use YYYY-MM-DD for minimum and maximum dates."
      : min.compare(max) > 0
        ? "The minimum date must not exceed the maximum."
        : "";
  return { min: min ?? firstDate, max: max ?? lastDate, message };
}

export type DatePart = "year" | "month" | "day";

export interface DateTextFormat {
  locale: string;
  placeholder: string;
  /** Date parts in locale order. Anything between them is literal text. */
  parts: readonly { type: DatePart | "literal"; text: string }[];
  /** The order in which the locale lays out its numeric dates. It differs from the page direction. */
  direction: "ltr" | "rtl";
  /** Localized digits of an ASCII number. */
  digits(text: string): string;
  /** ASCII digits of localized text. */
  ascii(text: string): string;
  format(date: CalendarDate): string;
  parse(text: string): CalendarDate | null;
}
const placeholders: Record<DatePart, string> = { year: "YYYY", month: "MM", day: "DD" };
const unmark = (text: string): string => text.replace(/[\u061c\u200e\u200f]/g, "");
const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Numeric locale order, numbering system, and separators around Gregorian ISO values. */
export function dateTextFormat(locale: string): DateTextFormat | null {
  try {
    const canonical = Intl.getCanonicalLocales(locale)[0];
    if (!canonical || !Intl.DateTimeFormat.supportedLocalesOf([canonical]).length) return null;
    const resolved = new Intl.Locale(canonical, { calendar: "gregory" }).toString();
    const formatter = new Intl.DateTimeFormat(resolved, {
      calendar: "gregory",
      timeZone: "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const numbers = new Intl.NumberFormat(resolved, { useGrouping: false });
    const digits = new Map(Array.from({ length: 10 }, (_, digit) => [numbers.format(digit), String(digit)]));
    const ascii = (text: string): string =>
      Array.from(text, (character) => digits.get(character) ?? character).join("");
    const sample = parseCalendarDate("2006-11-22")!;
    const parts = formatter.formatToParts(sample.toDate("UTC"));
    const order: string[] = [];
    const pattern = parts
      .map((part) => {
        if (["year", "month", "day"].includes(part.type)) {
          order.push(part.type);
          return part.type === "year" ? "([0-9]{4})" : "([0-9]{1,2})";
        }
        return escapeRegExp(unmark(part.value));
      })
      .join("");
    if (order.length !== 3) return null;
    const matcher = new RegExp(`^${pattern}$`);
    const digitText = (text: string): string => text.replace(/\d/g, (digit) => numbers.format(Number(digit)));
    const textParts = parts.map(({ type, value }) =>
      type in placeholders
        ? { type: type as DatePart, text: placeholders[type as DatePart] }
        : { type: "literal" as const, text: unmark(value) },
    );
    return {
      locale: resolved,
      placeholder: textParts.map(({ text }) => text).join(""),
      parts: textParts,
      // Without marks, digits joined by separators form one left-to-right run, even in Hebrew or Persian text.
      direction: parts.some(({ value }) => /[\u061c\u200f]/.test(value)) ? "rtl" : "ltr",
      digits: digitText,
      ascii: (text) => ascii(unmark(text)),
      // Some locales abbreviate numeric years; the parser and canonical value need all four digits.
      format: (date) =>
        unmark(
          formatter
            .formatToParts(date.toDate("UTC"))
            .map((part) => (part.type === "year" ? digitText(String(date.year).padStart(4, "0")) : part.value))
            .join(""),
        ),
      parse(text) {
        text = ascii(unmark(text.trim()));
        // The locale order goes first: its text can also look like ISO with day and month swapped.
        const match = matcher.exec(text);
        const values = match && Object.fromEntries(order.map((name, index) => [name, match[index + 1]!]));
        return (
          (values &&
            parseCalendarDate(`${values.year}-${values.month!.padStart(2, "0")}-${values.day!.padStart(2, "0")}`)) ||
          parseCalendarDate(text)
        );
      },
    };
  } catch {
    return null;
  }
}
