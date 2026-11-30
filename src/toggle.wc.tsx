import type { HPlusToggle } from "./toggle.js";
import { formControl, host } from "@naos-ui/core";
import { formField, presentValidity, validateField, resetField } from "./naos-form.js";
import { toggleStyle } from "./toggle-style.js";

export const options = { define: false, delegatesFocus: true, styles: [toggleStyle] };

export function Toggle() {
  const form = formControl({
    value: () => {
      const field = host().element as HPlusToggle;
      return field.pressed ? field.value : null;
    },
    state: () => {
      const field = host().element as HPlusToggle;
      return field.pressed ? "pressed" : "unpressed";
    },
    validate: (internals) => formField(host().element)[validateField](internals),
    afterValidate: (internals) => formField(host().element)[presentValidity](internals),
    reset: () => {
      formField(host().element)[resetField]();
    },
    restore: (state, _mode) => {
      const field = host().element as HPlusToggle;
      field.pressed = state === "pressed";
    },
  });
  void form;
  return (
    <button part="button" type="button">
      <slot />
    </button>
  );
}
