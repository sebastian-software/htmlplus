import { formControl, host } from "@naos-ui/core";
import {
  formField,
  presentValidity,
  resetField,
  restoreField,
  saveState,
  submitValue,
  validateField,
} from "./naos-form.js";
import { fileUploadStyle } from "./file-upload-style.js";

export const options = { define: false, delegatesFocus: true, styles: [fileUploadStyle] };

export function FileUpload() {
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
  // The trigger is the one keyboard stop for choosing. Clicks elsewhere in the dropzone are a pointer convenience.
  return (
    <div part="root">
      <span part="label" id="label" />
      <div part="dropzone">
        <input part="input" type="file" hidden />
        <span part="message" />
        <button part="trigger" id="trigger" type="button" aria-labelledby="label trigger" />
      </div>
      <ul part="list" aria-labelledby="label" hidden />
      <button part="clear-button" id="clear" type="button" aria-labelledby="label clear" hidden />
      <div part="status" role="status" />
      <template>
        <li part="item">
          <span part="item-name" />
          <span part="item-size" />
          <button part="remove-button" type="button" />
        </li>
      </template>
    </div>
  );
}
