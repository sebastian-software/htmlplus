# ADR-0013: Build SDK-backed controls on Baseline browser features

- Status: accepted
- Created: 2026-11-03
- Updated: 2026-11-30
- Lifecycle: living

## Decision

Use newly or widely available [Baseline](https://web-platform-dx.github.io/web-features/) features as the browser floor at release time. Features outside that floor require progressive enhancement. Build on native editors, buttons, form association and CSS first. Use the shared UI SDK for interaction logic under [ADR-0005](0005-headless-interaction-logic.md).

Select, Combobox and calendar surfaces use shadow-local manual popovers and CSS anchors. Ordered fallbacks flip the surface where it fits, then shrink it below the control. Shadow-local IDs keep ARIA references and popup theme inheritance intact.

## Consequences

The browser owns native editing history, composition and submission. Only bind SDK parts that match the field's DOM and accessibility contract. Keep host-managed editor values, validity, CSS parts and public events under browser tests. Per-element imports allow a plain field to remain independent of more complex primitives.

Revisit on changes to Baseline support, accessibility, SDK behavior or popup placement across browsers.

## Changes

- 2026-11-03: Established the Baseline floor and CSS anchor positioning. The Zag build used a placement stub and scheduled several controls for native-only implementations.
- 2026-11-30: Adopted the SDK for the existing interaction controls. Removed the Zag placement stub and retired the previous per-control migration plan.
