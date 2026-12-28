# Changelog

User-visible changes to html+. No package has been published yet, so everything is unreleased and element APIs may still change. Earlier history is in the Git log.

## Unreleased

### Added

- `<hplus-listbox>`, an always visible list with one or several selected options, vertical or horizontal.
- `multiple` on Select and Combobox. `.values` holds all selected identifiers, and each one submits its own entry.
- Options as data on Select, Combobox, and Listbox: `.items`, with `.renderItem` for custom content.
- `virtual` for lists with thousands of options, and `loading`, `hasMore`, and a `loadmore` event for options that arrive in pages. See the [selection guide](docs/SELECTION-CONTROLS.md).
- `data-description` on the options of Select and Combobox.
- `hplus-file-upload`: a native file picker and dropzone that submits real `File` entries, with `accept`, count, and size rules, a `filereject` event, and `formatFileSize`. See the [File Upload guide](docs/FILE-UPLOAD.md).
- `hplus-editable`: text that switches to a native input in place, with save and cancel, `submit-mode`, `activation-mode`, and an `editingchange` event. See [Editable](docs/EVERYDAY-CONTROLS.md#editable).
- One import per element, such as `@plus/html/iban`, that registers just that element. `@plus/html` registers all of them, and every entry is safe to import during server rendering.
- A packable npm structure with separate modules for bundlers, a prebuilt `browser/` folder, and JSX types for React 19 in `@plus/html/react`.
- [Element sizes](docs/SIZES.md), generated per element.
- Project site at the root of the Pages deployment. The playground and styling gallery moved to `/demo/`.
- Generated [element reference](docs/ELEMENTS.md) and `custom-elements.json` manifest.
- `hplus-collapsible`, one disclosure that opens itself when a field inside it is invalid. See the [interaction guide](docs/INTERACTIONS.md#collapsible-one-disclosure).
- `hplus-progress`, with an indeterminate state, a vertical orientation, and a localized percentage. See [everyday controls](docs/EVERYDAY-CONTROLS.md#progress).
- `hplus-avatar`, with a named fallback while its image is missing, loading, or broken. See [everyday controls](docs/EVERYDAY-CONTROLS.md#avatar).
- `hp-button-group` in `native.css`, which joins native buttons and toggles in a row or column. See [everyday controls](docs/EVERYDAY-CONTROLS.md#button-group).
- [Date Input](docs/DATE-INPUT.md) (`hplus-date-input`), which edits a date in day, month, and year segments in the locale's order. It submits the same ISO value as Date Picker.
- [Toolbar](docs/INTERACTIONS.md#toolbar-one-tab-stop-for-a-row-of-controls) (`hplus-toolbar`), which makes a row of native and html+ controls one Tab stop with arrow-key navigation.
- [Atom](docs/EVERYDAY-CONTROLS.md#atom-icon-and-label) (`hplus-atom`), which lines up an icon and a label and leaves no gap when one is missing.
- An `i18n` property on Date Input, Select, Combobox, Listbox, and Tags that replaces their built-in English strings. See [forms and validation](docs/FORMS.md#replace-the-english-messages).
- Apache License 2.0.
- `CONTRIBUTING.md`, `SECURITY.md`, and a [forms and validation guide](docs/FORMS.md).

### Fixed

- [Native styles after a page reset](docs/STYLING.md#light-dom-and-page-resets) preserve Toolbar separator margins and Atom image sizing. Bundlers can retain stylesheet imports for their side effects.

- The Accordion arrow now follows the expanded state of its trigger. Previously it stayed closed when its section opened.

- In WebKit on Linux, controls lost their content after a failed submission or `reportValidity()`: the value text of Select, the text or icons of Editable, File Upload, Rating, Toggle, and Toggle Group, and all of Switch. Segmented, Radio Group, and Toggle Group also disappeared when no option was enabled.
- Tabs skip disabled tabs with the arrow keys, Home, and End. Before, focus stopped at a disabled tab, which could leave no tab reachable with the Tab key.

### Changed

- Components start with static feedback and enable effects only when motion is allowed. The playground leaves unrelated transitions alone. See [reduced motion](docs/STYLING.md#reduced-motion).
- The package is now `@plus/html`. Update imports from `htmlplus` to `@plus/html` and keep the same subpaths and element names.
- Public CSS properties now share the `--plus-` prefix with `@plus/css`. Rename `--hp-*` declarations and references, including JavaScript property access. There are no legacy aliases. Classes such as `.hp-button` keep their names. See the [migration guide](docs/STYLING.md#shared-tokens-with-css-plus).

- Installing and building html+ needs Node.js 24 or later, like the Naos 2.0 packages it depends on.
- Moving the highlight in Select and Combobox updates only the two rows involved instead of the whole list.
- Components are compiled with the published Naos 2.0 packages. Its runtime adds about 1.6 KB gzipped to the smallest entries; see [element sizes](docs/SIZES.md).
- Tabs, Accordion, Radio Group, and Toggle Group update only the shadow nodes that a change affects.
- HTML+ now authors its custom elements in Naos TSX. Related controls share compiled templates, including the native text editors and the choice fields.

- Migrated all fifteen Zag-backed elements to Vercel UI SDK core, the interaction dependency shared with Naos. Individual imports and native form submission remain available.

- Elements use the `hplus-` prefix instead of `h6-`, such as `<hplus-select>`, and classes use `HPlus` instead of `H6`, such as `HPlusSelect`. There are no aliases for the old names.
- Assigning the value a focused editor already holds no longer rewrites its text, so controlled frameworks keep the caret, undo, and drafts.
- Modules no longer expose unregistered classes at `dist/src/<name>.js` as an API. Import `@plus/html/<name>`.
- Enter in a text editor now submits the form like a native field.
- Number Input no longer accepts group separators; they produce an invalid draft.
- `aria-invalid` and error styling now appear on every control only after a blur or a failed submission.
- `<option>` handling is the same on Select, Combobox, Segmented, Radio Group, and Toggle Group. A selection whose option is disabled or removed returns if the option comes back.
- IBAN and BIC format errors report `patternMismatch`; Duration bounds report `rangeUnderflow` and `rangeOverflow`.
- Host `change` events are composed on every control. Password Input's `visibilitychange` no longer bubbles.
- Browser modules are minified.
- Select and Combobox each load only their own Zag machine, about 5 KB gzipped less each.
- Select, Combobox, Date Picker, and Date Range Picker place their popups with CSS anchor positioning instead of Floating UI. The prebuilt `browser/` modules no longer include Floating UI, about 9.5 KB gzipped less each.

### Fixed

- With Zag 1.47, the Password Input visibility button toggled twice on keyboard activation in Firefox, so the password stayed hidden.
- With Zag 1.47, Combobox announced "no results" twice. Its own empty state is now the only one, and the option count is announced as "1 option" or "3 options".
- Number Input erased a value containing a separator on blur, and could read `1,5` as `15`.
- An unusable inherited `lang` disabled date fields and blocked their form.
- Password Input kept its plaintext in session history.
- Properties set before an element upgraded were ignored or inconsistent.
- Accessible names could include option text or go stale after a label changed.
- `step="any"` disabled Number Input and Slider.
- Date fields corrupted values in the `te` and `ky` locales on WebKit.
- Assigning `null` or a number to `.value` could throw or produce the text `NULL`.
- IBAN accepted check digits outside 02–98, and `maxlength` on IBAN blocked valid input.
