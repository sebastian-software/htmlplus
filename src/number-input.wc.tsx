import type { TextFieldControl } from "./text-field-base.js";
import { formControl, host } from "@naos-ui/core";
import { formField, presentValidity, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { hostStyles } from "./styles.js";
import { inputStyles } from "./input-styles.js";
import { compoundStyle } from "./compound-style.js";

export const options = { define: false, delegatesFocus: true, styles: [hostStyles, inputStyles, compoundStyle] };

export function NumberEditor() {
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
      <input part="input" type="text" spellcheck="false" />
      <button part="decrement-trigger" type="button" aria-label="Decrease value">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M5 12h14" />
        </svg>
      </button>
      <button part="increment-trigger" type="button" aria-label="Increase value">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M5 12h14M12 5v14" />
        </svg>
      </button>
    </div>
  );
}
