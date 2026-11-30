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
import { sliderStyle } from "./slider-style.js";

export const options = { define: false, styles: [sliderStyle] };

export function Slider() {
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
    <div part="root">
      <span part="value-text" aria-hidden="true" />
      <div part="control">
        <div part="track">
          <div part="range" />
        </div>
      </div>
      <template>
        <div part="thumb" role="slider" tabindex={0} aria-valuenow="0" data-slot="slider-thumb" />
      </template>
    </div>
  );
}
