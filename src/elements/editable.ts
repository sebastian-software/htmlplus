import { define } from "../define.js";
import { HPlusEditable, type EditingChangeDetail } from "../editable.js";

export { HPlusEditable };
export type {
  EditableActivationMode,
  EditableI18n,
  EditableSubmitMode,
  EditableText,
  EditingChangeDetail,
} from "../editable.js";

define("hplus-editable", HPlusEditable);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-editable": HPlusEditable;
  }
  interface HTMLElementEventMap {
    editingchange: CustomEvent<EditingChangeDetail>;
  }
}
