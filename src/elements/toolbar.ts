import { define } from "../define.js";
import { HPlusToolbar } from "../toolbar.js";

export { HPlusToolbar };

define("hplus-toolbar", HPlusToolbar);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-toolbar": HPlusToolbar;
  }
}
