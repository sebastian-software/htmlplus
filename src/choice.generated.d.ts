import { NaosField } from "./naos-form.js";

export default class Choice extends NaosField {
  get value(): string;
  set value(value: string);
  get defaultValue(): string;
  set defaultValue(value: string);
}
