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
import { dateInputStyle } from "./date-input-style.js";

export const options = { define: false, delegatesFocus: true, styles: [dateInputStyle] };

export function DateInput() {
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
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- The field names this group from its external label, which a legend cannot reference.
    <div part="control" role="group">
      <div part="segments" />
      <template>
        <span class="segment">
          <input
            type="text"
            inputmode="numeric"
            role="spinbutton"
            data-segment=""
            autocomplete="off"
            spellcheck="false"
          />
        </span>
      </template>
    </div>
  );
}
