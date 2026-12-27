# ADR-0014 · Make motion an enhancement inside each component

- Status: accepted
- Scope: component styles, native button styles, and playground
- Created: 2026-12-27
- Updated: 2026-12-27
- Lifecycle: living

## Decision

Render a complete, usable state with no motion. Add optional transitions, animations, and smooth scrolling under `@media (prefers-reduced-motion: no-preference)`. The static state also covers a browser that cannot evaluate this query. Keep focus, form values, disclosure state, and status text independent of animation events. Apply this policy inside each shadow root and on the specific native pseudo-elements that own an effect.

Use `transition: none` on moving parts in the base style. If a preference changes during a transition, removing its duration alone can leave it running because the initial `transition-property` is `all`. Removing the matching property cancels that transition. The final state is already in place, even if the browser reports `transitioncancel` and never fires `transitionend`.

## Rationale and alternatives

A document-wide duration override cannot select the internals of a shadow root. Shortening every transition to 0.01ms also keeps existing delays and can create events on elements with no author transition. A scoped decision allows a loading indicator to provide a visible alternative, while a switch can move directly to its new position. No shared duration token, JavaScript preference listener, or dependency on a document reset is needed.

[CSS Plus](https://github.com/sebastian-software/cssplus) follows the same policy for its own effects. Applications own any additional motion they introduce through [public parts and styles](../STYLING.md#reduced-motion). Preserve visible state when overriding these parts.

## Consequences and verification

- Switch and disclosure indicators retain their final position. A change to reduced motion can interrupt an effect without changing submitted data or moving focus.
- Indeterminate Progress fills its track at half opacity, retains its indeterminate state and text, and resumes its animation when motion is allowed. Determinate progress keeps its actual fraction.
- The OTP caret and busy button cue remain visible without blinking or spinning. The playground enables smooth scrolling only when allowed and leaves application transitions alone.

[Browser tests](../../test/reduced-motion.spec.mjs) exercise both preferences, live changes, horizontal and vertical progress, and a switch interrupted in flight. Playwright emulation verifies the CSS and behavior under each media condition. It does not assess individual motion sensitivity.

## Changes

- 2026-12-27 — Adopted local, opt-in motion after comparing document-wide duration changes and cancellation across three engines.
