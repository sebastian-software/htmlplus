import { NaosField } from "./naos-form.js";
import type { TagsI18n } from "./tags-behavior.js";

/** Type of the Naos-compiled base. Its HTML+ subclass owns default/current value semantics. */
export default class Tags extends NaosField {
  get value(): readonly string[];
  set value(value: readonly string[]);
  name: string;
  disabled: boolean;
  required: boolean;
  get readOnly(): boolean;
  set readOnly(value: boolean);
  get i18n(): TagsI18n;
  set i18n(value: TagsI18n | null | undefined);
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
}
