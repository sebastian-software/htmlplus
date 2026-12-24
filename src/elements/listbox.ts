import { define } from "../define.js";
import { HPlusListbox } from "../listbox.js";

export { HPlusListbox };
export type { ListboxI18n, ListboxText } from "../listbox.js";
export type { OptionItem, RenderItem } from "../option-choices.js";

define("hplus-listbox", HPlusListbox);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-listbox": HPlusListbox;
  }
}
