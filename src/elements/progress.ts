import { define } from "../define.js";
import { HPlusProgress } from "../progress.js";

export { HPlusProgress };
export type { ProgressI18n, ProgressText } from "../progress.js";

define("hplus-progress", HPlusProgress);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-progress": HPlusProgress;
  }
}
