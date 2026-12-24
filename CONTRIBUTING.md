# Contributing to html+

html+ is an early prototype. Open an issue before starting a new element or a larger change, so the scope can be checked against the [component and application boundary](docs/adr/0007-component-application-boundary.md).

## Set up

Use Node.js 24 or later and npm to run the development tools.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run dev
```

The playground runs at <http://127.0.0.1:4173/demo/>; the project site is at <http://127.0.0.1:4173/>.

## Compile components

Author an element's shadow markup in `src/*.wc.tsx`. Related elements can inherit the same compiled template. The public classes in `src/*.ts` supply the HTML+ API and integrate native editing and UI SDK behavior. Individual registering imports live in `src/elements/`.

Use Naos `formControl()` for form-associated elements. It exposes the native form API and retains custom validation messages across resets. The field’s `validate` callback applies its own constraints and can return a shadow editor as the focus target for custom errors. If that target has children, pass it through [`validationAnchor()`](src/validation-anchor.ts) first, because WebKit on Linux removes them when it shows a message there. Use `afterValidate` to update an editor’s `aria-invalid` from the final validity state.

Generated modules and their shared Naos runtime are checked in. Normal builds, tarballs and consumer installations work from the HTML+ checkout alone. To regenerate after a TSX or toolchain change, use the Naos packages that `npm ci` installs.

```sh
npm ci
npm run compile:components
npm run compile:components -- --check
```

To try an unreleased Naos version, build its `core`, `runtime`, and `compiler` packages and set `NAOS_ROOT` to that checkout. Commit only output from the installed packages.

Naos props don't write their HTML attributes by default. List a prop in `options.reflect` when forms, page CSS, or `getAttribute()` should see values assigned from JavaScript, as in [Tags](src/tags.wc.tsx).

Pass a source basename to compile one component, for example `npm run compile:components -- tags`. The generator type-checks the authored TSX before compilation. The full check reproduces every generated JS module and the shared runtime. Run `npm test` to check the public elements in their package and browser environments.

## Check your change

| Command | What it runs |
| --- | --- |
| `npm run lint` | Checks authored code with Oxlint and Oxfmt. Run `npm run format` to apply safe lint fixes and formatting. |
| `npm run typecheck` | Strict TypeScript |
| `npm run test:unit` | Unit tests in `test/*.test.mjs` against the built modules |
| `npm run test:browser` | Browser tests in `test/*.spec.mjs` |
| `npm run check:size` | Size limits, and whether [the size table](docs/SIZES.md) is current; `npm run docs:sizes` regenerates it |
| `npm run test:consumer` | Packs the tarball and builds [a Vite and React 19 app](test/consumer) with it |
| `npm run docs:api` | Regenerates [the element reference](docs/ELEMENTS.md) from `src/` |
| `npm test` | Everything above, as CI runs it |

Some TSX templates receive their accessible names from the controller or a slot.
The Oxlint overrides cover those templates. Browser tests check the names on the mounted controls.

Pass Playwright options through `npm test`, for example `npm test -- --project=chromium`. Firefox does not currently launch under Playwright on macOS ([upstream issue](https://github.com/microsoft/playwright/issues/42768)), so on a Mac run `npm test -- --project=chromium --project=webkit` and rely on CI for Firefox.

Test failures in CI upload their traces and screenshots as a `playwright-results` artifact on the workflow run.

## Add an element

1. Compare it with native HTML first. Add it only if it fills a real gap and stays within [ADR-0007](docs/adr/0007-component-application-boundary.md).
2. Define its value contract: the `FormData` entries, default, reset, validation, disabled state, and events. Record a new kind of value in an ADR.
3. Add `src/elements/<name>.ts` to register it and declare its tag in `HTMLElementTagNameMap`, and re-export it from `src/index.ts`.
4. Add its summary and guide link to `scripts/generate-api.mjs`, then run `npm run docs:api`.
5. Give it a built-in neutral base with deliberate parts, and list it in `demo/shadcn.css`.
6. Add a Base and a styled recipe to `demo/recipes.ts`, and add fields to the playground in `demo/index.html`.
7. Add it to the catalog on the project site in `landing/index.html` and to the table in the README.
8. Cover it with browser tests. No element is complete on keyboard logic alone: check `FormData`, reset, fieldsets, labels, and validation.
9. Add any new bundled dependency to `THIRD_PARTY_NOTICES.txt`. `npm run check:notices` fails if one is missing.

## Project conventions

- US English in everything in the repository. See [AGENTS.md](AGENTS.md).
- [Conventional Commits](https://www.conventionalcommits.org/), such as `feat: add tag input` or `fix: preserve native undo during normalization`.
- Rationale belongs in [living ADRs](docs/adr/README.md), which are edited in place with a dated change note. Delivery order belongs in the [project plan](docs/PLAN.md). User-visible changes go in the [changelog](CHANGELOG.md).

By contributing, you agree that your contribution is licensed under the [Apache License 2.0](LICENSE).

## Deployment

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs `npm test` on pull requests and on `main`, along with a Node.js 24 job that runs the unit tests. CI uses the official `mcr.microsoft.com/playwright` image with browsers and Linux dependencies preinstalled; keep its version aligned with Playwright in `package-lock.json` when upgrading.

Successful pushes to `main` and manual runs deploy the `site/` export to GitHub Pages, which uses **GitHub Actions** as its publishing source. Pull requests verify without deploying. The project site is at the root, and the playground and gallery are under `/demo/`. The site runs entirely in the browser, with no application backend or analytics.

To preview the export locally, under the same repository subpath that the tests use:

```sh
npm run build:demo
node scripts/serve.mjs --site --port 48165
```

Then open <http://127.0.0.1:48165/htmlplus/>. Relative URLs support both repository subpaths and custom domains, so `/htmlplus/` is not required on a custom domain. `htmlplus.dev` is reserved and not live yet; its DNS and Pages settings are separate configuration.
