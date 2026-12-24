import { formControl, host } from "@naos-ui/core";
import {
  formField,
  presentValidity,
  submitValue,
  saveState,
  validateField,
  resetField,
  restoreField,
} from "./naos-form.js";
import { hostStyles } from "./styles.js";
import { inputStyles } from "./input-styles.js";
import { intervalStyle } from "./interval-style.js";

export const options = { define: false, delegatesFocus: true, styles: [hostStyles, inputStyles, intervalStyle] };

export function Interval() {
  const form = formControl({
    value: () => formField(host().element)[submitValue](),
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
      <label>
        <span part="lower-label">From</span>
        <input part="input lower-input" type="number" />
      </label>
      <span part="separator" aria-hidden="true">
        –
      </span>
      <label>
        <span part="upper-label">To</span>
        <input part="input upper-input" type="number" />
      </label>
    </div>
  );
}
