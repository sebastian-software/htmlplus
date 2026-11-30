/** Internal links between a compiled formControl and the field's current/default value model. */
export const submitValue = Symbol("submitValue");
export const saveState = Symbol("saveState");
export const presentValidity = Symbol("presentValidity");
export const validateField = Symbol("validateField");
export const resetField = Symbol("resetField");
export const restoreField = Symbol("restoreField");

type FormValue = string | File | FormData | null;

interface FieldModel {
  [submitValue](): FormValue;
  [saveState](): FormValue;
  [presentValidity](internals: ElementInternals): void;
  [validateField](internals: ElementInternals): HTMLElement | void;
  [resetField](): void;
  [restoreField](state: Exclude<FormValue, null>, mode: "restore" | "autocomplete"): void;
}

export function formField(element: HTMLElement): FieldModel {
  return element as HTMLElement & FieldModel;
}

/** Naos owns the single ElementInternals and synchronizes it on demand, even before connection. */
const formControlKey = Symbol.for("naos.formControl");
type FormHandle = { isValueDirty?(): boolean; internals: ElementInternals; sync(): void };

export function formHandle(element: HTMLElement): FormHandle {
  return (element as HTMLElement & { [formControlKey]: FormHandle })[formControlKey];
}

/** Browser callbacks supplied by a Naos component authored with formControl(). */
export declare class NaosField extends HTMLElement {
  static readonly formAssociated: true;
  static readonly observedAttributes: string[];
  get form(): HTMLFormElement | null;
  get labels(): NodeList;
  get validity(): ValidityState;
  get validationMessage(): string;
  get willValidate(): boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message: string): void;
  connectedCallback(): void;
  disconnectedCallback(): void;
  formResetCallback(): void;
  formDisabledCallback(disabled: boolean): void;
  formStateRestoreCallback(state: string | File | FormData, mode?: "restore" | "autocomplete"): void;
}
