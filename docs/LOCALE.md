# Functional locale formatting

Date Input, Date Picker, Date Range Picker, Number Input, and Progress resolve a BCP 47 locale from:

1. A nonempty `locale` attribute on the component.
2. The nearest nonempty HTML `lang`, starting with the component itself and walking its ancestors, including shadow hosts and assigned slots.
3. The document language, then the browser language, with `en-US` as the final fallback.

An inherited `lang` that is malformed or unsupported by the browser's Intl data is skipped, because page language was not authored for one control and must not block its form. An invalid explicit `locale` remains a configuration error on date controls.

```html
<html lang="de-DE">
  <!-- German numeric order and separators, inherited from HTML. -->
  <hplus-date-picker name="delivery" value="2028-02-29"></hplus-date-picker>
  <hplus-date-range-picker name="period" value='["2028-02-29","2028-03-02"]'></hplus-date-range-picker>
  <!-- An explicit locale overrides inherited language. -->
  <hplus-date-picker name="invoice" value="2028-02-29" locale="en-GB"></hplus-date-picker>
</html>
```

Components observe `lang` changes on their current ancestor chain. Moving a component reconnects that context. Explicit `locale` takes precedence until removed. Applications can connect a message framework or another locale source through `lang` or `locale` without a message-framework dependency in the components.

## Dates and calendars

`Intl.DateTimeFormat` supplies numeric field order, separators, localized digits, and calendar month/weekday names. `Intl.NumberFormat` supplies day and year digits. Weekday headers use the narrow form, with the complete name available to assistive technology and as a tooltip. `Intl.Locale.getWeekInfo()` supplies the first weekday where available; the older `weekInfo` accessor and the existing date model's locale data provide fallbacks. No separate week-start table is maintained.

The date model remains Gregorian, even when a locale's default calendar differs. The locale's numbering system is retained, including explicit `nu` extensions. Localized numeric dates and strict ASCII ISO input are accepted; serialized values remain Gregorian `YYYY-MM-DD` using ASCII digits. These are calendar dates, not time-zone-dependent instants. See [Date Picker](DATE-PICKER.md) and [Date Range Picker](DATE-RANGE-PICKER.md).

Changing locale reformats complete dates and closes an open calendar without changing values or emitting value events. Invalid and incomplete drafts remain visible and unanswered; a different field order does not reinterpret them. Date Input rearranges its segments instead, and each digit stays with its day, month, or year. Reset uses the current locale. Restoration reformats canonical dates when their saved locale differs from the current context.

## Numbers and direction

Number Input uses `Intl.NumberFormat` and the existing internationalized number parser. Complete edited values are reformatted from their previous numeric meaning: `3.75` becomes `3,75` in `de-DE`, while FormData still contains `3.75`. Invalid drafts stay invalid until edited or replaced. The editor never displays grouping, so group separators are not accepted: `1,5` in `en-US` or `1.5` in `de-DE` stays visible as an invalid draft and is never read as `15`. Number Input retains its existing `en-US` fallback for an invalid explicit `locale`; date controls report invalid configuration instead. Progress only formats a percentage, such as `64%` in `en-US` and `64 %` in `de-DE`, and falls back to the inherited language.

File Upload uses the same inherited language for the file sizes it shows, and has no `locale` attribute. Its bytes, limits, and form entries don't depend on it.

`lang` chooses formatting conventions. `dir` remains the independent HTML direction contract; controls respect their computed direction. Applications displaying RTL content should supply `dir="rtl"` in the appropriate scope. Calendar navigation icons mirror in RTL. Date Input is the exception: its segments follow the direction in which the locale writes numeric dates, so Hebrew dates stay left to right on an RTL page. See [Date Input](DATE-INPUT.md#locale-and-direction).

## Playground

The Locale picker on both pages offers `en-US`, `en-GB`, `de-DE`, `fr-FR`, `ja-JP`, and `ar-EG`. It retains the choice within the browser tab's session and applies language to the six relevant component hosts, keeping the page's English copy and document language intact. The Arabic example also supplies RTL direction. Recipe HTML records the selected `lang` and `dir` so copied examples match their previews.

This demonstrates functional formatting, not translated interface labels, validation messages, or application content. Canonical values and other form fields survive switching. Date Input, Select, Combobox, Listbox, Tags, Editable, File Upload, and Progress accept replacement strings through `i18n`; the other elements and a message-framework adapter remain separate work. [Forms and validation](FORMS.md#replace-the-english-messages) covers both cases.

Browser checks cover initial/dynamic document language, nearest/explicit overrides, shadow-host inheritance and reconnect, regional week order, localized digits and year views, absent week-info APIs, invalid drafts, silent value preservation, reset, both pages, and narrow layouts. Device and manual assistive-technology verification remain open.

References: [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat), [Intl.Locale.getWeekInfo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getWeekInfo), and [ADR-0011](adr/0011-functional-locale-context.md).
