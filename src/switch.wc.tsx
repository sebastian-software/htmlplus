import type { HPlusSwitch } from "./switch.js";
import { formControl, host } from "@naos-ui/core";
import { presentValidity } from "./naos-form.js";
import { switchStyle } from "./switch-style.js";

export const options = { define: false, styles: [switchStyle] };

export function Switch() {
  const form = formControl({
    model: "checked",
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
    afterValidate: () => (host().element as HPlusSwitch)[presentValidity](),
    reset: () => host().element.removeAttribute("data-touched"),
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
