import { define } from "../define.js";
import { HPlusSelect } from "../select.js";

export { HPlusSelect };
export type { ChoiceI18n, ChoiceText } from "../choice.js";
export type { OptionItem, RenderItem } from "../option-choices.js";
export type { PluralText } from "../i18n.js";

define("hplus-select", HPlusSelect);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-select": HPlusSelect;
  }
}
