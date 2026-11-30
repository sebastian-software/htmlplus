/** Type of the Naos-compiled base. Its HTML+ subclass owns default/current value semantics. */
export default class Tags extends HTMLElement {
  static readonly formAssociated: true;
  static readonly observedAttributes: string[];
  get value(): readonly string[];
  set value(value: readonly string[]);
  name: string;
  disabled: boolean;
  required: boolean;
  get readOnly(): boolean;
  set readOnly(value: boolean);
  connectedCallback(): void;
  disconnectedCallback(): void;
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
  formResetCallback(): void;
  formDisabledCallback(disabled: boolean): void;
  formStateRestoreCallback(state: string | File | FormData, mode?: "restore" | "autocomplete"): void;
}
