# ADR-0015 · Let the page author choose the color scheme

- Status: accepted
- Scope: built-in styles, optional stylesheets, and nested themes
- Created: 2026-12-28
- Updated: 2026-12-28
- Lifecycle: living

## Decision

Loading html+ or its optional stylesheets leaves the document's supported color schemes unchanged. Components inherit the scheme through their hosts. Keep the existing neutral color fallbacks when no palette is supplied. The application may opt into one scheme or both, either with an early HTML meta tag or a CSS declaration on the relevant scope. This follows the same contract as CSS Plus.

A preset is an explicit choice. The [light and dark presets](../../demo/themes.css) pair `color-scheme: light` or `dark` with the matching `--plus-*` tokens wherever the class is applied. The closest preset owns that subtree. Custom themes can provide paired colors with `light-dark()`. Keep the [public styling contract](0002-css-styling-contract.md) independent of any particular method for saving or choosing a theme.

## Why

A single-palette site can use the platform defaults without having to opt out. A global `light dark` declaration would let the browser change control surfaces and inherited system colors even on a page with a fixed white background. Forcing `light` would mask a page's HTML opt-in. Setting a scheme on every component host would also break inheritance from nested sections.

The browser's scheme affects native controls and functions such as `light-dark()`. It does not derive matching design tokens from literal colors. Opting into both browser schemes alone therefore leaves the default html+ field palette intact. This is especially important when combining ordinary inputs, slotted fields and internal shadow editors. See [CSS Color Adjustment](https://www.w3.org/TR/css-color-adjust-1/#color-scheme-prop).

## Consequences and verification

Applications that opt in must coordinate foreground, background, boundaries and feedback on each supported surface. The [styling guide](../STYLING.md#color-scheme-opt-in) shows a local example. The choice of an adaptive theme package remains separate.

[Browser tests](../../test/color-scheme.spec.mjs) cover an unthemed page, a CSS opt-in, HTML opt-in with a live system change, nested presets and the optional native stylesheet before registration. They compare colors on a slotted input and a shadow editor, and check focus and form data. A meta tag can select a dark palette while the computed `color-scheme` remains `normal`, so the checks include resolved foreground and background colors.

## Changes

- 2026-12-28 — Made the existing author opt-in explicit after testing HTML, CSS and nested scopes in three engines.
