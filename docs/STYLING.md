# Styling html+ controls

The playground and styling gallery share independent Light/Dark appearances, Layered/Flat surfaces, and Neutral, Blue, Green, Orange, Rose, and custom Utility palettes. Their appearance changes through inherited `--plus-*` properties. Each of the thirty-three elements also has its own Base preview, CSS variation, actual form entries, and copyable source. Native Field uses ordinary native-control selectors; other elements expose shadow parts. Run `npm run dev`, then open [the playground](http://127.0.0.1:4173/demo/) or [the gallery](http://127.0.0.1:4173/demo/styling.html).

## Shared tokens with CSS Plus

Replace the public prefix `--hp-` with `--plus-` in declarations, `var()` expressions, inline styles and calls such as `style.setProperty()`. Keep each suffix and value. For example, `--hp-control-height` becomes `--plus-control-height`. Update copied themes and the optional stylesheets together. The old names have no aliases. Element names, CSS parts, `.hp-button`, `.hp-light`, `.hp-dark` and `.hp-shadcn` stay the same.

With `@plus/css`, native elements and html+ components can share one focus color. Both packages work independently. An application can supply a palette and choose a role for the ring.

```css
.checkout {
  --plus-primary: #005e50;
  --plus-primary-foreground: white;
  --plus-secondary: #eee7fb;
  --plus-secondary-foreground: #341751;
  --plus-ring: var(--plus-primary);
}

.checkout .summary {
  --plus-ring: #7834ac;
}
```

Without a theme, html+ keeps its neutral ring and CSS Plus uses the browser accent. A preset can supply an explicit ring to both. The shadcn adapter's private fallbacks stay inside html+. To share a shadcn color with plain reset elements too, set `--plus-ring: var(--ring)` in each scope that defines `--ring`. Aliases resolve where declared. If a nested theme changes only `--plus-primary`, it inherits the already resolved parent ring. Set the ring again where the palette changes if it should follow the new primary.

Check contrast against the surface outside the control. See [ADR-0002](adr/0002-css-styling-contract.md) for the namespace and fallback order.

## Light DOM and page resets

As of CSS Plus 0.1.0-alpha.14, a paragraph in a panel, a list in a tab and other caller-supplied HTML receive the page reset. The same applies to a field's native editor. Normal page rules take precedence over normal shadow `::slotted()` styles, including when a page rule has zero specificity.

When combining the packages, load the native styles in the tree containing those children. Place the `hp-native` layer after `cssplus.reset` in your layer order. Without a predeclared order, import the files in this sequence.

```js
import "@plus/css/reset.css";
import "@plus/html/native.css";
```

Continue to import the JavaScript for the components you use. The stylesheet preserves the base appearance of wrapped inputs, textareas and selects even without JavaScript. After registration it also preserves the spacing around a direct Toolbar separator and the height of an Atom image in the icon slot. A plain button still follows page rules. Use `class="hp-button"` for html+ button styling.

Ordinary unlayered application styles can override these defaults. If a widget relies entirely on its slotted styles, CSS Plus also accepts `data-reset-skip` on a specific child or host. The host option excludes that entire light DOM subtree from CSS Plus. No component adds the attribute automatically. See [ADR-0002](adr/0002-css-styling-contract.md#light-dom-and-page-resets).

## Reduced motion

The built-in effects run only when the browser matches `prefers-reduced-motion: no-preference`. Controls remain functional with static feedback. Apply the same pattern to [custom styles](adr/0014-reduced-motion.md). For example, give a disclosure indicator a longer transition while keeping its final rotation under component control.

```css
hplus-collapsible::part(indicator) {
  transition: none;
}

@media (prefers-reduced-motion: no-preference) {
  hplus-collapsible::part(indicator) {
    transition: transform 240ms ease-out;
  }
}
```

A preference change can cancel a transition. Update state and focus independently of animation events.

## Built-in base

Every component includes its neutral light base in shadow DOM. No external stylesheet, theme class, React, or Tailwind is required. Defaults are fallbacks at the point of use, not public declarations on `:host`, so a parent theme can flow into every component.

`hplus-field` applies that base to a slotted native input, textarea, or select. These controls remain in light DOM and accept ordinary application CSS. The optional `native.css` provides the same opt-in base without JavaScript and does not style unwrapped inputs. Shadow DOM does not remove browser defaults: the library sets specific properties rather than applying a global reset. See [native fields](NATIVE-FIELDS.md).

```html
<script type="module" src="./browser/index.js"></script>
<form>
  <label for="account">Bank account</label>
  <hplus-iban id="account" name="iban" required></hplus-iban>
</form>
```

The components use system sans text at 14px/20px and 40px base editors at a 16px root. Tags use 12px/16px text, a centered 12px SVG close icon, and a 24px remove button. Root-relative dimensions scale with text size. Their geometry takes cues from shadcn/ui while retaining an independent plain CSS implementation.

## Surface depth

The default Layered finish uses a small shared set of surface roles inspired by the [React Aria Button](https://react-aria.adobe.com/Button) and [TextField](https://react-aria.adobe.com/TextField) examples, inspected on 2026-10-29. Raised controls combine a top highlight, lower edge, inner shading, and a small contact shadow. Editors have an inset shadow; thumbs and popovers have their own elevation. These are independently implemented effects on the existing html+ geometry and semantic colors.

| Public token | Role |
| --- | --- |
| `--plus-shadow-raised` | Toggle buttons, Select surfaces, selected tabs/segments, tags, and secondary actions |
| `--plus-shadow-pressed` | Momentarily pressed Toggle and demo action buttons |
| `--plus-shadow-inset` | Editors, editable compound fields, tab/segmented tracks, and switch/slider tracks |
| `--plus-shadow-thumb` | Switch and slider handles |
| `--plus-shadow-popover` | Selection lists and calendars |

Each token accepts a complete `box-shadow` value, including `none`. They are html+ extensions; the shadcn adapter continues to bridge colors and the base radius. Defaults resolve where they are consumed, so a nested or host-level override wins without `::part`.

Light and dark highlights follow the consuming element's `color-scheme` through `light-dark()`. The bundled `.hp-light` and `.hp-dark` presets set it explicitly, so the demo appearance does not depend on the operating system preference. Set `color-scheme: dark` when supplying a custom dark palette. Actual borders and focus outlines remain independent of decorative shadows; forced-colors mode removes the shadows.

Both demos expose an independent Surface selector. `Layered` uses the built-in defaults; `Flat` applies `.hp-flat` from `themes.css`, setting all five roles to `none`. Changing finish preserves the DOM, edited values, native history, and form entries. The gallery's Theme CSS view includes the exact flat preset.

```css
.flat-form {
  --plus-shadow-raised: none;
  --plus-shadow-pressed: none;
  --plus-shadow-inset: none;
  --plus-shadow-thumb: none;
  --plus-shadow-popover: none;
}

hplus-date-picker {
  --plus-shadow-inset: inset 0 1px 2px rgb(0 0 0 / .12);
}
```

## Semantic theme contract

Token suffixes and roles follow [shadcn/ui's current theming contract](https://ui.shadcn.com/docs/theming), checked on 2026-10-23. Color values are complete CSS colors: hex, RGB, OKLCH, or another supported color syntax, including alpha. Do not wrap them in `hsl()`. Compatibility covers these semantic roles and the radius scale, not pixel-identical component layouts or automatic tracking of future upstream changes.

| Public token | Current role |
| --- | --- |
| `--plus-background`, `--plus-foreground` | Editors, selected tab/segment surfaces, and default component text |
| `--plus-primary`, `--plus-primary-foreground` | Pressed toggles, checked switches, the focused date segment, slider ranges/thumbs, and highlighted rating items |
| `--plus-popover`, `--plus-popover-foreground` | Select, Combobox, Date Picker, and Date Range Picker popup surfaces and text |
| `--plus-secondary`, `--plus-secondary-foreground` | Tag tokens |
| `--plus-muted`, `--plus-muted-foreground` | Tab/segmented tracks, inactive tabs, placeholders, and interval labels |
| `--plus-accent`, `--plus-accent-foreground` | Toggle and remove-button hover; highlighted Select, Combobox, and Listbox options |
| `--plus-destructive` | Invalid controls |
| `--plus-border` | Accordion separators, toolbar borders and separators, popup borders, and recipe borders |
| `--plus-input` | Editor, tag-control, toggle, segmented-control, and rating clear-button borders; unchecked switch tracks |
| `--plus-ring` | Focus borders and keyboard focus outlines |
| `--plus-radius` | Base for the component radius scale |

The complete palette also reserves `--plus-card` / `--plus-card-foreground`, `--plus-chart-1` through `--plus-chart-5`, and the sidebar family: `--plus-sidebar`, `--plus-sidebar-foreground`, `--plus-sidebar-primary`, `--plus-sidebar-primary-foreground`, `--plus-sidebar-accent`, `--plus-sidebar-accent-foreground`, `--plus-sidebar-border`, `--plus-sidebar-ring`. These roles are included in the presets and adapter. The demo shell uses `--plus-card`; current library elements do not yet consume the card, chart, or sidebar roles. There is no promise of an observable change for an element that does not use a role.

Set public tokens on `:root`, a wrapper, or an individual host. More local declarations inherit normally:

```css
.checkout {
  --plus-primary: #166534;
  --plus-primary-foreground: #ffffff;
  --plus-input: #a3a3a3;
  --plus-ring: #15803d;
  --plus-radius: .625rem;
}
.checkout hplus-otp { --plus-radius: 0; }
```

`--plus-radius` defaults to `.625rem`. Derived sizes use the current shadcn factors: `sm` = 0.6, `md` = 0.8, `lg` = 1, `xl` = 1.4, `2xl` = 1.8, `3xl` = 2.2, `4xl` = 2.6. Editors and toggles use `md`; tag tokens and inner tabs/segments use `sm`; tab/segmented tracks use `lg`. Explicit `--plus-radius-sm`, `--plus-radius-md`, and `--plus-radius-lg` override those sizes. The larger sizes are reserved for future consumers. Values derive at the consuming element, so a locally overridden base takes effect without inheriting a stale computed scale from an ancestor. Explicit size overrides are inherited as supplied. Capsule switches and circular thumbs retain their functional shapes; use their parts for a different shape.

Typography and density are html+ extensions: `--plus-font-family`, `--plus-font-size`, `--plus-line-height`, and `--plus-control-height`. The last controls text/numeric editor height, minimum tag-control height, and minimum toggle/tab-list height and horizontal slider control height. Keep these values compatible when changing density. These extensions are not a claim about shadcn's base theme schema. Toolbar adds `--plus-toolbar-gap`, and Atom adds `--plus-atom-gap` and `--plus-atom-icon-size`.

## Color scheme opt-in

Loading `@plus/html`, `@plus/html/native.css` or `@plus/html/themes.css` preserves the page's color scheme. An application that supports both schemes can declare them early in the document head, before stylesheets.

```html
<meta name="color-scheme" content="light dark">
```

Alternatively set `color-scheme: light dark` on `:root` or limit it to a subtree. A fixed dark application can use `dark` alone. The declaration controls browser UI and the choice made by `light-dark()`. Supply the matching colors for your own surfaces and component tokens. This example covers a small form.

```css
.checkout {
  color-scheme: light dark;
  --plus-background: light-dark(#fff, #171717);
  --plus-foreground: light-dark(#171717, #fafafa);
  --plus-input: light-dark(#737373, #a3a3a3);
  --plus-ring: light-dark(#005e50, #8ee8d7);
  background: var(--plus-background);
  color: var(--plus-foreground);
}
```

Check any additional roles your components use. Without explicit tokens, the built-in neutral foreground and background remain in effect. Use [fixed presets](#light-and-dark-presets) to keep a particular appearance even when the system preference changes. See [ADR-0015](adr/0015-color-scheme.md).

## Light and dark presets

The optional [themes.css](../demo/themes.css) defines complete `.hp-light` and `.hp-dark` palettes. After `npm run build`, it is also available as `dist/themes.css`. Apply a class to the document or a nested wrapper. Each preset selects the corresponding browser scheme for native controls in its scope. The application decides when to switch classes.

```html
<link rel="stylesheet" href="./dist/themes.css">
<form class="hp-dark">
  <!-- Labeled html+ controls and ordinary form fields go here. -->
</form>
```

The playground's **Theme CSS** disclosure displays the exact preset file it uses. Both pages' Appearance and Palette pickers change the theme without replacing fields or modifying their values. The independent Palette picker combines either appearance with Neutral, Blue, Green, Orange, Rose, or custom Utility. The four new palettes copy the official shadcn accent overlays at [source revision 4101ec9](https://github.com/shadcn-ui/ui/blob/4101ec98af37e2d812f859e3f540bceafbbc5200/apps/v4/registry/themes.ts), retrieved 2026-10-23, over html+'s existing neutral base. They are a curated selection, not a measured popularity ranking. MIT attribution ships with the browser artifact. Utility retains a smaller radius and now has a dark variant. Apply the appearance and palette classes to the same scope, for example `class="hp-dark hp-blue"`; use both classes again for a nested theme scope. Part-based recipes remain separate examples.

## Optional shadcn adapter

An existing shadcn application can load [shadcn.css](../demo/shadcn.css), also copied to `dist/shadcn.css` at build time. Add `hp-shadcn` to the theme scope or directly to a component. Keep the application's existing light and dark variables unchanged:

```html
<link rel="stylesheet" href="./dist/shadcn.css">
<form class="hp-shadcn">
  <!-- Existing shadcn CSS supplies --background, --primary, --input, etc. -->
  <label for="account">Bank account</label>
  <hplus-iban id="account" name="iban"></hplus-iban>
  <section class="dark">
    <!-- Nested application theme tokens are resolved on each html+ host. -->
  </section>
</form>
```

The adapter maps the same 31 color roles and base `--radius` into private fallback properties. Components resolve **explicit `--plus-*` → adapter value → built-in default**. This preserves inherited as well as local prefixed overrides. A missing application token falls back to the component default. The adapter supplies no palette, font, layout, structural part rules, or public-token declarations; it does not overwrite the host application's variables. Nested `.dark` scopes and generic overrides directly on a component resolve locally. For Native Field, mappings also resolve on the native child so its local application tokens work. The selector lists the current elements and must be extended when the catalog grows.

Only the base radius is bridged. Tailwind's derived `--radius-*` variables can hold ancestor-computed values, so components derive their own scale locally. If an application intentionally customizes an individual size, map it explicitly, for example `--plus-radius-md: var(--radius-md)` on the desired scope. Internal `--_hp-shadcn-*` properties are implementation details, not an override API.

The prefixed presets and adapter are alternative sources of the same palette. Loading a preset on an ancestor creates explicit inherited `--plus-*` values, which intentionally win over generic shadcn tokens inside that scope. Use the adapter with the application's palette, or the prefixed presets with html+ overrides.

## Recipes and public parts

The [recipe definitions](../demo/recipes.ts) are the single source for the gallery's preview CSS and displayed snippets.

| Element | Included variation | Public parts |
| --- | --- | --- |
| `hplus-field` | Underlined native fields | No parts; use `hplus-field > input`, `hplus-field > textarea`, and `hplus-field > select` |
| `hplus-date-range-picker` | Outlined range | Date Picker parts plus `start-field`, `end-field`, `start-input`, `end-input`, `start-label`, `end-label`, `range-start`, `range-end`, `in-range`, `preview-day` |
| `hplus-date-input` | Underlined date | `control`, `segments`, `segment`, `day-segment`, `month-segment`, `year-segment`, `literal` |
| `hplus-date-picker` | Framed calendar | `root`, `control`, `input`, `trigger`, `clear-button`, `positioner`, `content`, `navigation`, `prev-button`, `view-button`, `next-button`, `view`, `day-view`, `month-view`, `year-view`, `grid`, `weekday`, `day`, `selected-day`, `today`, `month`, `year` |
| `hplus-select` | Quiet surface | `root`, `control`, `trigger`, `value-text`, `indicator`, `clear-button`, `positioner`, `content`, `option`, `selected-option`, `option-label`, `option-description`, `option-indicator`, `loading`, `empty` |
| `hplus-combobox` | Underlined search | Select parts plus `input`; `value-text` shows the selected labels with `multiple` |
| `hplus-listbox` | Divided rows | `root`, `content`, `option`, `selected-option`, `option-label`, `option-description`, `option-indicator`, `loading`, `empty` |
| `hplus-slider` | Slim rail | `root`, `value-text`, `control`, `track`, `range`, `thumb` |
| `hplus-range-slider` | Square handles | Slider parts plus `lower-thumb`, `upper-thumb` |
| `hplus-rating` | Outlined score | `root`, `label`, `control`, `item`, `selected-item`, `icon`, `clear-button`, `value-text` |
| `hplus-iban` | Underlined editor with monospaced text | `input` |
| `hplus-bic` | Compact identifier field | `input` |
| `hplus-otp` | Underlined slots over one native editor | `control`, `slots`, `slot`, `filled-slot`, `active-slot`, `selected-slot`, `input` |
| `hplus-duration` | Quiet surface with tabular figures | `input` |
| `hplus-interval` | Compact numeric pair | `control`, `input`, `lower-input`, `upper-input`, `lower-label`, `upper-label`, `separator` |
| `hplus-tags` | Outlined, rounded tokens | `control`, `tokens`, `input`, `tag`, `tag-label`, `remove-button`, `remove-icon` |
| `hplus-switch` | Square track and thumb | `track`, `thumb` |
| `hplus-checkbox` | Outlined check | `root`, `input`, `control`, `indicator`, `label` |
| `hplus-radio-group` | Choice cards | `root`, `option`, `selected-option`, `input`, `control`, `label`, `description` |
| `hplus-toggle-group` | Joined toggles | `root`, `option`, `selected-option`, `label`, `description` |
| `hplus-number-input` | Tabular number | `control`, `input`, `increment-trigger`, `decrement-trigger` |
| `hplus-password-input` | Underlined password | `control`, `input`, `visibility-trigger`, `indicator` |
| `hplus-editable` | Heading | `control`, `preview`, `preview-text`, `edit-icon`, `input`, `actions`, `save-button`, `cancel-button` |
| `hplus-file-upload` | Compact row | `root`, `label`, `dropzone`, `input`, `message`, `trigger`, `list`, `item`, `item-name`, `item-size`, `remove-button`, `remove-icon`, `clear-button`, `status`, `rejection` |
| `hplus-segmented` | Outlined choices with a dark selected option | `control`, `option`, `selected-option` |
| `hplus-toggle` | Pill with a light pressed state | `button` |
| `hplus-accordion` | Boxed disclosure sections | `root`, `item`, `heading`, `trigger`, `label`, `indicator`, `content` |
| `hplus-collapsible` | Boxed disclosure | `root`, `trigger`, `label`, `indicator`, `content` |
| `hplus-progress` | Tall bar | `root`, `value-text`, `track`, `range` |
| `hplus-avatar` | Square image | `root`, `image`, `fallback` |
| `hplus-tabs` | Underlined selected tab | `root`, `list`, `tab`, `selected-tab`, `panels`, `panel` |
| `hplus-toolbar` | Flat row with a lower border | `root` |
| `hplus-atom` | Badge | `root`, `icon`, `label` |

Target a public part directly. Shadow descendants are intentionally not a styling API:

```css
hplus-tags.outlined::part(tag) {
  border: 1px solid var(--plus-border);
  border-radius: 999px;
  background: transparent;
}
```

Toggles expose `:state(pressed)`; Tabs expose `selected-tab` alongside `tab`. Their recipes follow those live states. Accordion and Tabs project author-owned sections; native inputs inside them can use `hplus-field` for the shared base and ordinary application CSS for details. See the [interaction guide](INTERACTIONS.md).

Collapsible reflects its live state in the `open` attribute. Progress exposes `:state(indeterminate)`, `:state(loading)`, and `:state(complete)`; Avatar exposes `:state(idle)`, `:state(loading)`, `:state(loaded)`, and `:state(error)`.

Switches and Checkboxes expose their live checked state through `:state(checked)`; Checkboxes add `:state(indeterminate)`. Use it instead of `[checked]`, which describes the initial default. Editable exposes `:state(editing)` and `:state(empty)`, and File Upload exposes `:state(dragging)` and `:state(filled)`. Segmented choices expose `selected-option` on the currently selected option; it moves when selection changes by pointer, keyboard, assignment, or reset. It is also an `option` part. `::part(option):checked` cannot observe the adjacent private radio input.

Invalid styling waits for the host's `data-touched` attribute; use `[data-touched]:invalid` to match it, as [forms and validation](FORMS.md#when-errors-appear) describes. Stateful styles should preserve visible keyboard focus, disabled states, invalid borders, and readable text. Avoid changing a switch's geometry without adjusting its thumb travel. The default switch keeps its thumb travel in step with its root-relative track dimensions. OTP uses decorative character cells over one real input; it does not introduce multiple editors or automatic submission. Its size and gap tokens keep the native text aligned with the cells. See [formatted fields](FORMATTED-FIELDS.md).

## Verification

The browser suite checks built-in styling without application CSS, typography, tag text/icon alignment, keyboard removal, long labels, 200% root text sizing, and direct overrides. Theme checks cover every element's inherited text, distinct semantic roles, nested and per-host scopes, missing shadcn values, full OKLCH colors, prefixed override precedence, radius scaling and zero radius, light/dark text and focus contrast, forced colors, surface-token inheritance and local overrides, and unchanged edited FormData while switching appearances, palettes, and finishes on mobile. Gallery tests cover all thirty-five recipes, shared displayed source, deep links, and clipboard success/failure. Native Field checks also cover original node identity, native forms and labels, overrides, and styling with JavaScript disabled. The Pages fixture loads presets and adapter from the exported artifact under `/htmlplus/`. CI covers Chromium, Firefox, and WebKit. Physical-device and manual assistive-technology coverage remain open.

Select, Combobox, Date Picker, and Date Range Picker keep their popup in shadow DOM while entering the native top layer. Inherited theme tokens, the shadcn bridge, and public popup parts still apply. Use `--plus-popover` and `--plus-popover-foreground` for its surface and text, and accent tokens for highlighted options. `:state(selected)` and `:state(open)` expose current state. Listbox stays in the page: it uses the background and input border tokens, and its highlight shows only while it has focus or a pointer. See the [selection guide](SELECTION-CONTROLS.md).

Date Picker uses primary tokens for its selected day and accent tokens for calendar hover. `selected-day` and `today` parts expose independent live states. Calendar navigation buttons use the common ring and radius contract. The [Date Picker guide](DATE-PICKER.md) records input and popup behavior.

Date Range Picker shares the calendar base. Primary tokens mark the two selected boundaries; accent tokens fill the selected or previewed span. `range-start`, `range-end`, `in-range`, and `preview-day` expose these states without private DOM selectors. Its Outlined range recipe changes the control surface, popup border, and boundary outline. See the [range guide](DATE-RANGE-PICKER.md).

## Native Button family

Load `dist/native.css` to style actual native buttons with `hp-button`. This optional stylesheet is generated from the same semantic token, radius, shadcn bridge, and surface helpers as the shadow components. Variants, sizes, icon buttons, and a caller-controlled busy indicator are demonstrated in the Button gallery recipe. Native buttons expose no shadow parts: customize them through tokens, classes, and ordinary CSS. They retain submission and reset behavior without JavaScript. `hp-button-group` joins buttons and toggles in a row or column with ordinary selectors, so a class or token on the group can restyle it. See [everyday controls](EVERYDAY-CONTROLS.md#native-buttons).

Checkbox, Radio Group, Number Input, Password Input, and Toggle Group each include a complete built-in neutral base and an individual part-based recipe. Their appearance follows the same Light/Dark and Layered/Flat controls as the existing catalog.
