import type { TextFieldControl } from "./text-field-base.js";
import { formControl, host } from "@naos-ui/core";
import { formField, presentValidity, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { hostStyles } from "./styles.js";
import { inputStyles } from "./input-styles.js";
import { otpStyle } from "./otp-style.js";

export const options = { define: false, delegatesFocus: true, styles: [hostStyles, inputStyles, otpStyle] };

export function OtpEditor() {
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
      <div part="slots" aria-hidden="true" />
      <input part="input" type="text" spellcheck="false" />
    </div>
  );
}
