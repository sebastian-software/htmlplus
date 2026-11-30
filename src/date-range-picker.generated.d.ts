export default class DateRangePicker extends HTMLElement {
  static readonly formAssociated: true;
  formDisabledCallback(disabled: boolean): void;
  formResetCallback(): void;
  formStateRestoreCallback(state: string | File | FormData, mode?: "restore" | "autocomplete"): void;
  connectedCallback(): void;
  disconnectedCallback(): void;
}
