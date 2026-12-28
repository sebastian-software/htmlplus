# Project plan

Updated: 2026-12-28.

This file holds status, open decisions, and next steps. Rationale belongs in the [living ADRs](adr/README.md), element behavior in the guides, terminology in the [glossary](../GLOSSARY.md), and user-visible changes in the [changelog](../CHANGELOG.md). Git keeps the earlier delivery notes.

## Status

html+ is a prototype with thirty-three elements, a native Button family, a live playground and styling gallery, and a project site deployed to GitHub Pages. The [element table](../README.md#elements) lists the catalog. The [package name](adr/0006-project-identity.md) is `@plus/html`, with [one entry per element](adr/0012-package-entry-points.md). The package remains unpublished. CI gates deployment on Chromium, Firefox, and WebKit.

The [styling contract](adr/0002-css-styling-contract.md) shares the `--plus-` namespace with `@plus/css`. Both packages consume `--plus-ring` independently. The [migration guide](STYLING.md#shared-tokens-with-css-plus) covers existing themes. [Light DOM integration](STYLING.md#light-dom-and-page-resets) keeps caller content under page styles. The optional native stylesheet restores wrapped editors, toolbar spacing and image icon sizing after layered resets.

The [color scheme decision](adr/0015-color-scheme.md) preserves document defaults and lets the application opt in through HTML, CSS or scoped presets. Tests cover live changes, nested overrides and the native stylesheet.

The [motion policy](adr/0014-reduced-motion.md) is implemented in the six controls with effects and in the playground. Browser tests cover both preferences and changes during interaction.

The component authoring direction is recorded in [ADR-0005](adr/0005-headless-interaction-logic.md). Use the full catalog to identify recurring compiler and authoring work after the port.

## Next steps

In order; each step can change the ones after it.

1. **Close the evidence gaps that a release claim depends on.** Check physical-device OTP and password-manager autofill, the separate canonical submission mechanism on those devices, manual assistive-technology combinations, and real browser back/forward restoration. The browser floor is the current Baseline under [ADR-0013](adr/0013-platform-first.md).
2. **Make the first release decision.** Review actual integration effort, build output, and supported-browser evidence. Choose the release set and publish only supported behavior.
3. **Add tag editing in place.** Tags currently add and remove only. Reassess the tag API (`.value` and `.defaultValue` arrays, JSON declarative defaults) at the same time.
4. **Track per-element bundle size.** The current SDK-backed entries and shared bundle are measured in [Element sizes](SIZES.md). The IBAN entry still includes BIC and OTP code.
5. **Maintain the shared interaction foundation.** Review UI SDK beta upgrades alongside Naos and verify each package against its own public contract. Align the build target with Baseline.
6. **Extend IBAN coverage to the full registry.** The ten hand-authored profiles reject every other country. Review the registry's licensing and update process before bundling national-format data, and plan for its ongoing data management.
7. **Add message-framework integration.** Interface labels and validation messages are English. Date Input, Select, Combobox, Listbox, Tags, Editable, File Upload, and Progress accept replacements through `i18n`; extend it to the other elements. Palamedes is the named candidate; components already accept its language through `lang` or `locale`, but no adapter exists. See [ADR-0011](adr/0011-functional-locale-context.md).
8. **Assess larger form components in separate slices:** [color picker (#3)](https://github.com/sebastian-software/htmlplus/issues/3) and [hierarchical selection with a Tree View (#4)](https://github.com/sebastian-software/htmlplus/issues/4).

## Open decisions

- **Domain.** `htmlplus.dev` is reserved and not live yet. Pointing it at Pages is separate DNS and hosting work.
- **Release set.** Which elements the first package contains. The browser floor is decided: the current Baseline, under [ADR-0013](adr/0013-platform-first.md).
- **No-JavaScript and server rendering.** Whether form controls get a fallback or Declarative Shadow DOM output.
- **Date scope.** Time selection, unavailable-day APIs, alternate calendars, and localized action labels. [ADR-0009](adr/0009-calendar-date-picker.md) and [ADR-0010](adr/0010-calendar-date-ranges.md) define the current boundary.
- **Half-score ratings.** Agree on keyboard and value semantics before exposing fractional scores.

## Later candidates

- Money and unit fields.
- WebOTP, as a separate opt-in integration.
- Rich-text editing, which needs its own scope assessment because of its editing and content-processing obligations.
