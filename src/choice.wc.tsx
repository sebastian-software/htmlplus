import { formControl, host } from "@naos-ui/core";
import {
  formField,
  submitValue,
  saveState,
  presentValidity,
  validateField,
  resetField,
  restoreField,
} from "./naos-form.js";
import { choiceStyle } from "./choice-style.js";
export const options = { define: false, delegatesFocus: true, styles: [choiceStyle] };

/** Shadow tree of Select, Combobox, and Listbox. Each removes what it does not use. */
export function Choice() {
  const form = formControl({
    model: "value",
    value: () => formField(host().element)[submitValue](),
    state: () => formField(host().element)[saveState](),
    validate: (internals) => {
      return formField(host().element)[validateField](internals);
    },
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
      <div part="root">
        <div part="control">
          <input part="input" />
          <button part="trigger" type="button">
            <span part="value-text" />
          </button>
          <button part="clear-button" type="button" />
        </div>
        <span data-validation-anchor="" tabindex="-1" />
      </div>
      <div part="positioner" popover="manual" hidden>
        <div part="content">
          <div data-options="" role="presentation" />
          <div part="loading" aria-hidden="true" hidden />
          <div part="empty" role="status" />
        </div>
      </div>
      <template data-option="">
        {/* Virtual focus stays on the combobox or listbox. */}
        <div role="option" aria-selected="false">
          <span>
            <span part="option-label" />
            {/* The option repeats this as its description, so it stays out of the name. */}
            <span part="option-description" aria-hidden="true" />
          </span>
          <svg
            part="option-indicator"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </div>
      </template>
      <span data-live-announcer="" role="status" />
    </div>
  );
}
