import type { HPlusSwitch } from "./switch.js";
import { formControl, host } from "@naos-ui/core";
import { presentValidity, validateField } from "./naos-form.js";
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
    validate: (internals) => (host().element as HPlusSwitch)[validateField](internals),
    afterValidate: (internals) => (host().element as HPlusSwitch)[presentValidity](internals),
    reset: () => host().element.removeAttribute("data-touched"),
    restore: (state, _mode) => {
      (host().element as HPlusSwitch).checked = state === "checked";
    },
  });
  void form;
  return (
    <span part="track">
      <span part="thumb" />
    </span>
  );
}
