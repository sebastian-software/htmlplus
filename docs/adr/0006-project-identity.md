# ADR-0006: Name the project html+

- Status: accepted
- Created: 2026-10-23
- Updated: 2026-12-27
- Lifecycle: living

## Context and decision

The project owner selected **html+** as the project name and reserved **htmlplus.dev** as its domain, which is not live yet. Use the lowercase name with a literal plus sign in documentation, demo copy, page titles, descriptions, and the wordmark. Spell it "html plus" where an accessible name benefits from explicit pronunciation.

Use `htmlplus` for the repository, file downloads, and the repository-subpath demo route. The npm package is `@plus/html`. Custom elements use the `hplus-` prefix, as in `hplus-select`, and their classes use `HPlus`, as in `HPlusSelect`. The prefix is short enough for markup and keeps the project's name recognizable; the plus sign cannot appear in a custom-element name. The intended primary web address is `https://htmlplus.dev/`. The plus sign is part of the displayed name; it is not used in npm package names or custom-element names.

## Consequences

- Public CSS tokens share the `--plus-` prefix with `@plus/css`. [ADR-0002](0002-css-styling-contract.md) owns the styling contract. The `hp-` class names and `hplus-` elements remain stable.
- The rename from `h6-` is a breaking change with no aliases. Nothing is published, so no compatibility layer is needed.
- The project owner selected the shared `@plus` npm scope for `@plus/html` and `@plus/css`. The unscoped names `htmlplus` and `hplus` belong to other projects. Using a single package keeps all elements on the same version while [per-element imports](0012-package-entry-points.md) let applications register only what they use.
- The static export uses relative asset URLs, with the project site at its root and the playground under `/demo/`. `/htmlplus/` is the local repository-subpath compatibility fixture; custom-domain hosting can serve the same artifact at `/`.
- Domain DNS and hosting configuration require separate deployment work. Recording the domain does not establish that a site is deployed there.
- Repository work continues in US English.

## References

- [README](../../README.md)
- [Project plan](../PLAN.md)
- [Playground design](../PLAYGROUND.md)

## Changes

- 2026-10-23: Accepted html+ and htmlplus.dev as the project identity, replacing the html6 working name. Applied the name to the demo and documentation and used htmlplus for technical slugs.

- 2026-10-23: Accepted `--hp-` for CSS tokens while retaining the provisional `h6-` element names and class exports.

- 2026-11-02: Recorded that htmlplus.dev is reserved and not live, that the npm name belongs to a third party, and the export layout with the project site at its root.

- 2026-11-03: Accepted `hplus-` as the element prefix and `HPlus` for class names, replacing the provisional `h6-` and `H6`. Recorded that `hplus` on npm also belongs to a third party.

- 2026-11-04: Considered the `@hplus/` scope while the package name was open.

- 2026-12-27: Selected `@plus/html` for the package and retained `htmlplus` for the repository and site path.

- 2026-12-27 — Adopted the shared CSS property prefix in ADR-0002. The package and element names stay the same.
