# ADR-0008: Use SDK listbox navigation with shadow-local top-layer popups

- Status: accepted
- Created: 2026-10-24
- Updated: 2026-11-30
- Lifecycle: living
- Scope: Select and Combobox; Date Picker reuses the popup strategy under ADR-0009

## Context and decision

Select and Combobox distinguish query text from selection, keep ARIA references scoped, and work in clipped layouts.

Use the UI SDK listbox, typeahead and dismissal APIs with direct child options. The [selection guide](../SELECTION-CONTROLS.md) defines event and option contracts.

`ElementInternals` owns submission, constraints, disabled fieldsets, reset and restoration. The native query editor is unnamed.

A Combobox query is separate from its selected identifier. Editing clears the selection. Only choosing an option commits its identifier. The native editor retains its text, caret, composition and undo.

Keep the popup in the same shadow root as its trigger/editor. Use a native `popover="manual"` positioner for the top layer, placed with CSS anchor positioning at the control's width. It flips to another side where it fits and shrinks only when no side fits. The host owns open state and uses the SDK layer for dismissal. Mirror that state into native show/hide operations instead of introducing independent native auto-popover dismissal. Tab closes the Combobox popup without committing a suggestion. This avoids a document-body portal, clipping by ancestors, lost inherited theme tokens, and cross-root ARIA IDs.

Both controls include neutral styling, `--hp-*` themes, shadcn adapter coverage, a Base and styled recipe, and live FormData examples. Popover colors now have real component consumers rather than only reserved palette entries.

## Alternatives and consequences

- **Native select:** remains the first choice when its interaction, form, and styling contract meets the application need. It offers native platform integration and operating-system pickers that these custom controls do not reproduce. The shared SDK implementation provides the same deliberate part/token API and behavior foundation as the other html+ interaction elements.
- **Shadow-local native popover plus CSS positioning:** preserves scope and avoids clipping. Adds the Popover API requirement, open-state coordination, and browser verification obligations. No older-browser fallback or exact minimum browser version is claimed.
- **Document-body portal:** can escape clipping, but would need another solution for inherited themes, root lookup, and ARIA relationships. Do not move the popup across roots for this slice.
- **Custom absolute-positioned popup:** has a smaller platform dependency but remains vulnerable to clipping and stacking contexts. Z-index alone cannot solve those cases.
- **Free-text or remote Combobox:** would add different value and request lifecycles. Keep those outside this single-selection contract; expose query text and option updates for application composition.

Rendering and integration still own accessibility. Headless behavior and native top-layer placement do not prove screen-reader usability. Clear, disabled/readonly states, labels, native validation, and reset must remain coherent with selected and query state.

## Evidence and review triggers

Integrated Chromium and WebKit checks exercise form values and event counts, known/disabled/duplicate/dynamic options, dirty defaults, reset/restoration callbacks, readonly and disabled fieldsets, external forms, reconnect cleanup, labels/descriptions, native undo and composition, query-only omission, no results, invalid fields in Tabs, popup clipping/collision, Escape/outside/Tab dismissal, local shadcn popover tokens, and Light/Dark mobile recipes.

CI covers Chromium, Firefox, and WebKit. Physical-device interaction/autofill, manual assistive-technology coverage, and real history restoration remain unverified. Date Picker has since completed its separate integration under ADR-0009.

CSS anchor positioning works in both distributed builds without a bundler alias.

Revisit on changes to SDK listbox behavior, Popover API behavior, focus/dismissal regressions, theme inheritance, or supported-browser requirements. Multiple selection, remote integration, grouped options, and virtualization require explicit additional scope and evidence.

## References

- [ADR-0001: ordinary forms](0001-native-form-contract.md)
- [ADR-0003: native editing](0003-specialized-native-inputs.md)
- [ADR-0004: value contracts](0004-composite-value-contracts.md)
- [ADR-0005: shared SDK primitives](0005-headless-interaction-logic.md)
- [ADR-0007: component/application boundary](0007-component-application-boundary.md)
- [Selection API and examples](../SELECTION-CONTROLS.md)

- [HTML popovers](https://html.spec.whatwg.org/multipage/popover.html)

## Changes

- 2026-10-24: Accepted single-selection Select and Combobox with ElementInternals, explicit query invalidation, stable native editing, shadow-local manual popovers, scoped theming, and integrated browser evidence.

- 2026-10-24: Linked the Date Picker successor integration in ADR-0009; the Select/Combobox contract is unchanged.

- 2026-11-02: A disabled or removed selected option now reports an empty value but keeps the stored selection, which returns with its option. Select, Combobox, Segmented, Radio Group, and Toggle Group share one native-default option policy, replacing the earlier rule that an invalidated selection stays cleared.

- 2026-11-03: Following ADR-0013, CSS anchor positioning replaces Floating UI placement, and native customizable `<select>` is the intended Select once it is Baseline.

- 2026-11-02: Dropped machine-specific test wording and the pointer to suite results in the project plan.

- 2026-11-30: Updated the interaction boundary for the UI SDK integration in ADR-0005.
