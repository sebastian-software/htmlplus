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
import { segmentedStyle } from "./segmented-style.js";

export const options = { define: false, delegatesFocus: true, styles: [segmentedStyle] };

export function Segmented() {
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
    <div style="display: contents">
      <div part="control" />
      <template>
        {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control -- The controller fills the span from the source option. */}
        <label>
          <input type="radio" name="choice" />
          <span part="option" />
        </label>
      </template>
    </div>
  );
}
