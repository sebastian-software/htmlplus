# Select, Combobox, and Listbox

`hplus-select`, `hplus-combobox`, and `hplus-listbox` choose one or several identifiers from supplied options. Select and Combobox show the options in a popup, and Combobox adds an editable query over their labels. Listbox keeps them visible in the page. All three are form-associated and share one engine built on the UI SDK. Applications own the options and any remote requests.

```html
<label for="shipping">Shipping method</label>
<hplus-select id="shipping" name="shipping" value="standard" required>
  <option value="economy">Economy</option>
  <option value="standard">Standard</option>
  <option value="express">Express</option>
</hplus-select>

<label for="destination">Destination country</label>
<hplus-combobox id="destination" name="country" value="DE" required>
  <option value="AT">Austria</option>
  <option value="DE">Germany</option>
  <option value="NL">Netherlands</option>
</hplus-combobox>

<label for="days">Pickup days</label>
<hplus-listbox id="days" name="day" value='["tue","thu"]' multiple>
  <option value="mon">Monday</option>
  <option value="tue">Tuesday</option>
  <option value="thu">Thursday</option>
</hplus-listbox>
```

## Values, queries, and options

- `.value` is the selected identifier or `""` while unanswered. Only an enabled, known identifier contributes a form entry. Empty or unknown selections contribute none. Labels and queries are never submitted in its place.
- `.defaultValue` reflects the `value` attribute. Changing the attribute updates the current value until user interaction or property assignment makes it dirty. Reset restores the declared default. No option is automatically selected merely because it is first.
- Combobox `.query` exposes its editor text separately. User editing immediately clears the previous selection, even when undo later restores the old label or the text exactly matches another option. Choose an option to establish a selection again. Programmatic `.query` changes clear a selection when the text differs from its label.
- User queries filter labels using a trimmed, case-insensitive substring match. Opening with the arrow button or keyboard shows the full supplied collection. Custom submitted text, option groups, and remote fetching are not supported.
- Direct `<option>` children follow native defaults: a missing `value` uses the text, missing text uses the value as its label, and the first duplicate identifier wins. An empty identifier is not selectable. Options can be added, removed, relabeled, reordered, and disabled. While the selected option is disabled or absent, `.value` is `""` and no entry is submitted, but the selection is kept and returns silently with its option. A Combobox query remains editable; editing it does discard a single selection. A `data-description` attribute adds a second line. Segmented, Radio Group, and Toggle Group share this policy.
- The visible Clear button returns to unanswered. `.clear()` does the same programmatically. Unknown property values produce no entry; a matching option supplied later can resolve that identifier.

## Multiple selection

`multiple` lets a person select any number of options:

- `.values` holds every selected identifier in the order of selection, and `.value` the first one. Assigning `.value` selects just that identifier.
- The `value` attribute takes a JSON array, such as `value='["tue","thu"]'`, or one plain identifier. `.defaultValues` reads and writes the same default.
- Each selected identifier submits its own entry under the field's `name`, so `formData.getAll("day")` returns them all. `required` needs at least one.
- Choosing an option toggles it and emits one `input`/`change` pair. The popup of Select and Combobox stays open.
- Select shows the labels separated by commas. Combobox shows them beside the editor. There, editing the query keeps the selection, and choosing an option clears the query.

Without `multiple`, `.values` holds at most one identifier and everything else works as described above.

## Options as data

Assign `.items` instead of writing `<option>` children:

```js
const people = document.querySelector("hplus-combobox");
people.items = [
  { value: "u1", label: "Ada", description: "Engineering", team: "blue" },
  { value: "u2", label: "Grace", disabled: true },
];
people.renderItem = person => {
  const row = document.createElement("span");
  row.append(person.label, createTeamBadge(person.team));
  return row;
};
```

- An item needs a `value`. `label` defaults to it; `description` and `disabled` are optional. Items without a value and later duplicates are skipped.
- `.items` replaces the children until it is set to `null`. Assign a new array to change the options; changes inside the assigned array have no effect.
- `.renderItem` draws the content of an option. It receives your own item object and returns a node or a string. A string is always shown as text, never parsed as HTML. If you build a node with `innerHTML`, escaping its data is up to you.
- Rendered content lives in the element's shadow root, so page stylesheets don't reach it. Use inline styles or inherited custom properties. It must not contain interactive elements. `label` stays necessary for search and typeahead, and names an option whose content has no text.

TypeScript types are exported as `OptionItem` and `RenderItem`.

## Long lists

By default, every option has a row, which suits lists of up to a few hundred. For thousands, add `virtual`:

```html
<hplus-select name="city" virtual></hplus-select>
```

The list then keeps only the rows near its visible part, reuses them while scrolling, and measures them, so descriptions and wrapped labels may give them different heights. The scroll height, typeahead, arrow keys, Home/End, and PageUp/PageDown still cover every option, and `aria-setsize`/`aria-posinset` report the real numbers. The browser's find-in-page only sees the rows present. The windowing code is a separate module of about 7 KB gzipped that loads with the first virtual list. Set `virtual` from the start rather than switching it while someone scrolls.

Pair `virtual` with `.items`: thousands of `<option>` children would be elements themselves.

## Loading more options

Set `hasMore` (`has-more` in HTML) while there are further options. `loadmore` fires when a person comes near the end of the list. It bubbles, and `event.detail.loadedCount` is the number of options so far:

```js
people.hasMore = true;
people.addEventListener("loadmore", async event => {
  people.loading = true;
  try {
    const page = await loadPeople(event.detail.loadedCount);
    people.items = [...people.items, ...page.items];
    people.hasMore = page.hasMore;
  } finally {
    people.loading = false;
  }
});
```

- The event fires once per set of options, and never while `loading` is set. An empty list with `hasMore` asks for its first page once it is visible. If a request fails, scrolling further asks again.
- `loading` shows and announces a status row. It doesn't disable the field.
- Arrow keys stop at the last loaded option instead of wrapping while `hasMore` is set.
- A selection only counts while its option is present. If a value can be selected before its page has loaded, include its item in `.items` from the start.
- Combobox filters the options it has. While few of them match, the end of the list is near, so further pages are requested until the matches fill the view or `hasMore` is off. To search on the server instead, replace `.items` from an `input` listener and keep selected items in the list.

## Listbox

`hplus-listbox` has no popup, trigger, query, clear button, or `readonly` state. Everything else on this page applies.

- The list is one Tab stop. Arrow keys, Home, End, PageUp, PageDown, and typing move the highlight without selecting. Enter or Space selects the highlighted option, or toggles it with `multiple`. Space pressed while typing a name counts as part of the name.
- `orientation="horizontal"` lays the options out in a scrolling row. Left and Right follow the text direction, and Up and Down do nothing.
- Without `multiple`, choosing the selected option again keeps it. Use `.clear()` to offer a way back to unanswered.
- The list grows to 18rem and then scrolls. Change that with `hplus-listbox::part(content) { max-height: … }`.

## Events and forms

Selecting a different identifier or clearing a selected value emits one bubbling, composed `input`/`change` pair after form state is updated. Choosing the current identifier emits no duplicate commit. Combobox query edits emit one `input`; the first edit that invalidates a selection also emits `change`. Clearing query text without a selection emits `input` only. Native query blur does not create another selection commit.

Property assignment, changed options, reset, disabling, and restoration are silent. Native editor text remains in place during typing, undo, and composition; selecting or programmatically setting a value replaces it with the supplied label. Composition does not commit an option.

The elements expose `name`, `form`, `labels`, `disabled`, `required`, `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()`, and `setCustomValidity()`. Select and Combobox add `readOnly` and `placeholder`. `i18n` [replaces the built-in English strings](FORMS.md#replace-the-english-messages). The `form` attribute associates an external form. Disabled fieldsets omit their values. Readonly fields stay focusable and retain a selected value; opening, editing, and clearing are blocked. Custom errors persist until explicitly cleared. Interactive native validation focuses the trigger/editor and can reveal its containing Tabs or Accordion section.

`ElementInternals` is the only submission owner. There is no hidden select, hidden input, or named shadow input. Restoration state contains the selected identifiers and query; exercising the restoration callback is not evidence of real history restoration.

## Popup, focus, and styling

The UI SDK owns listbox navigation, typeahead for Select, query navigation for Combobox, highlighting, and dismissal. Select uses a button with combobox semantics; Combobox uses a native text editor. Arrow keys navigate enabled options, Enter commits, Escape dismisses, and Tab leaves without committing a highlighted suggestion. External labels focus the trigger/editor. Clear returns focus there.

The popup stays in the component's shadow root and enters the native top layer through a manual popover. CSS anchor positioning places it below the control at the control's width. It flips to another side where it fits, and shrinks only when no side fits. This escapes clipping ancestors while retaining inherited tokens and same-root ARIA references. The UI SDK owns outside/Escape dismissal; native auto-popover dismissal is not a second state owner. No body portal is used. The current implementation requires the Popover API; it has no older-browser fallback.

All elements include the neutral base. Select exposes `root`, `control`, `trigger`, `value-text`, `indicator`, `clear-button`, `positioner`, `content`, `option`, `selected-option`, `option-label`, `option-description`, `option-indicator`, `loading`, and `empty`. Combobox adds `input`; its `value-text` appears only with `multiple`. Listbox has `root`, `content`, and the option parts, `loading`, and `empty`. `:state(selected)` and, with a popup, `:state(open)` describe current state. `--plus-popover` / `--plus-popover-foreground` color the popup; Listbox uses `--plus-background` and `--plus-input`; `--plus-accent` / `--plus-accent-foreground` color highlighted options. The shadcn adapter resolves these on each host, including nested themes.

The gallery includes Quiet surface Select, Underlined search Combobox, and Divided rows Listbox recipes, each beside its Base preview, with copyable HTML/CSS and Light/Dark appearances. The playground submits `shipping=standard`, `country=DE`, and two `pickup_day` entries by default. Search text alone removes the country entry and makes the required example unanswered.

## Evidence and limits

The browser checks cover selection, query invalidation, no-result queries, native undo, composition, disabled options and fieldsets, defaults, reset/restoration callbacks, reconnection, external form association, labels/descriptions, dynamic options, invalid-field revelation, clipping, viewport collision, dismissal, focus, and Light/Dark mobile recipes. For all three elements they also cover 10,000 options with a bounded number of rows, highlight changes that touch two rows, paging, repeated entries, restoration of several identifiers, both orientations in both text directions, and automated accessibility checks. The exported artifact includes both modules, positioning dependencies, presets, adapter, and third-party notices.

Physical-device pickers/autofill, manual assistive-technology combinations, real history restoration, and exact minimum browser versions remain unverified. How screen readers announce virtual rows also needs manual checks. Firefox is covered in CI. These custom controls do not provide the native select's operating-system picker or browser-autofill integration.

See [ADR-0008](adr/0008-selection-popups.md) for rationale and tradeoffs and [ADR-0007](adr/0007-component-application-boundary.md) for application responsibilities.
