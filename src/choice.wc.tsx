import { For, formControl, host, onConnected, onDisconnected, state } from "@naos-ui/core";
import {
  formField,
  submitValue,
  saveState,
  presentValidity,
  validateField,
  resetField,
  restoreField,
} from "./naos-form.js";
import type { HPlusChoice } from "./choice.js";
import { renderChoiceRows, type ChoiceRow } from "./choice-rows.js";
import { choiceStyle } from "./choice-style.js";
export const options = { define: false, delegatesFocus: true, styles: [choiceStyle] };

export function Choice() {
  const rows = state<readonly ChoiceRow[]>([]);
  onConnected(() => {
    const field = host().element as HPlusChoice;
    field[renderChoiceRows] = (next) => {
      rows.set(next);
      host().flushSync();
    };
  });
  onDisconnected(() => {
    delete (host().element as HPlusChoice)[renderChoiceRows];
  });
  const form = formControl({
    model: "value",
    value: () => formField(host().element)[submitValue](),
    state: () => formField(host().element)[saveState](),
    validate: (internals) => {
      return formField(host().element)[validateField](internals);
    },
    afterValidate: () => (host().element as HPlusChoice)[presentValidity](),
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
      </div>
      <div part="positioner" popover="manual" hidden>
        <div part="content">
          <For each={rows()}>
            {(row) => (
              /* oxlint-disable-next-line jsx-a11y/interactive-supports-focus, jsx-a11y/click-events-have-key-events -- Virtual focus stays on the combobox or listbox. */
              <div
                key={row.value}
                ref={row.visible && !row.disabled ? row.bind : undefined}
                id={row.id}
                part={row.selected ? "option selected-option" : "option"}
                role="option"
                data-value={row.value}
                data-disabled={row.disabled ? "" : undefined}
                data-highlighted={row.highlighted ? "" : undefined}
                aria-selected={String(row.selected)}
                aria-disabled={String(row.disabled)}
                hidden={!row.visible}
                onPointerMove={row.highlight}
                onClick={row.choose}
              >
                <span part="option-label">{row.label}</span>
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
            )}
          </For>
          <div part="empty" role="status">
            No options found.
          </div>
        </div>
      </div>
      <span data-live-announcer="" role="status" />
    </div>
  );
}
