import { define } from "../define.js";
import { HPlusCombobox } from "../combobox.js";

export { HPlusCombobox };
export type { ChoiceI18n, ChoiceText } from "../choice.js";
export type { OptionItem, RenderItem } from "../option-choices.js";
export type { PluralText } from "../i18n.js";

define("hplus-combobox", HPlusCombobox);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-combobox": HPlusCombobox;
  }
}
