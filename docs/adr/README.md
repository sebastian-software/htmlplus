# Living architecture decisions

ADRs are the current, revisable account of the project's architecture. A record may change after acceptance. Reading its current file should be enough to understand the current direction.

Keep stable, sequential filenames in this directory. Each record has a status, creation date, last-updated date, rationale, consequences, and a short dated change note. Use `proposed`, `accepted`, `rejected`, or `deprecated`. A proposal does not imply implementation or an agreed final API.

When a decision changes, edit the same record, update its date and change notes, and reconcile this index and the project plan. Create another record for a genuinely separate decision. Keep earlier rationale in concise change notes; Git retains the complete earlier text. This favors easy access to the current decision over an immutable in-document audit trail.

| Record | Status | Subject |
| --- | --- | --- |
| [0001](0001-native-form-contract.md) | accepted | Ordinary HTML forms and native submission ownership, including presentation-only companions |
| [0002](0002-css-styling-contract.md) | accepted | Shared `--plus-` tokens, surface depth, shadcn adapter, shadow parts, and light DOM styling with page resets |
| [0003](0003-specialized-native-inputs.md) | accepted | Separate canonical submission, preserve native edit history, and format IBAN/OTP presentation |
| [0004](0004-composite-value-contracts.md) | accepted | Explicit units, boundary names, single or repeated selection identifiers, and file entries |
| [0005](0005-headless-interaction-logic.md) | accepted | Naos-authored HTML+ elements and shared Vercel UI SDK interaction primitives |
| [0006](0006-project-identity.md) | accepted | html+ project identity, `@plus/html` package, `hplus-` element prefix, and reserved htmlplus.dev domain |
| [0007](0007-component-application-boundary.md) | accepted | Reusable component behavior; application-owned data, business decisions, and workflows |
| [0008](0008-selection-popups.md) | accepted | SDK listbox navigation, multiple selection, long and paged lists, and shadow-local top-layer popups |
| [0009](0009-calendar-date-picker.md) | accepted | Gregorian date-only values, native editing, SDK calendar navigation, and segmented entry |
| [0010](0010-calendar-date-ranges.md) | accepted | Two named date boundaries, visible partial state, and complete-range validation |
| [0011](0011-functional-locale-context.md) | accepted | Inherited HTML language, Intl functional displays, and stable canonical date/number values |
| [0012](0012-package-entry-points.md) | accepted | Per-element imports from `@plus/html`, unbundled modules for bundlers, and React 19 without wrappers |
| [0013](0013-platform-first.md) | accepted | Current Baseline as the browser floor, native editors and top-layer CSS positioning for SDK-backed elements |
| [0014](0014-reduced-motion.md) | accepted | Static states and local motion enhancements for components and the playground |
| [0015](0015-color-scheme.md) | accepted | Author opt-in for browser schemes and scoped component palettes |

Acceptance of a design constraint is distinct from implementation completion. Twenty-five form controls, Accordion, Tabs, Collapsible, Toolbar, Progress, Avatar, Atom, Native Field, a native Button family with a joined group, a live playground, and a tested static export are implemented; compatibility limits are documented in the project README.
