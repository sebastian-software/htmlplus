# Everyday form controls

Checkbox, Radio Group, Number Input, Password Input, and Toggle Group use the UI SDK behind form-associated custom elements. Editable is one too, built on a native input without the SDK. The optional native Button stylesheet supplies the same theme contract without replacing HTML's button semantics. Progress and Avatar are displays that submit nothing and need no SDK code. [Atom](#atom-icon-and-label) lines up an icon with a label inside any control. All of them have Base and styled examples in the gallery; appearance, palette, and surface depth remain independent.

## Checkbox and table selection

```html
<hplus-checkbox name="notifications" value="email" checked>
  Email notifications
</hplus-checkbox>
<hplus-checkbox id="select-all" indeterminate aria-label="Select all rows"></hplus-checkbox>
```

`.checked` and `.indeterminate` are independent booleans, matching the native checkbox model. `indeterminate` displays a dash and exposes a mixed state to assistive technology. It does not change submission: the configured `value` (default `on`) contributes an entry only while checked. There is no automatic third submitted value.

`checked` and `indeterminate` attributes declare defaults. `.defaultChecked` and `.defaultIndeterminate` expose them; reset restores both. Programmatic state changes are silent. User activation clears the mixed state and toggles the underlying checked state. A mixed checkbox is not automatically a three-step click cycle. `readonly` prevents activation while retaining focus; `required` requires checked, independently of the mixed display.

The playground's header checkbox has no name. The small table controller derives its mixed state from selectable rows and applies a select-all action to those rows. Only selected row IDs appear as repeated `selected` entries. The application owns whether “all” means a page, a filtered result, or a larger collection. The checkbox has no table or record knowledge.

An internal native checkbox provides interaction, focus, and accessible semantics; it is not a second submission owner or a light-DOM proxy.

## Radio Group

```html
<label for="frequency">Notification frequency</label>
<hplus-radio-group id="frequency" name="frequency" value="weekly" required>
  <option value="daily" data-description="A short summary every morning.">Daily</option>
  <option value="weekly" data-description="One digest each Friday.">Weekly</option>
  <option value="instant" disabled>Instant (unavailable)</option>
</hplus-radio-group>
```

`.value` and `.defaultValue` are strings. Only the selected enabled identifier contributes an entry; empty, unknown, or disabled selections contribute none. Direct child options declare identifiers, labels, optional descriptions, and disabled state, with native defaults: a missing `value` uses the text, missing text uses the value as its label, and the first duplicate identifier wins. A disabled or removed selection reports `""` and returns with its option. Updating or reordering options preserves retained interaction nodes.

Arrow keys select and focus an enabled option, wrapping at the boundaries. Left/Right follow the current direction; Up/Down follow document order. Space selects the focused radio. The group defaults to vertical layout; `orientation="horizontal"` lays choices out in a row. `dir="rtl"` is supported. Labels focus the current selection or first enabled option. Required state means an enabled choice must be selected.

Native radio inputs are local to the shadow root; only the host contributes the group's value to its outer form.

## Toggle Group

```html
<hplus-toggle-group name="formats" value='["csv","json"]' multiple aria-label="Export formats">
  <option value="csv">CSV</option>
  <option value="json">JSON</option>
  <option value="xml">XML</option>
</hplus-toggle-group>
```

`.value` and `.defaultValue` are string arrays in both modes; declarative defaults use a JSON array. Without `multiple`, at most the first enabled selection contributes an entry and the active option may be cleared. With `multiple`, each selected enabled identifier contributes a repeated entry under `name`; duplicates are removed and supplied selection order is retained. `required` requires at least one enabled selection.

Toggle Group uses a radio group with checked items in single mode and a group of pressed buttons in multiple mode. Arrow keys move focus without committing selection; Space or Enter activates the focused item. Home/End move focus to the first/last enabled item. Layout defaults to horizontal; `orientation="vertical"` and RTL are supported. Options use the same label, description, and dynamic-update contract as Radio Group.

## Number Input

```html
<label for="seats">Seats</label>
<hplus-number-input id="seats" name="seats" value="3" min="1" max="20" step="1" required></hplus-number-input>
```

`.value` is a canonical numeric string, or an empty string for empty/unparseable text. Assign canonical strings through `.value`, or numbers through `.valueAsNumber`. `.displayValue` and `.input` expose the native editor and its raw localized text. Empty/unparseable text produces `NaN` for `.valueAsNumber`; a partial draft remains visible and blocks submission when invalid. Group separators count as unparseable, so a mistaken decimal mark can never multiply a value. The host contributes one string entry, including an empty string while unanswered.

`locale` controls parsing and formatting, overriding the nearest inherited HTML `lang`, with browser language as fallback. Invalid locale identifiers fall back to `en-US`. FormData uses a decimal point regardless of locale. Dynamic language changes reformat complete values from their previous numeric meaning; invalid drafts stay invalid until edited or replaced. See [Functional locale formatting](LOCALE.md).

`min`, `max`, and `step` are numeric properties and attributes. Bounds default to the safe integer limits; step defaults to one. A step is anchored at an explicit minimum or zero. As with a native field, `step="any"` removes the step constraint; stepping controls then move by one and `.step` reads `1`. Native validity distinguishes missing, unparseable, underflow, overflow, and step-mismatch states. Invalid configuration is a custom error. Typed out-of-range text remains visible and invalid; blur does not clamp it. Step actions stay within bounds. This is a number editor, not a currency or arbitrary-unit parser.

Arrow Up/Down and the +/- buttons use SDK stepping, including a held pointer press. Mouse-wheel changes are disabled. Native input/composition and undo remain with the editor; automatic machine input synchronization and normalized default-value binding are deliberately excluded. Formatting is only applied by explicit value assignment or step actions. Canonical serialization does not rewrite typed text.

`increment-label` and `decrement-label` override the step button names. The actual editor is managed by html+ so deferred synchronization cannot overwrite newer native edits or resets.

## Password Input

```html
<label for="password">Password</label>
<hplus-password-input id="password" name="password" autocomplete="new-password"
  minlength="8" required show-label="Show password" hide-label="Hide password">
</hplus-password-input>
```

The control retains one native editor. `.value`, `.defaultValue`, `.displayValue`, `.input`, `required`, `readonly`, `pattern`, `minlength`, and `maxlength` follow the shared text-field contract. No whitespace or case normalization is applied. Use `autocomplete="new-password"` for a new password; the default is `current-password`. Like a native password field, the value is not stored in session-history form state, so back/forward navigation returns an empty field. Physical-device password-manager integration remains unverified.

`.visible` controls whether the editor displays text. The visibility button is keyboard reachable and has caller-overridable names through `show-label` and `hide-label`. Visibility changes preserve the selected range and do not emit value input/change events. User visibility changes emit `visibilitychange` with `{ visible }` on the host. The event neither bubbles nor crosses shadow roots, so it cannot reach `document` listeners for the Page Visibility event of the same name; listen on the host. Reset, restoration, and successful form submission hide the password; a submission blocked by validation does not hide it. Disconnection removes the outer-form listener.

The playground uses a fictional password. Its value is intentionally shown in the FormData inspector; masking the editor does not change its submitted value. Remote verification, password policy, strength estimation, and authentication belong to the application.

## Editable

```html
<label for="title">Document title</label>
<hplus-editable id="title" name="title" value="Quarterly report" maxlength="60" required></hplus-editable>
```

Editable shows its text as a button until someone edits it, then switches to a native text input in the same place, with save and cancel buttons. Use an ordinary input where editing is the main task; this element suits a page that is mostly read.

`.value`, `.defaultValue`, `.displayValue`, `.input`, `name`, `required`, `readonly`, `disabled`, `pattern`, `minlength`, `maxlength`, and `placeholder` follow the shared text-field contract. The form always has the text that is on screen: `.value` and FormData follow typing, and canceling puts the earlier text back.

| Attribute | Property | Values |
| --- | --- | --- |
| `submit-mode` | `submitMode` | `both` (default): Enter and leaving the field save. `enter`: Enter saves and leaving cancels. `blur`: leaving saves and Enter does nothing. `none`: only the save button saves, and leaving cancels. |
| `activation-mode` | `activationMode` | `click` (default), `dblclick`, or `focus`: the pointer gesture or focus that starts editing |

- **Keyboard:** Enter or Space on the preview starts editing in every activation mode, and the text is selected. Escape cancels. Focus returns to the preview after saving or canceling. Enter never submits the form from this field, unlike the other text fields.
- **Leaving the field** means that focus moves elsewhere on the page. Switching to another window keeps the edit open.
- **With `focus`**, returning to the preview after an edit doesn't reopen the editor.

`edit()`, `commit()`, and `cancel()` do the same as the user actions, including their events. `.editing` is read-only. Assigning `.value` during an edit is silent, and canceling still returns to the text from before the edit.

- **`input`** fires per edit, and once more if canceling changes the text back.
- **`change`** fires once when an edit is saved with different text.
- **`editingchange`** fires when a user action or one of these methods starts or ends an edit, with `detail.editing` and `detail.reason` (`edit`, `commit`, or `cancel`). It bubbles and is composed.

Saving doesn't wait for valid text: an invalid value returns to the preview, is marked there, and blocks form submission. Form reset and state restoration return to the preview without events. So does setting `disabled` or `readonly` during an edit, which keeps the typed text. A read-only preview stays focusable but doesn't open.

`:state(editing)` and `:state(empty)` expose the current state for CSS. The interface labels and validation messages are English and can be replaced through `i18n`; [forms and validation](FORMS.md#replace-the-english-messages) lists the keys. Editing is single-line and plain text.

## Native buttons

```html
<link rel="stylesheet" href="./dist/native.css">
<button class="hp-button" type="submit" name="action" value="save">Save</button>
<button class="hp-button" data-variant="outline" type="reset">Reset</button>
<button class="hp-button" data-variant="ghost" data-size="icon"
  aria-label="Add item" type="button">+</button>
```

`hp-button` styles actual native buttons. Variants are the default primary style, `secondary`, `outline`, `ghost`, and `destructive`. Sizes are the default, `sm`, `lg`, and `icon`. Use `aria-busy="true"` for a loading indicator; it does not prevent activation. The application must set `disabled` when activation should be blocked. Navigation can use a real anchor with the same class; `aria-disabled` does not disable an anchor.

The stylesheet uses `--plus-*`, the shadcn bridge, and the shared shadow roles. It is generated from the same TypeScript token helpers as the custom elements and needs no JavaScript at runtime. Standard submitter name/value, native validation, `form*` overrides, reset, and external `form` association stay with the browser. `new FormData(form)` has no activated submitter; use `new FormData(form, event.submitter)` when capturing a submit event and its action value. The Button gallery demonstrates that distinction.

## Button Group

```html
<div class="hp-button-group" role="group" aria-label="Order actions">
  <button class="hp-button" data-variant="outline" type="submit">Save</button>
  <button class="hp-button" data-variant="outline" type="submit" name="copy" value="1">Save a copy</button>
  <hplus-toggle name="pinned" value="yes">Pin</hplus-toggle>
</div>
```

`hp-button-group` is a class in `native.css`, not an element. It joins its direct `.hp-button` and `<hplus-toggle>` children: inner corners become square, neighboring borders overlap, and filled buttons get a thin divider. A hovered, pressed, or focused control rises above its neighbors, so its outline stays visible. Logical properties mirror the row in RTL. Add `data-orientation="vertical"` for a column whose controls share the widest one's width.

The class is presentation only. Supply `role="group"` and a name where the grouping carries meaning. Every control keeps its own Tab stop, submission, and disabled state; there are no arrow keys. For a choice between options, use [Toggle Group](#toggle-group) or `hplus-segmented`. A group doesn't wrap, so keep rows short on narrow screens or use a column.

## Progress

```html
<span id="upload">Uploading photos</span>
<hplus-progress value="64" show-value aria-labelledby="upload"></hplus-progress>
<hplus-progress aria-label="Preparing the archive"></hplus-progress>
```

`.value` is a number or `null`. Without a `value` attribute, or with one that isn't a number, the amount is unknown and the bar is indeterminate. The attribute and the property always match. Reading `.value` returns it limited to `min` (default 0) and `max` (default 100). Assigning `NaN` or an infinite number throws a `TypeError`, so check a computed ratio first. An empty range, such as 0 of 0 files, counts as complete.

The shadow element with `role="progressbar"` exposes the value, its bounds, and the localized percentage as its value text. `show-value` displays the same text. The percentage is rounded down, so 100% always means finished. `locale` sets the format, falling back to the inherited `lang`; see [locale formatting](LOCALE.md). Name the bar with `aria-label` or `aria-labelledby`. The default name "Progress" and the indeterminate text "In progress" can be replaced through [`i18n`](FORMS.md#replace-the-english-messages).

`orientation="vertical"` fills the bar from the bottom. `:state(indeterminate)`, `:state(loading)`, and `:state(complete)` expose the current state to page CSS. The indeterminate motion stops under `prefers-reduced-motion`. Progress emits no events, submits nothing, and isn't a live region: announce important milestones in your own status element. Use a native `<meter>` for a measurement such as disk usage.

Parts: `root`, `value-text`, `track`, and `range`.

## Avatar

```html
<hplus-avatar src="/people/ada.jpg" alt="Ada Lovelace" fallback="AL"></hplus-avatar>
<hplus-avatar src="/people/ada.jpg" alt=""><svg slot="fallback" aria-hidden="true">…</svg></hplus-avatar>
```

The fallback shows while there is no source, the image is loading, or it failed. An image that is already cached appears immediately. Every new `src` starts from the fallback, so an earlier person's picture never appears beside a new name. Set `fallback` to short text such as initials, or slot your own content with `slot="fallback"`.

`alt` names the avatar in every state. Use `alt=""` where the name is already beside it; the avatar is then decorative and the fallback is hidden from assistive technology. If `alt` is missing, the `fallback` text is the name.

`loading`, `referrerpolicy`, and `crossorigin` work as on `<img>`, with the properties `.loading`, `.referrerPolicy`, and `.crossOrigin`. The host dispatches `load` and `error`, which don't bubble, like the image's own events. The read-only `.status` is `idle`, `loading`, `loaded`, or `error`, also available as `:state(loaded)` and so on. Assigning a failed `src` again retries it.

Set `width`, `height`, and `border-radius` on the host; the default is a 40px circle. Parts: `root`, `image`, and `fallback`. The `image` part exists only while there is a source.

## Atom: icon and label

```html
<button class="hp-button" type="button">
  <hplus-atom><svg slot="icon" viewBox="0 0 24 24">…</svg>Save</hplus-atom>
</button>
<hplus-toggle aria-label="Bold">
  <hplus-atom><svg slot="icon" viewBox="0 0 24 24">…</svg></hplus-atom>
</hplus-toggle>
<hplus-atom label="Approved" placement="end"><svg slot="icon" viewBox="0 0 24 24">…</svg></hplus-atom>
```

`hplus-atom` arranges one icon and one line of text. It inherits font and color, so it takes on the button, tab, or sentence around it. It has no interaction, no value, and no form entry.

- **Content:** the icon goes into `slot="icon"`. The label is the default content, or the `label` attribute when there is none.
- **No leftover gap:** without an icon or without a label, the other part stands alone. `:state(icon-only)` and `:state(label-only)` match those cases.
- **`placement`:** `start` (default), `end`, `top`, or `bottom`. `start` and `end` follow the text direction.
- **Alignment:** the label sits on the surrounding baseline, and an icon of any size is centered on that line.
- **Truncation:** a label that doesn't fit ends in an ellipsis on one line, and the icon keeps its size. Limit the width on the atom or its container.
- **Size:** `--plus-atom-icon-size` sizes a slotted `svg` or `img` and defaults to about the text height. `--plus-atom-gap` defaults to `0.5em`. Icons of other kinds, such as icon fonts, keep their own size.

Parts are `root`, `icon`, and `label`.

**Accessible names:** the icon is hidden from assistive technology beside a label. An icon on its own needs a name. Inside a control, name the control, as the Toggle above does. For a standalone icon, set `aria-label` on the atom, which then becomes one image. An SVG with its own `<title>` also works.

## Shared contract and evidence

All six form-associated hosts support name/form association, external labels, disabled fieldsets, native validation, persistent custom errors, defaults/reset, silent property assignment, and state-restoration callbacks. User value changes emit one bubbling, composed input/change pair for checkbox and group changes. Native text input events remain native; step actions emit one pair for each changed value. All internal interaction controls remain in shadow DOM and do not duplicate outer form entries.

`test/everyday-controls.spec.mjs` checks table aggregation, independent mixed/checked submission, keyboard groups, disabled/dynamic options, localized numeric values, undo, password selection and visibility, outer forms, reset/reconnects, Light/Dark, surfaces, mobile, text scaling, and native buttons without JavaScript. `test/editable.spec.mjs` checks Editable's modes, buttons, events, composition input, validation, labels, reset, replaced strings, and axe rules. `test/companion-elements.spec.mjs` checks Progress and Avatar, `test/atom.spec.mjs` checks Atom, and `test/built-in-styles.spec.mjs` checks Button Group. Real browser-history restoration, physical touch devices, password managers, and manual assistive-technology checks remain separate evidence gaps. Full message-framework integration remains planned.

Files have their own element, [File Upload](FILE-UPLOAD.md). Deferred components are tracked separately: [Color Picker](https://github.com/sebastian-software/htmlplus/issues/3), and [Tree View](https://github.com/sebastian-software/htmlplus/issues/4).
