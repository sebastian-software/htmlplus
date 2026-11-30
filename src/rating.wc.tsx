import type { HPlusRating } from "./rating.js";
import { formControl, host } from "@naos-ui/core";
import { formField, presentValidity, validateField, resetField, restoreField } from "./naos-form.js";
import { ratingStyle } from "./rating-style.js";

export const options = { define: false, delegatesFocus: true, styles: [ratingStyle] };

export function Rating() {
  const form = formControl({
    value: () => {
      const field = host().element as HPlusRating;
      return field.value === null ? null : String(field.value);
    },
    state: () => {
      const field = host().element as HPlusRating;
      return field.value === null ? "" : String(field.value);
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
    <div part="root">
      <span part="label" />
      <div part="control" />
      <button part="clear-button" type="button">
        Clear
      </button>
      <span part="value-text" aria-hidden="true" />
      <template>
        <button type="button" part="item">
          <span style="display: contents">
            <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 3 2.78 5.63L21 9.54l-4.5 4.39 1.06 6.2L12 17.2l-5.56 2.93 1.06-6.2L3 9.54l6.22-.91z" />
            </svg>
          </span>
        </button>
      </template>
    </div>
  );
}
