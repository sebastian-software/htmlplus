import type { TextFieldControl } from "./text-field-base.js";
import { formControl, host } from "@naos-ui/core";
import { formField, presentValidity, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { hostStyles } from "./styles.js";
import { inputStyles } from "./input-styles.js";
import { compoundStyle } from "./compound-style.js";

export const options = { define: false, delegatesFocus: true, styles: [hostStyles, inputStyles, compoundStyle] };

export function PasswordEditor() {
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
      <input part="input" type="password" spellcheck="false" />
      <button part="visibility-trigger" type="button">
        <svg part="indicator" aria-hidden="true" viewBox="0 0 24 24">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          <path data-slash="" d="m3 3 18 18" />
        </svg>
      </button>
    </div>
  );
}
