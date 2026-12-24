# ADR-0009: Keep calendar dates and native editing separate from calendar navigation

- Status: accepted
- Created: 2026-10-24
- Updated: 2026-12-24
- Lifecycle: living
- Scope: one Gregorian calendar date, picked or typed; ADR-0010 defines the separate range field

## Context and decision

A date-only field must preserve invalid drafts, expose reliable constraints, and avoid turning an ordinary calendar day into a time-zone-dependent timestamp. The existing form, editing, styling, and application boundaries remain constraints.

Use UI SDK calendar day slots for navigation and selection. html+ supplies month and year views, native popover positioning, and the form-associated editor.

The host owns a stable native editor and `ElementInternals` form state. A complete Gregorian date submits `YYYY-MM-DD`, independently of display locale and browser time zone. Empty or malformed drafts contribute no entry. A complete date outside inclusive bounds remains a canonical value but blocks ordinary submission, like a constrained native date field. Pass no selected value to the calendar for that case, to keep navigation distinct from validation; focus a nearby valid day without showing it as an implicit selection. Invalid configuration blocks the calendar and omits the form entry. The [Date Picker guide](../DATE-PICKER.md) owns exact APIs and event rules.

Follow [ADR-0011](0011-functional-locale-context.md): explicit `locale` overrides inherited HTML `lang`, with browser language as fallback. Derive numeric display order, digits, and literal separators from Intl, while retaining the Gregorian date model. Also accept strict ISO input. Do not guess ambiguous formats, accept timestamp strings, or roll impossible dates into another month. Changing locale reformats a complete date and closes an open calendar; an invalid draft remains invalid rather than being reinterpreted under a new field order. Locale validation is explicit. The browser zone affects only calendar Today/announcement context, not value serialization; temporary UTC conversion is confined to Intl display.

The host owns raw input, parsing, validity and commit events. UI SDK day slots handle calendar interaction. The view returns focus to the calendar trigger after a selection.

Reuse ADR-0008's shadow-local manual-popover strategy, with a calendar-width surface rather than a control-width listbox. The html+ calendar view owns open state, and CSS anchor positioning places the popup under [ADR-0013](0013-platform-first.md). The native top layer preserves theme inheritance and escapes clipping. Present the popup as a nonmodal dialog containing the calendar grid. Use native editor semantics and a labeled button for opening; Alt+ArrowDown and F4 are editor shortcuts. All IDs and ARIA relationships remain in one shadow root.

## Segmented entry without a calendar

Offer known dates a separate element, `hplus-date-input`, instead of a mode on Date Picker. The two share the date model, locale parsing, constraints, and validity flags, so switching between them changes no submitted value. They differ in their editor: Date Picker keeps one free-text input with native undo, while Date Input has a native numeric input per segment. One element with both editors would load calendar code for a field that never shows a calendar.

- **Native inputs as segments.** Each segment is an `<input>` with the `spinbutton` role rather than an editable or focusable `<span>`. Browsers then provide the numeric on-screen keyboard, composition, and clipboard events.
- **Typed digits are kept.** An impossible date such as February 30 stays visible and reports `badInput`, following the rule above against rolling dates over. Only arrow-key stepping moves the day to the end of a shorter month, because the person did not type that day.
- **Locale direction for layout.** Segment order and Left/Right keys follow the locale's own numeric date, not the page's `dir`. Hebrew and Persian write numeric dates from left to right even in right-to-left text.
- **ISO on the clipboard.** Copy supplies `YYYY-MM-DD`, which any html+ date field accepts regardless of locale.

## Consequences and alternatives

- **Native date input:** remains preferable when its platform picker, editing, and styling meet the application need. The shared calendar view provides the library's consistent token/part surface and visible calendar views, at the cost of JavaScript and browser verification obligations. It does not reproduce operating-system pickers or native autofill.
- **Shared calendar and native editor.** SDK upgrades require checking navigation alongside native editing and focus.

- **Timestamp-backed value:** convenient for instant-based APIs, but introduces a different meaning and can change the displayed calendar day across zones. Keep any application timestamp conversion outside this field.
- **Locale-derived numeric display:** fits multiple numeric date conventions, localized digits, and inherited HTML language. Limits this slice to Gregorian dates and US English action labels; alternate calendar systems and full translated interface copy require separate scope.
- The date model and helpers add runtime code and license obligations. Include their Apache-2.0 and helper notices in browser distributions. Popup API, no-JavaScript, SSR, device, and assistive-technology limits remain explicit.

## Evidence and review triggers

Strict-date unit checks cover real calendar validity, leap years, four-digit years, locale field order/separators and digits, ISO input, and the Gregorian value model. Integrated browser checks exercise calendar views and keys, raw editing/undo/composition, constraints and invalid configuration, native commit events, reset/restoration callbacks, disabled/readonly states, labels, external forms, lifecycle cleanup, clipping/dismissal, invalid-field revelation, inherited popup themes, and Light/Dark recipes. Time-zone contexts cover Los Angeles and Kiritimati, including navigation across a daylight-saving boundary.

Revisit on changes to SDK calendar navigation and focus, date-model upgrades, parsing or locale ambiguity, accessibility regressions, or a supported-browser limitation. Date ranges now follow [ADR-0010](0010-calendar-date-ranges.md), sharing views and styles while retaining separate editors and form APIs. Time selection, unavailable-day policies, alternate calendars, and localized action text still require explicit decisions. Real history restoration, physical devices, and manual assistive technologies remain unverified. Firefox is covered in CI.

## References

- [Date Picker guide](../DATE-PICKER.md)
- [ADR-0001: ordinary forms](0001-native-form-contract.md)
- [ADR-0003: native editing](0003-specialized-native-inputs.md)
- [ADR-0004: value contracts](0004-composite-value-contracts.md)
- [ADR-0005: shared SDK primitives](0005-headless-interaction-logic.md)
- [ADR-0007: application boundary](0007-component-application-boundary.md)
- [ADR-0008: shadow-local top-layer popups](0008-selection-popups.md)

- [CalendarDate model](https://react-aria.adobe.com/internationalized/date/CalendarDate)

## Changes

- 2026-10-24: Accepted the single-date integration, explicit locale policy, host-owned raw editor, ISO form value, trigger focus return, and shared top-layer styling strategy.

- 2026-10-26: Linked the separate date-range contract and shared calendar renderer in ADR-0010; retained the single-date API.

- 2026-10-29: Replaced the explicit en-US default and fixed Latin digits with ADR-0011's inherited language context, Intl digits and week information, and silent dynamic formatting.

- 2026-11-02: Dropped machine-specific test wording and the pointer to suite results in the project plan.

- 2026-11-03: CSS anchor positioning replaces Zag's Floating UI placement under ADR-0013.

- 2026-11-30: Updated the interaction boundary for the UI SDK integration in ADR-0005.

- 2026-12-24: Added segmented entry as the separate Date Input element, sharing the date model, constraints, and validity flags.
