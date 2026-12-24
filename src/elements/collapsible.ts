import { define } from "../define.js";
import { HPlusCollapsible } from "../collapsible.js";

export { HPlusCollapsible };

define("hplus-collapsible", HPlusCollapsible);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-collapsible": HPlusCollapsible;
  }
}
