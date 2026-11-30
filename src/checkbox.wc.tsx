import type { HPlusCheckbox } from "./checkbox.js";
import { formControl, host } from "@naos-ui/core";
import { formField, presentValidity, validateField, resetField, restoreField } from "./naos-form.js";
import { checkboxStyle } from "./checkbox-style.js";

export const options = { define: false, delegatesFocus: true, styles: [checkboxStyle] };

export function Checkbox() {
  const form = formControl({
    value: () => {
      const field = host().element as HPlusCheckbox;
      return field.checked ? field.value : null;
    },
    state: () => {
      const field = host().element as HPlusCheckbox;
      return JSON.stringify({ checked: field.checked, indeterminate: field.indeterminate });
    },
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
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control -- The default slot supplies the visible label.
    <label part="root">
      <input
        type="checkbox"
        part="input"
        onInput={(event) => {
          event.stopPropagation();
        }}
        onChange={(event) => {
          event.stopPropagation();
        }}
      />
      <span part="control" aria-hidden="true">
        <svg aria-hidden="true" part="indicator" viewBox="0 0 16 16">
          <path />
        </svg>
      </span>
      <span part="label">
        <slot />
      </span>
    </label>
  );
}
