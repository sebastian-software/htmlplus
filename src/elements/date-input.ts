import { define } from "../define.js";
import { HPlusDateInput } from "../date-input.js";

export { HPlusDateInput };
export type { DateInputI18n, DateInputText } from "../date-input.js";

define("hplus-date-input", HPlusDateInput);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-date-input": HPlusDateInput;
  }
}
