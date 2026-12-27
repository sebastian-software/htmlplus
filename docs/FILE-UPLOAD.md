# File Upload

`hplus-file-upload` combines the native file picker with a dropzone and submits real `File` entries. The browser supplies the picker; html+ supplies the selection, its rules, and form participation. Uploading, progress, previews, and server checks belong to the application.

```html
<form method="post" enctype="multipart/form-data">
  <label for="attachments">Attachments</label>
  <hplus-file-upload id="attachments" name="attachments" multiple required
    accept=".pdf,image/*" max-files="5" max-file-size="2000000"></hplus-file-upload>
  <button>Send</button>
</form>
```

Set `enctype="multipart/form-data"` for native submission. With the default encoding, the browser sends only file names, as it does for a native file input.

## Choose and remove files

- **Pick:** the button opens the native picker. So does a click anywhere in the dropzone or on the field's label.
- **Drop:** files can be dropped anywhere on the element. While files are over it, the `dropzone` part has `data-dragging` and the host matches `:state(dragging)`.
- **Remove:** each file has its own remove button. **Remove all** appears from two files.

The picker button, each remove button, and Remove all are separate tab stops; the dropzone is not one, and no button contains another. Every pointer action has a keyboard equivalent, so dropping is never the only way to add a file. When a focused button disappears, focus moves to the next file's button, then the previous one, then the picker button.

With `multiple`, new files are added to the selection. Without it, or with `max-files="1"`, an acceptable file replaces the current one.

## Constraints and rejected files

| Attribute | Property | Rule |
| --- | --- | --- |
| `accept` | `accept` | Extensions, MIME types, and wildcards, as on a native file input |
| `multiple` | `multiple` | Allows more than one file |
| `max-files` | `maxFiles` | Largest number of files with `multiple` |
| `max-file-size` | `maxFileSize` | Largest size of one file, in bytes |
| `min-file-size` | `minFileSize` | Smallest size of one file, in bytes |

An attribute that isn't a whole number is ignored, and `max-files="0"` sets no limit. The properties are `null` without a limit and throw a `RangeError` for unusable numbers.

Every file is checked after it is chosen or dropped, because a native picker treats `accept` as a hint and a drop ignores it. A file without a MIME type, which is common for unusual extensions, can only match an extension in `accept`. These checks read names, reported types, and sizes, not contents, so the server still has to validate what it receives.

A rejected file never changes the valid selection. A selection of several files keeps the acceptable ones, filling the remaining places in order. Rejections are listed under the dropzone in a live region, the first five by name and the rest as a count, until the next change, assignment, or reset. They don't make the field invalid.

`filereject` reports them to the application. It bubbles and is composed:

```js
form.addEventListener("filereject", (event) => {
  for (const { file, reason } of event.detail.rejections) console.log(file.name, reason);
});
```

| `reason` | Meaning |
| --- | --- |
| `type` | Not covered by `accept` |
| `too-large`, `too-small` | Outside the size limits |
| `too-many` | No place left in the selection |
| `duplicate` | A file with the same name, size, type, and modification time is already selected |
| `folder` | A dropped folder; its contents are not read |

## Form value

Each file contributes one `File` entry under `name`, in selection order. An empty or unnamed field contributes nothing. That differs from a native file input, which submits one empty file when nothing is chosen.

```js
const files = new FormData(form).getAll("attachments");
```

- **Events:** `input` and `change` fire once per change to the selection, before any `filereject`. Choosing only unacceptable files fires `filereject` alone.
- **Reset** removes the files, the rejection messages, and `data-touched`.
- **Restoration:** session history can't hold file contents, so going back in history returns an empty field.
- **Validity:** `required` reports `valueMissing`. Assigned files, or constraints tightened later, can leave files that break a rule. Those files stay selected, and the field reports `typeMismatch`, `rangeOverflow`, or `rangeUnderflow` until they are removed.
- **`readonly`** doesn't exist, as on a native file input. Use `disabled`, which also blocks drops and keeps the browser from opening a dropped file in place of the page.

A `File` refers to a file on disk. If it is moved or changed after it was chosen, reading it fails in the application's upload.

## Work with the selection

| Member | Behavior |
| --- | --- |
| `files` | The selection as an array of `File` objects. Assign any iterable, or `null` to empty it. Values other than `File` objects throw a `TypeError`. |
| `removeFile(file)` | Removes one file |
| `clear()` | Removes all files |
| `showPicker()` | Opens the native picker. Browsers require a user gesture. |

Assignment and the two removal methods emit no events. `files` returns a copy, so mutating it changes nothing.

`formatFileSize(size, locale)` is the formatter the element uses. It returns decimal units such as `1.5 MB`, and the locale defaults to the browser's language:

```js
import { formatFileSize } from "@plus/html/file-upload";

formatFileSize(1_536_000, "de-DE"); // "1,5 MB"
```

Sizes in the element follow the nearest `lang`. Its labels and messages are English and can be replaced through `i18n`; [forms and validation](FORMS.md#replace-the-english-messages) lists the keys.

## Styling and evidence

`:state(filled)` matches while files are selected. The [gallery](https://sebastian-software.github.io/htmlplus/demo/styling.html#hplus-file-upload) compares the base with a Compact row recipe in Light/Dark and Layered/Flat, and lists the entries with file name, size, and type. The playground's Attachments field shows the same details in its live inspector.

`test/file-selection.test.mjs` covers the selection rules and size formatting. `test/file-upload.spec.mjs` covers picking, dropping, rejection, form entries, validation, reset, labels, keyboard use, replaced strings, and axe checks in Chromium, Firefox, and WebKit. Browsers don't let a test drag files from the operating system, so the drop tests dispatch drag events with real `File` objects. Drops from a file manager, dropped folders, mobile pickers, and screen readers remain to be checked by hand.
