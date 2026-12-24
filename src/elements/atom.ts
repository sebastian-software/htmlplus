import { define } from "../define.js";
import { HPlusAtom } from "../atom.js";

export { HPlusAtom };
export type { AtomPlacement } from "../atom.js";

define("hplus-atom", HPlusAtom);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-atom": HPlusAtom;
  }
}
