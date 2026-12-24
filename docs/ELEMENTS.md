# Element reference

Generated from the running browser modules by `npm run docs:api`. Do not edit it by hand; `npm test` fails if it is out of date. Behavior, value formats, and events are described in each element's guide. Machine-readable data is in [`custom-elements.json`](../custom-elements.json).

Parts are the shadow parts present after rendering, including the open calendar for date elements. Options add `option`-related parts where the element renders them.

## `hplus-field`

Shared base styling around a real light-DOM input, textarea, or select. [Guide](NATIVE-FIELDS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-field)

- **Submits through its host:** no
- **Attributes:** None
- **Properties:** None
- **Methods:** `focus`
- **Parts:** None

## `hplus-switch`

On/off setting with a checkbox-like form value. [Guide](../README.md#current-value-contract) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-switch)

- **Submits through its host:** yes
- **Attributes:** `checked`, `disabled`, `required`, `value`
- **Properties:** `checked`, `defaultChecked`, `disabled`, `form`, `labels`, `name`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `reportValidity`, `setCustomValidity`
- **Parts:** `thumb`, `track`

## `hplus-iban`

IBAN editor with readable groups, canonical submission, and format checks. [Guide](FORMATTED-FIELDS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-iban)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `autocomplete`, `disabled`, `inputmode`, `maxlength`, `minlength`, `name`, `pattern`, `placeholder`, `readonly`, `required`, `value`
- **Properties:** `defaultAutocomplete`, `defaultDisplayValue`, `defaultInputMode`, `defaultPattern`, `defaultValue`, `dirty`, `disabled`, `displayValue`, `form`, `input`, `labels`, `name`, `readOnly`, `required`, `restorationState`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `editorLength`, `focus`, `markDirty`, `normalizeValue`, `presentValue`, `refresh`, `reportValidity`, `setCustomValidity`, `validateValue`
- **Parts:** `input`

## `hplus-bic`

BIC/SWIFT editor with uppercase submission and structure checks. [Guide](../README.md#current-value-contract) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-bic)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `autocomplete`, `disabled`, `inputmode`, `maxlength`, `minlength`, `name`, `pattern`, `placeholder`, `readonly`, `required`, `value`
- **Properties:** `defaultAutocomplete`, `defaultDisplayValue`, `defaultInputMode`, `defaultPattern`, `defaultValue`, `dirty`, `disabled`, `displayValue`, `form`, `input`, `labels`, `name`, `readOnly`, `required`, `restorationState`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `editorLength`, `focus`, `markDirty`, `normalizeValue`, `presentValue`, `refresh`, `reportValidity`, `setCustomValidity`, `validateValue`
- **Parts:** `input`

## `hplus-otp`

One native verification-code editor with visual character slots. [Guide](FORMATTED-FIELDS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-otp)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `autocomplete`, `disabled`, `inputmode`, `length`, `maxlength`, `minlength`, `name`, `pattern`, `placeholder`, `readonly`, `required`, `value`
- **Properties:** `defaultAutocomplete`, `defaultDisplayValue`, `defaultInputMode`, `defaultPattern`, `defaultValue`, `dirty`, `disabled`, `displayValue`, `form`, `input`, `labels`, `length`, `name`, `readOnly`, `required`, `restorationState`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `editorLength`, `focus`, `markDirty`, `normalizeValue`, `presentValue`, `refresh`, `reportValidity`, `setCustomValidity`, `validateValue`
- **Parts:** `control`, `input`, `slot`, `slots`

## `hplus-duration`

Elapsed-time notation that submits whole seconds. [Guide](../README.md#additional-value-contracts) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-duration)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `autocomplete`, `disabled`, `inputmode`, `max`, `maxlength`, `min`, `minlength`, `name`, `pattern`, `placeholder`, `readonly`, `required`, `value`
- **Properties:** `defaultAutocomplete`, `defaultDisplayValue`, `defaultInputMode`, `defaultPattern`, `defaultValue`, `dirty`, `disabled`, `displayValue`, `form`, `input`, `labels`, `name`, `readOnly`, `required`, `restorationState`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `editorLength`, `focus`, `markDirty`, `normalizeValue`, `presentValue`, `refresh`, `reportValidity`, `setCustomValidity`, `validateValue`
- **Parts:** `input`

## `hplus-interval`

Two numeric boundaries with explicit form names and optional open ends. [Guide](../README.md#additional-value-contracts) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-interval)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `disabled`, `lower-label`, `lower-name`, `max`, `min`, `name`, `readonly`, `required`, `step`, `upper-label`, `upper-name`, `value`
- **Properties:** `defaultValue`, `disabled`, `form`, `labels`, `name`, `readOnly`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `control`, `input`, `lower-input`, `lower-label`, `separator`, `upper-input`, `upper-label`

## `hplus-segmented`

Compact single selection using native radio inputs. [Guide](../README.md#additional-value-contracts) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-segmented)

- **Submits through its host:** yes
- **Attributes:** `aria-label`, `aria-labelledby`, `disabled`, `name`, `required`, `value`
- **Properties:** `defaultValue`, `disabled`, `form`, `labels`, `name`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `control`, `option`

## `hplus-tags`

Add and remove tags that submit as repeated entries. [Guide](../README.md#current-value-contract) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-tags)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `disabled`, `name`, `placeholder`, `readonly`, `required`, `value`
- **Properties:** `defaultValue`, `disabled`, `form`, `i18n`, `labels`, `name`, `readOnly`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `control`, `input`, `tokens`

## `hplus-toggle`

Persistent pressed button with a checkbox-like form value. [Guide](INTERACTIONS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-toggle)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `disabled`, `pressed`, `required`, `value`
- **Properties:** `defaultPressed`, `disabled`, `form`, `labels`, `name`, `pressed`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `button`

## `hplus-accordion`

Disclosure sections around ordinary form fields. [Guide](INTERACTIONS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-accordion)

- **Submits through its host:** no
- **Attributes:** `dir`, `disabled`, `heading-level`, `multiple`, `value`
- **Properties:** `disabled`, `multiple`, `value`
- **Methods:** None
- **Parts:** `content`, `heading`, `indicator`, `item`, `label`, `root`, `trigger`

## `hplus-tabs`

Tabbed panels around ordinary form fields. [Guide](INTERACTIONS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-tabs)

- **Submits through its host:** no
- **Attributes:** `activation-mode`, `aria-label`, `dir`, `disabled`, `orientation`, `value`
- **Properties:** `activationMode`, `disabled`, `orientation`, `value`
- **Methods:** None
- **Parts:** `list`, `panel`, `panels`, `root`, `selected-tab`, `tab`

## `hplus-collapsible`

One disclosure that opens itself around an invalid field. [Guide](INTERACTIONS.md#collapsible-one-disclosure) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-collapsible)

- **Submits through its host:** no
- **Attributes:** `disabled`, `label`, `open`
- **Properties:** `disabled`, `label`, `open`
- **Methods:** `focus`
- **Parts:** `content`, `indicator`, `label`, `root`, `trigger`

## `hplus-progress`

Determinate or indeterminate progress with a localized percentage. [Guide](EVERYDAY-CONTROLS.md#progress) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-progress)

- **Submits through its host:** no
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `lang`, `locale`, `max`, `min`, `orientation`, `show-value`, `value`
- **Properties:** `i18n`, `locale`, `max`, `min`, `orientation`, `showValue`, `value`
- **Methods:** None
- **Parts:** `range`, `root`, `track`, `value-text`

## `hplus-avatar`

Profile image with a named fallback while it is missing, loading, or broken. [Guide](EVERYDAY-CONTROLS.md#avatar) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-avatar)

- **Submits through its host:** no
- **Attributes:** `alt`, `crossorigin`, `fallback`, `loading`, `referrerpolicy`, `src`
- **Properties:** `alt`, `crossOrigin`, `fallback`, `loading`, `referrerPolicy`, `src`, `status`
- **Methods:** None
- **Parts:** `fallback`, `image`, `root`

## `hplus-toolbar`

One Tab stop and arrow-key navigation for a row of controls. [Guide](INTERACTIONS.md#toolbar-one-tab-stop-for-a-row-of-controls) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-toolbar)

- **Submits through its host:** no
- **Attributes:** `aria-label`, `disabled`, `orientation`
- **Properties:** `disabled`, `orientation`
- **Methods:** `focus`
- **Parts:** `root`

## `hplus-atom`

Aligned icon and label for buttons, tabs, badges, and text. [Guide](EVERYDAY-CONTROLS.md#atom-icon-and-label) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-atom)

- **Submits through its host:** no
- **Attributes:** `aria-label`, `aria-labelledby`, `label`, `placement`
- **Properties:** `label`, `placement`
- **Methods:** None
- **Parts:** `icon`, `label`, `root`

## `hplus-slider`

One bounded number chosen by pointer or keyboard. [Guide](NUMERIC-CHOICES.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-slider)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `lower-label`, `lower-name`, `max`, `min`, `name`, `orientation`, `readonly`, `required`, `step`, `upper-label`, `upper-name`, `value`
- **Properties:** `defaultValue`, `defaults`, `disabled`, `form`, `labels`, `max`, `min`, `name`, `orientation`, `readOnly`, `required`, `step`, `validationMessage`, `validity`, `value`, `values`, `willValidate`
- **Methods:** `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `control`, `range`, `root`, `thumb`, `track`, `value-text`

## `hplus-range-slider`

Two ordered boundaries with explicitly named form entries. [Guide](NUMERIC-CHOICES.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-range-slider)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `lower-label`, `lower-name`, `max`, `min`, `name`, `orientation`, `readonly`, `required`, `step`, `upper-label`, `upper-name`, `value`
- **Properties:** `defaultValue`, `defaults`, `disabled`, `form`, `labels`, `max`, `min`, `name`, `orientation`, `readOnly`, `required`, `step`, `validationMessage`, `validity`, `value`, `values`, `willValidate`
- **Methods:** `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `control`, `lower-thumb`, `range`, `root`, `thumb`, `track`, `upper-thumb`, `value-text`

## `hplus-rating`

Clearable whole score with a separate hover preview. [Guide](NUMERIC-CHOICES.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-rating)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `count`, `dir`, `disabled`, `readonly`, `required`, `value`
- **Properties:** `count`, `defaultValue`, `disabled`, `form`, `labels`, `name`, `readOnly`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `clear`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `clear-button`, `control`, `icon`, `item`, `label`, `root`, `value-text`

## `hplus-select`

One or several supplied options in a top-layer listbox. [Guide](SELECTION-CONTROLS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-select)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `has-more`, `loading`, `multiple`, `name`, `placeholder`, `readonly`, `required`, `value`, `virtual`
- **Properties:** `defaultValue`, `defaultValues`, `disabled`, `form`, `hasMore`, `i18n`, `items`, `labels`, `loading`, `multiple`, `name`, `placeholder`, `queryText`, `readOnly`, `renderItem`, `required`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `values`, `virtual`, `willValidate`
- **Methods:** `checkValidity`, `clear`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `clear-button`, `content`, `control`, `empty`, `indicator`, `loading`, `option`, `option-description`, `option-indicator`, `option-label`, `positioner`, `root`, `selected-option`, `trigger`, `value-text`

## `hplus-combobox`

Searchable selection that keeps query and selected identifier apart. [Guide](SELECTION-CONTROLS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-combobox)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `has-more`, `loading`, `multiple`, `name`, `placeholder`, `readonly`, `required`, `value`, `virtual`
- **Properties:** `defaultValue`, `defaultValues`, `disabled`, `form`, `hasMore`, `i18n`, `items`, `labels`, `loading`, `multiple`, `name`, `placeholder`, `query`, `queryText`, `readOnly`, `renderItem`, `required`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `values`, `virtual`, `willValidate`
- **Methods:** `checkValidity`, `clear`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `clear-button`, `content`, `control`, `empty`, `indicator`, `input`, `loading`, `option`, `option-description`, `option-indicator`, `option-label`, `positioner`, `root`, `selected-option`, `trigger`, `value-text`

## `hplus-listbox`

An always visible list with one or several selected options. [Guide](SELECTION-CONTROLS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-listbox)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `has-more`, `loading`, `multiple`, `name`, `orientation`, `required`, `value`, `virtual`
- **Properties:** `defaultValue`, `defaultValues`, `disabled`, `form`, `hasMore`, `i18n`, `items`, `labels`, `loading`, `multiple`, `name`, `orientation`, `renderItem`, `required`, `validationMessage`, `validity`, `value`, `values`, `virtual`, `willValidate`
- **Methods:** `checkValidity`, `clear`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `content`, `empty`, `loading`, `option`, `option-description`, `option-indicator`, `option-label`, `root`, `selected-option`

## `hplus-date-input`

Date entry in locale-ordered day, month, and year segments with one ISO form entry. [Guide](DATE-INPUT.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-date-input)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `disabled`, `lang`, `locale`, `max`, `min`, `name`, `readonly`, `required`, `value`
- **Properties:** `defaultValue`, `disabled`, `form`, `i18n`, `labels`, `locale`, `max`, `min`, `name`, `readOnly`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `clear`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `control`, `day-segment`, `literal`, `month-segment`, `segment`, `segments`, `year-segment`

## `hplus-date-picker`

Localized date editor and calendar with one ISO form entry. [Guide](DATE-PICKER.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-date-picker)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `lang`, `locale`, `max`, `min`, `name`, `placeholder`, `readonly`, `required`, `value`
- **Properties:** `defaultValue`, `disabled`, `displayValue`, `form`, `labels`, `locale`, `max`, `min`, `name`, `placeholder`, `readOnly`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `clear`, `focus`, `hidePicker`, `reportValidity`, `setCustomValidity`, `showPicker`
- **Parts:** `clear-button`, `content`, `control`, `day`, `day-view`, `grid`, `input`, `month`, `month-view`, `navigation`, `next-button`, `positioner`, `prev-button`, `root`, `today`, `trigger`, `view`, `view-button`, `weekday`, `year`, `year-view`

## `hplus-date-range-picker`

Two native editors and a range calendar with two named ISO entries. [Guide](DATE-RANGE-PICKER.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-date-range-picker)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `end-label`, `end-name`, `lang`, `locale`, `max`, `min`, `name`, `placeholder`, `readonly`, `required`, `start-label`, `start-name`, `value`
- **Properties:** `defaultValue`, `disabled`, `displayValue`, `endName`, `form`, `labels`, `locale`, `max`, `min`, `name`, `placeholder`, `readOnly`, `required`, `startName`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `clear`, `focus`, `hidePicker`, `reportValidity`, `setCustomValidity`, `showPicker`
- **Parts:** `clear-button`, `content`, `control`, `day`, `day-view`, `end-field`, `end-input`, `end-label`, `grid`, `input`, `month`, `month-view`, `navigation`, `next-button`, `positioner`, `prev-button`, `root`, `start-field`, `start-input`, `start-label`, `today`, `trigger`, `view`, `view-button`, `weekday`, `year`, `year-view`

## `hplus-checkbox`

Native checked and mixed states with checkbox-like submission. [Guide](EVERYDAY-CONTROLS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-checkbox)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `checked`, `disabled`, `indeterminate`, `readonly`, `required`, `value`
- **Properties:** `checked`, `defaultChecked`, `defaultIndeterminate`, `disabled`, `form`, `indeterminate`, `labels`, `name`, `readOnly`, `required`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `control`, `indicator`, `input`, `label`, `root`

## `hplus-radio-group`

One supplied identifier, with descriptions and disabled options. [Guide](EVERYDAY-CONTROLS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-radio-group)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `name`, `orientation`, `required`, `value`
- **Properties:** `defaultValue`, `defaults`, `disabled`, `form`, `labels`, `multiple`, `name`, `orientation`, `required`, `selected`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `assign`, `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `control`, `description`, `input`, `label`, `option`, `root`, `selected-option`

## `hplus-toggle-group`

Single or multiple selection with repeated form entries. [Guide](EVERYDAY-CONTROLS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-toggle-group)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `dir`, `disabled`, `multiple`, `name`, `orientation`, `required`, `value`
- **Properties:** `defaultValue`, `defaults`, `disabled`, `form`, `labels`, `multiple`, `name`, `orientation`, `required`, `selected`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `assign`, `checkValidity`, `focus`, `reportValidity`, `setCustomValidity`
- **Parts:** `description`, `label`, `option`, `root`, `selected-option`

## `hplus-number-input`

Localized numeric editing, canonical submission, and stepping. [Guide](EVERYDAY-CONTROLS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-number-input)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `autocomplete`, `decrement-label`, `dir`, `disabled`, `increment-label`, `inputmode`, `lang`, `locale`, `max`, `maxlength`, `min`, `minlength`, `name`, `pattern`, `placeholder`, `readonly`, `required`, `step`, `value`
- **Properties:** `defaultAutocomplete`, `defaultDisplayValue`, `defaultInputMode`, `defaultPattern`, `defaultValue`, `dirty`, `disabled`, `displayValue`, `form`, `input`, `labels`, `locale`, `max`, `min`, `name`, `readOnly`, `required`, `restorationState`, `step`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `valueAsNumber`, `willValidate`
- **Methods:** `checkValidity`, `editorLength`, `focus`, `markDirty`, `normalizeValue`, `presentValue`, `refresh`, `reportValidity`, `setCustomValidity`, `validateValue`
- **Parts:** `control`, `decrement-trigger`, `increment-trigger`, `input`

## `hplus-password-input`

Native password editing and a visibility button. [Guide](EVERYDAY-CONTROLS.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-password-input)

- **Submits through its host:** yes
- **Attributes:** `aria-describedby`, `aria-label`, `aria-labelledby`, `autocomplete`, `disabled`, `hide-label`, `inputmode`, `maxlength`, `minlength`, `name`, `pattern`, `placeholder`, `readonly`, `required`, `show-label`, `value`
- **Properties:** `defaultAutocomplete`, `defaultDisplayValue`, `defaultInputMode`, `defaultPattern`, `defaultValue`, `dirty`, `disabled`, `displayValue`, `form`, `input`, `labels`, `name`, `readOnly`, `required`, `restorationState`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `visible`, `willValidate`
- **Methods:** `checkValidity`, `editorLength`, `focus`, `markDirty`, `normalizeValue`, `presentValue`, `refresh`, `reportValidity`, `setCustomValidity`, `validateValue`
- **Parts:** `control`, `indicator`, `input`, `visibility-trigger`

## `hplus-editable`

Text that switches to a native input in place, with save and cancel. [Guide](EVERYDAY-CONTROLS.md#editable) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-editable)

- **Submits through its host:** yes
- **Attributes:** `activation-mode`, `aria-describedby`, `aria-label`, `aria-labelledby`, `autocomplete`, `disabled`, `inputmode`, `maxlength`, `minlength`, `name`, `pattern`, `placeholder`, `readonly`, `required`, `submit-mode`, `value`
- **Properties:** `activationMode`, `defaultAutocomplete`, `defaultDisplayValue`, `defaultInputMode`, `defaultPattern`, `defaultValue`, `dirty`, `disabled`, `displayValue`, `editing`, `form`, `i18n`, `input`, `labels`, `maxLength`, `name`, `placeholder`, `readOnly`, `required`, `restorationState`, `submitMode`, `upgradedProperties`, `validationMessage`, `validity`, `value`, `willValidate`
- **Methods:** `cancel`, `checkValidity`, `commit`, `edit`, `editorLength`, `focus`, `markDirty`, `normalizeValue`, `presentValue`, `refresh`, `reportValidity`, `setCustomValidity`, `validateValue`
- **Parts:** `actions`, `cancel-button`, `control`, `edit-icon`, `input`, `preview`, `preview-text`, `save-button`

## `hplus-file-upload`

File picker and dropzone that submits real File entries. [Guide](FILE-UPLOAD.md) | [Styling recipe](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-file-upload)

- **Submits through its host:** yes
- **Attributes:** `accept`, `aria-describedby`, `aria-label`, `aria-labelledby`, `disabled`, `max-file-size`, `max-files`, `min-file-size`, `multiple`, `name`, `required`
- **Properties:** `accept`, `disabled`, `files`, `form`, `i18n`, `labels`, `maxFileSize`, `maxFiles`, `minFileSize`, `multiple`, `name`, `required`, `validationMessage`, `validity`, `willValidate`
- **Methods:** `checkValidity`, `clear`, `focus`, `removeFile`, `reportValidity`, `setCustomValidity`, `showPicker`
- **Parts:** `clear-button`, `dropzone`, `input`, `item`, `item-name`, `item-size`, `label`, `list`, `message`, `rejection`, `remove-button`, `remove-icon`, `root`, `status`, `trigger`
