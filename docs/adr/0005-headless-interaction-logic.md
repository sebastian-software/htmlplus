# ADR-0005: Share the Vercel UI SDK interaction primitives with Naos

- Status: accepted
- Created: 2026-10-23
- Updated: 2026-12-24
- Lifecycle: living
- Implementation: sixteen SDK-backed elements, split browser modules, live examples, and thirty-five styling recipes

## Decision

Use the same pinned Vercel UI SDK core as Naos for the fifteen elements that previously used Zag and for Listbox. Import the relevant headless primitive or foundation API from `@ui-sdk/core`. html+ renders the element and binds its existing shadow nodes. A site can register a field with one import and read it with ordinary FormData.

| Owner | Responsibility |
| --- | --- |
| UI SDK | Interaction state, listbox navigation, repeat presses, pointer handling, calendar days and popup dismissal |
| html+ | Stable editor nodes, labels, accessible shadow markup, canonical values, validation, reset, restoration, events and CSS parts |
| Browser | Native editing, undo, composition, form submission, top layer and CSS anchor positioning |
| Application | Options, business rules and workflow |

Select, Combobox, and Listbox share the SDK listbox foundation. Both date pickers share a calendar view, while their hosts own partial dates and submitted boundaries. The slider primitive serves one or two thumbs. Tabs keeps its own arrow-key handling and tab stop, because the SDK treats disabled tabs as focusable while html+ disables them natively. Smaller interactive controls use the corresponding SDK primitives alongside native buttons or inputs. Fields built entirely on browser features can still ship independently without SDK code, and so do Collapsible, Progress, and Avatar: one native button or a display has no interaction worth sharing. File Upload and Editable do too, because the browser supplies their picker and editor. Date Input edits native inputs, Toolbar coordinates focus among controls it does not own, and Atom has no interaction.

## Rationale and verification

Naos and html+ can share a behavior implementation while serving different consumers. html+ owns reusable form fields. Naos can compose those elements wherever a website needs that form contract. HTML, DOM events, tokens and CSS parts are the integration surface.

Keep the SDK version exact during the beta. Review slot behavior and rerun form, keyboard, pointer, accessibility and packed-consumer tests across the supported engines on upgrades. Track individual entries and the complete library in [Element sizes](../SIZES.md).

## Component authoring

Use Naos TSX for the shadow UI of every HTML+ custom element. The HTML+ package supplies the element names, public classes, CSS parts, native form rules and interaction policies. Several elements can share one compiled source, just as Select and Combobox share a choice controller. Consumers keep using the per-element HTML+ entry points. The compiled classes and the shared runtime ship with the package.

Compile with the published `@naos-ui/*` packages and check in the output, so installing html+ needs no compiler. Naos 2.0 reflects props to attributes only on request. Elements whose attributes are read from outside list them in `options.reflect`; most html+ classes own their accessors and need no reflection. Its larger runtime costs the smallest entries about 1.6 KB gzipped, which the size limits now allow.

Begin with the complete catalog to see which patterns recur across single native editors, groups, popups, calendars and presentation-only elements. Evaluate compiler conveniences and optimizations against these implementations after the port. The [contributor guide](../../CONTRIBUTING.md#compile-components) describes how to regenerate and check them.

Three authoring patterns recur in the catalog:

- [Switch](../../src/switch.wc.tsx) defines the submitted value and the checked/unchecked restoration value directly beside its shadow markup.
- [Select, Combobox, and Listbox](../../src/choice.wc.tsx) share a compiled template. Their option rows are cloned from it and [updated directly](../../src/option-list.ts) rather than by a compiled loop, because windowing recycles rows and a highlight change must touch only two of them. `@naos-ui/virtual` supplies the windowing and is imported only by virtual lists.
- [Number Input](../../src/number-input.wc.tsx) and [Password Input](../../src/password-input.wc.tsx) use different compiled controls around the same text-field behavior. Keeping their public value/default-value rules and synchronous validation currently requires a TypeScript class alongside TSX.

## Changes

- 2026-10-23 to 2026-11-03: Adopted Zag's vanilla adapter, extended it to fifteen elements and evaluated its cost alongside native alternatives.
- 2026-11-30: Replaced all fifteen Zag integrations with Vercel UI SDK core, aligned with Naos at 0.1.0-beta.14.
- 2026-11-30: Adopted the Naos compiler for the Tags pilot and recorded the packed single-entry comparison.
- 2026-11-30: Extended Naos authoring to the catalog to evaluate the full range of component contracts.
- 2026-12-24: Moved from a local Naos checkout to the published 2.0 packages, raised the smallest size limits for its runtime, and took over the Tabs tab stop.
- 2026-12-24: Added Collapsible, Progress, and Avatar without SDK code.
- 2026-12-24: Added File Upload and Editable, also without SDK code.
- 2026-12-24: Added Date Input, Toolbar, and Atom without SDK code.
- 2026-12-24: Added Listbox and `@naos-ui/virtual`, and moved option rows from a compiled loop to direct updates.
