# Toggle, Accordion, Tabs, Collapsible, and Toolbar

Toggle, Accordion, and Tabs use the Vercel UI SDK. Collapsible is a native button and Toolbar only moves focus, so neither needs SDK code. Their public surface is ordinary custom elements and DOM events. Import `@plus/html` to register the catalog or load one entry, such as `@plus/html/tabs`.

## Toggle: a form field with a pressed state

```html
<form>
  <hplus-toggle name="priority" value="yes">Priority handling</hplus-toggle>
  <button>Submit</button>
</form>
```

The shadow control is a native `type="button"` with `aria-pressed`. Enter, Space, clicking the button, an external label, and `host.click()` activate it. Activating it does not submit the form. Keep its visible label stable between states.

- `.pressed` is the current boolean state. The `pressed` attribute and `.defaultPressed` declare the reset default. Changing a default after user/programmatic editing does not overwrite the current state.
- `.value` is the submitted string, defaulting to `on`. A named pressed toggle contributes that value once; an unpressed toggle contributes no entry.
- `name`, `form`, `disabled`, `required`, disabled fieldsets, reset, labels, and explicit custom validity follow the form-associated host contract. `required` requires the pressed state. Explicit custom errors persist until cleared.
- User activation emits one bubbling, composed `input` event followed by one `change` event on the host. Assignments, reset, and restoration do not emit user events.
- The public part is `button`; `:state(pressed)` exposes the current state. The default attribute `[pressed]` describes a default, not a styling hook for the live state.

This is a pressed button, while `hplus-switch` represents an on/off setting with switch semantics.

## Shared section markup

Accordion and Tabs accept direct light-DOM `<section>` children. Give each a unique, nonempty `data-value` and a readable `data-label`. The label defaults to the value. `data-disabled` prevents activating that section through its header/tab; it does not disable its contained fields. The component manages the sections' slot names. Their content stays in its original DOM and form.

Dynamic additions, removals, ordering, labels, values, and disabled states are observed. The first section for a duplicate value participates in navigation; missing/duplicate-value sections remain visible as unmanaged fallback content. Avoid these malformed configurations. The original inputs are never cloned or rebuilt.

Neither component is form-associated. A host `name` does not submit section identifiers. Panel visibility does not disable or omit its fields. A form reset restores the fields through their native/form-associated mechanisms and leaves view state in place. Set `.value` when the application wants to reset the visible section as well.

## Accordion: disclosure sections

```html
<hplus-accordion value='["delivery"]'>
  <section data-value="delivery" data-label="Delivery">
    <label>Delivery note <input name="delivery_note" value="Ring the bell"></label>
  </section>
  <section data-value="gift" data-label="Gift">
    <label>Gift message <input name="gift_message" value="Enjoy your gift!"></label>
  </section>
</hplus-accordion>
```

`.value` is an array of expanded identifiers. The `value` attribute accepts a JSON string array and updates current view state when changed. Unknown identifiers and duplicates are removed. One section can open by default; add `multiple` to allow several. Every section can close, including the last open section. The initial default without `value` is all closed.

Headings contain native buttons linked to their content regions inside one shadow root. Enter/Space expand or collapse; Up/Down and Home/End move header focus, skipping disabled headers. `heading-level` controls the heading's accessible level from 1 through 6, defaulting to 3. `disabled` prevents header activation without disabling the content's fields. Programmatic `.value` assignment can reveal disabled sections.

User changes emit `valuechange`, a bubbling, composed `CustomEvent` whose `detail.value` is a new string array. Programmatic changes do not emit it. `multiple`, `disabled`, and `.value` are properties; their corresponding attributes can also be changed declaratively.

Parts: `root`, `item`, `heading`, `trigger`, `label`, `indicator`, and `content`.

## Tabs: one visible panel

```html
<hplus-tabs value="profile" aria-label="Contact details">
  <section data-value="profile" data-label="Profile">
    <label>Display name <input name="display_name" value="Ada Lovelace"></label>
  </section>
  <section data-value="receipts" data-label="Receipts">
    <label>Receipt email <input name="receipt_email" type="email" value="ada@example.test"></label>
  </section>
</hplus-tabs>
```

`.value` is the selected identifier; changing the `value` attribute updates it. An unknown/missing selection falls back to the first enabled section, then the first section if all are disabled. An empty component has an empty string value. Programmatic selection can reveal a disabled section. `disabled` prevents tab activation and does not disable contained fields.

One enabled tab is always reachable with the Tab key: the selected tab, or the first enabled one while the selected tab is disabled. Disabling the selected tab keeps its panel visible; removing it selects the first enabled section.

The tablist uses the host's `aria-label`, defaulting to "Sections". Give it an appropriate name. Tabs and panels reference each other within the shadow root; the selected tab exposes the extra `selected-tab` part.

- Horizontal Left/Right and Home/End move through enabled tabs. `dir="rtl"` reverses horizontal arrow direction.
- `orientation="vertical"` uses Up/Down. `.orientation` exposes the same setting.
- Automatic activation selects on keyboard navigation. `activation-mode="manual"` moves focus first and selects with Enter/Space or click. `.activationMode` exposes the same setting.
- Selected panels are keyboard reachable; their ordinary controls retain their natural tab order.
- User selection emits `valuechange` with `detail.value` as a string. Assignments and automatic invalid-field revelation do not emit user events.

Parts: `root`, `list`, `tab`, `selected-tab`, `panels`, and `panel`.

## Collapsible: one disclosure

```html
<hplus-collapsible label="Add a gift message">
  <label>Gift message <input name="gift_message" maxlength="80" required></label>
</hplus-collapsible>
```

Use Collapsible for a single optional or advanced section. Accordion coordinates several sections. A native `<details>` is enough around content without fields: Collapsible adds the revealed invalid field, preserved editor history, and the shared theme.

- `open` is the live state, as on `<details>`: the attribute and `.open` always match, so page CSS can use `hplus-collapsible[open]`.
- `label` sets the trigger's text and defaults to "Details". For richer content, slot phrasing content such as an icon and text with `slot="trigger"`; it replaces the label. Don't slot links or buttons there, because the trigger is itself a button.
- `disabled` prevents the trigger from opening or closing the section. It doesn't disable the contained fields, and `.open` still works.
- The trigger is a native button with `aria-expanded` and `aria-controls`. Enter, Space, and click toggle it, and the host's `.focus()` focuses it.
- User changes emit `openchange`, a bubbling, composed `CustomEvent` with `detail.open`. Assignments and automatic invalid-field revelation don't emit it. With nested Collapsibles, check `event.target`.

Collapsible isn't form-associated. Its content stays in its original DOM and form, and a closed section's fields keep submitting. The trigger's label should describe the content, because a closed section can hold the field that blocks a submission.

Parts: `root`, `trigger`, `label`, `indicator`, and `content`.

## Toolbar: one Tab stop for a row of controls

```html
<hplus-toolbar aria-label="Text formatting">
  <button type="button">Undo</button>
  <button type="button">Redo</button>
  <hr aria-orientation="vertical">
  <hplus-toggle name="bold">Bold</hplus-toggle>
  <hplus-toggle name="italic">Italic</hplus-toggle>
</hplus-toolbar>
```

`hplus-toolbar` groups controls that stay in light DOM, native ones and `hplus-*` elements alike. They keep their own semantics, values, events, and form entries. The toolbar itself is not a form control.

The whole row is one Tab stop. Tab enters at the control used last, and Tab again leaves the toolbar.

- Arrow Left and Arrow Right move between controls and wrap around. `dir="rtl"` mirrors them. Home and End reach the first and last control.
- `orientation="vertical"` uses Arrow Up and Arrow Down instead. `.orientation` exposes the same setting.
- Disabled, hidden, and inert controls are skipped. Controls can be added, removed, disabled, or hidden at any time. If the current control becomes unavailable, the Tab stop moves to a nearby one.
- `disabled` makes the whole content inert: nothing in it takes focus, clicks, or keys. It does not change form entries, unlike a disabled fieldset.
- Name it with `aria-label` or `aria-labelledby`.
- `.focus()` focuses the current Tab stop.

### Controls that use the arrow keys

Some controls need the same keys, and they come first:

- A text editor keeps the arrow keys until the caret reaches its edge. Home and End always stay with the editor.
- An open select, menu button, or date picker keeps its keys until it closes.
- Segments of a [Date Input](DATE-INPUT.md) move within the field first; the outer segments hand over to the toolbar.
- Toggle Group, Slider, a native number input, and similar controls use the arrow keys themselves. Tab moves past them: leaving such a control with Tab makes the next control the toolbar's Tab stop, so everything behind it stays reachable.

Avoid placing more than one control of the last kind in a toolbar. Popovers, dialogs, menus, listboxes, and nested toolbars inside the element are not part of the row.

The toolbar manages the `tabindex` attribute of its controls and restores the original when a control leaves. To make another element part of the row, give it `tabindex="0"`.

The part is `root`, `--plus-toolbar-gap` sets the space between controls, and slotted `<hr>` elements become separators. Set `aria-orientation="vertical"` on a separator in a horizontal toolbar, because an `<hr>` is horizontal by default.

## Validation, styling, and evidence

Inactive section wrappers retain native editor layout boxes while collapsing to zero block size, clipping their contents, and hiding their visibility. They are inert, so their descendants cannot receive focus or appear as interactive accessibility content. This preserves Firefox undo history across section changes without cloning editors or rewriting values. Fields in closed sections continue to contribute their values and constraints. [ADR-0003](adr/0003-specialized-native-inputs.md) records why the hiding styles do not use `display: none`.

Native interactive validation reveals the first invalid field's section before the browser focuses it, including nested Tabs, Accordion, and Collapsible and form-associated custom fields. If other invalid fields remain in hidden sibling sections during the same validation task, their native validation UI is suppressed to avoid invisible focus targets; the fields remain invalid and continue to block submission. The next validation attempt can reveal them after the earlier field is fixed. Checking validity with `checkValidity()` fires the same `invalid` events, so it reveals sections too. Programmatically closing a section that contains focus returns focus to its header, tab, or trigger when available.

All five elements include a neutral base, inherited `--plus-*` tokens, and deliberate CSS parts. The styling gallery includes Pill, Boxed, Underline, and Flat variations with the exact CSS used by their previews. The examples' labels and native inputs are application content: style them with ordinary CSS, as demonstrated by `.native-field` in [demo/styles.css](../demo/styles.css). They are not private shadow editors or component parts.

The [browser checks](../test/interactions.spec.mjs) cover keyboard modes, RTL, vertical tabs, actual FormData, defaults/errors/labels, fieldset disabling, nested invalid fields, multiple invalid panels, native undo, dynamic sections, cleanup/reconnection, built-in styles, text scaling, and mobile recipe layout. The [Collapsible checks](../test/companion-elements.spec.mjs) cover its keyboard use, focus return, invalid-field revelation, and axe rules. The [Toolbar checks](../test/toolbar.spec.mjs) cover the Tab stop, both axes, RTL, unavailable and changing controls, and controls that keep their arrow keys. CI covers Chromium, Firefox, and WebKit. Screen-reader usability, physical touch devices, and real browser history restoration remain separate evidence tasks.

Slider, Range Slider, and Rating use the same SDK/ElementInternals boundary. See [numeric choices](NUMERIC-CHOICES.md) for their value, event, label, and styling contracts.
