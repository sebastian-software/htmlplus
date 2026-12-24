import type { TextFieldControl } from "./text-field-base.js";
import { formControl, host } from "@naos-ui/core";
import { formField, presentValidity, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { editableStyle } from "./editable-style.js";

export const options = { define: false, delegatesFocus: true, styles: [editableStyle] };

export function Editable() {
  const form = formControl({
    value: () => (host().element as TextFieldControl).value,
    state: () => formField(host().element)[saveState](),
    validate: (internals) => formField(host().element)[validateField](internals),
    afterValidate: (internals) => formField(host().element)[presentValidity](internals),
    reset: () => {
      formField(host().element)[resetField]();
    },
    restore: (state, mode) => {
      formField(host().element)[restoreField](state, mode);
    },
  });
  void form;
  return (
    <div part="control">
      <button part="preview" type="button">
        <span part="preview-text" />
        <svg part="edit-icon" aria-hidden="true" viewBox="0 0 24 24">
          <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />
        </svg>
      </button>
      <input part="input" type="text" hidden />
      <span part="actions" hidden>
        <button part="save-button" type="button">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m5 12 4 4L19 6" />
          </svg>
        </button>
        <button part="cancel-button" type="button">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </span>
    </div>
  );
}
