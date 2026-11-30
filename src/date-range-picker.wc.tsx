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
import { calendarStyle, dateRangeStyle } from "./calendar-style.js";
import { toggleCalendar } from "./calendar.js";
export const options = { define: false, delegatesFocus: true, styles: [calendarStyle, dateRangeStyle] };

export function DateRangePicker() {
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
      <div part="root">
        <div part="control">
          <div part="start-field">
            {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control -- The picker associates the label with its uniquely identified start editor. */}
            <label part="start-label" />
            <input part="input start-input" type="text" autocomplete="off" spellcheck="false" />
          </div>
          <div part="end-field">
            {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control -- The picker associates the label with its uniquely identified end editor. */}
            <label part="end-label" />
            <input part="input end-input" type="text" autocomplete="off" spellcheck="false" />
          </div>
          <button type="button" part="trigger" onClick={() => toggleCalendar(host().element)} />
          <button type="button" part="clear-button" />
        </div>
      </div>
      <div part="positioner" popover="manual" hidden>
        <div part="content">
          <div part="navigation">
            <button type="button" part="prev-button" />
            <button type="button" part="view-button" />
            <button type="button" part="next-button" />
          </div>
          <template data-weekday="">
            <th part="weekday" scope="col" />
          </template>
          <template data-cell="">
            <td>
              <button type="button" />
            </td>
          </template>
          <div part="view">
            {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- The calendar implements grid navigation on a native table. */}
            <table part="grid" role="grid">
              <thead />
              <tbody />
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
