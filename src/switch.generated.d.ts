import { NaosField } from "./naos-form.js";

export default class Switch extends NaosField {
  get checked(): boolean;
  set checked(value: boolean);
  get defaultChecked(): boolean;
  set defaultChecked(value: boolean);
}
