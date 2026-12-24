# Date Input

`hplus-date-input` edits one Gregorian calendar date through separate day, month, and year segments, without a calendar popup. Use it for dates people already know, such as a birthday or an invoice date. Use [Date Picker](DATE-PICKER.md) when seeing weekdays or neighboring days helps with the choice. Both submit the same value.

```html
<label for="invoice-date">Invoice date</label>
<hplus-date-input id="invoice-date" name="invoice_date"
  value="2026-10-01" min="2026-01-01" max="2027-12-31"
  locale="en-US" required></hplus-date-input>
```

The example displays `10/01/2026` and contributes `invoice_date=2026-10-01` to FormData. Under `de-DE` it displays `01.10.2026` and contributes the same entry.

## Editing

Each segment is a native text input with the `spinbutton` role and a numeric on-screen keyboard. The whole field is a labeled group, and each segment is a Tab stop. The field's label focuses the first segment.

| Key or input | Effect |
| --- | --- |
| Digits | Fill the segment. Focus moves on once no further digit could fit: `4` completes a month, while `1` waits for `10` to `12`. |
| A separator, such as `/` or `.` | Moves on from a completed segment, so `2/9/2028` can be typed as written |
| Arrow Up, Arrow Down | Step by one. Day and month wrap around; the year stops at the years of `min` and `max`. An empty year starts at the current year. |
| Home, End | Lowest and highest value of the segment |
| Arrow Left, Arrow Right | Previous and next segment in visual order |
| Backspace, Delete | Clear the segment. Backspace in an empty segment moves back. |
| Copy, cut | The complete date as `YYYY-MM-DD`; an unfinished date copies the segment's digits |
| Paste | A whole date in ISO or the locale's own format, or digits for one segment. Other text is ignored. |
| Enter | Commits the edit and submits the form like a native field |

**Typed digits are never changed into a different date.** February 30 stays visible, reports `badInput`, and contributes no form entry, as in Date Picker. Arrow keys, Home, and End behave differently because the person did not choose those digits: stepping from January 31 to February moves the day to the last day of that month.

The year needs four digits. A single typed digit for day or month gains its leading zero when focus leaves the segment.

## Values and validity

- `.value` is a complete `YYYY-MM-DD` date, or `""` while the field is empty, unfinished, or impossible. Assignment accepts ISO or an empty string; other values throw `RangeError`. Years are 0001–9999.
- `.defaultValue` reflects the `value` attribute, and reset restores it. An impossible ISO-shaped default such as `2026-02-30` stays visible and invalid. Any other malformed default leaves the field empty, because it has no segments to fill.
- `.min` and `.max` are inclusive ISO boundaries. A date outside them keeps its value and form entry and reports `rangeUnderflow` or `rangeOverflow`, which blocks submission.
- An unfinished or impossible date reports `badInput` even without `required`. An empty required field reports `valueMissing`.
- A malformed boundary, an inverted range, or an invalid explicit `locale` reports a configuration `customError` and omits the form entry.
- `.clear()` empties the field without emitting events.

The host also exposes `name`, `form`, `labels`, `disabled`, `readOnly`, `required`, `locale`, `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()`, and `setCustomValidity()`. Readonly segments stay focusable and can be copied. Disabled fieldsets omit the value. Interactive validation focuses the segment that needs attention. See [Forms and validation](FORMS.md) for the rules shared by all controls.

Each edit emits one bubbling, composed `input`. Leaving the field or pressing Enter emits one `change` if the person edited it; moving between segments does not. Assignment, reset, restoration, and locale changes are silent.

Session-history state keeps the digits of unfinished dates. A plain ISO string, as browser autofill supplies, is also accepted. Tests exercise the restoration callback, not real browser history or autofill.

## Locale and direction

The order of the segments, their separators, and their digits follow the resolved [locale](LOCALE.md). Changing it rearranges the segments and keeps the date, an unfinished draft, and focus.

Segments follow the direction in which the locale writes its numeric dates, not the page's `dir`. Arabic dates run from right to left. Hebrew and Persian write them from left to right, also on a right-to-left page. Arrow Left and Arrow Right always match what is on screen.

## Replace the English strings

`i18n` replaces the built-in strings. `DateInputI18n` is the exported type.

```js
document.querySelector("hplus-date-input").i18n = {
  day: "Tag",
  month: "Monat",
  year: "Jahr",
  empty: "Leer",
  required: "Bitte ein Datum eingeben.",
  badInput: "Bitte ein vollständiges, gültiges Datum eingeben ({format}).",
};
```

The keys are `label`, `day`, `month`, `year`, `empty`, `required`, `badInput` (`{format}`), `rangeUnderflow` (`{min}`), and `rangeOverflow` (`{max}`). `{format}` stands for the locale's order, such as `MM/DD/YYYY`. Month names in the spoken value come from the browser's locale data.

## Styles

Parts are `control`, `segments`, `segment`, `day-segment`, `month-segment`, `year-segment`, and `literal`. `:state(selected)` matches a complete date. The focused segment uses the primary colors, and `[data-touched]:invalid` matches a visibly invalid field. The gallery compares Base with an Underlined variation.

## Evidence and limits

[Browser checks](../test/date-input.spec.mjs) cover locale order, typing, stepping, clearing, clipboard, right-to-left dates, validity, reset, restoration, labels, replaced strings, and automated accessibility rules. Date Input uses no UI SDK code. It bundles the same `@internationalized/date` model as Date Picker.

Undo inside a segment is limited, because completed segments are formatted by the element. Time selection, alternate calendars, and ranges are outside its scope. Physical on-screen keyboards, screen readers, and real browser autofill remain unverified.
