import type { HPlusSwitch } from "./switch.js";
import { formControl, host } from "@naos-ui/core";
import { formField, resetField } from "./naos-form.js";
import { switchStyle } from "./switch-style.js";

export const options = { define: false, styles: [switchStyle] };

export function Switch() {
  const form = formControl({
    value: () => {
      const field = host().element as HPlusSwitch;
      return field.checked ? field.value : null;
    },
    state: () => {
      const field = host().element as HPlusSwitch;
      return field.checked ? "checked" : "unchecked";
    },
    validate: (internals) => {
      const field = host().element as HPlusSwitch;
      if (field.required && !field.checked)
        internals.setValidity({ valueMissing: true }, "Turn on this option to continue.");
      else internals.setValidity({});
    },
    reset: () => {
      formField(host().element)[resetField]();
    },
    restore: (state, _mode) => {
      const field = host().element as HPlusSwitch;
      field.checked = state === "checked";
    },
  });
  void form;
  return (
    <span part="track" aria-hidden="true">
      <span part="thumb" />
    </span>
  );
}
