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
import { choiceGroupStyle } from "./choice-group-style.js";

export const options = { define: false, delegatesFocus: true, styles: [choiceGroupStyle] };

export function ChoiceGroup() {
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
      <div part="root" />
      <template data-option="radio">
        {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control -- Each option supplies its label when the row is mounted. */}
        <label part="option">
          <input type="radio" part="input" />
          <span part="control" />
          <span>
            <span part="label" />
            <span part="description" />
          </span>
        </label>
      </template>
      <template data-option="toggle">
        <button type="button" part="option">
          <span>
            <span part="label" />
            <span part="description" />
          </span>
        </button>
      </template>
    </div>
  );
}
