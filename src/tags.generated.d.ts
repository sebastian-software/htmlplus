import { NaosField } from "./naos-form.js";

/** Type of the Naos-compiled base. Its HTML+ subclass owns default/current value semantics. */
export default class Tags extends NaosField {
  get value(): readonly string[];
  set value(value: readonly string[]);
  name: string;
  disabled: boolean;
  required: boolean;
  get readOnly(): boolean;
  set readOnly(value: boolean);
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
}
