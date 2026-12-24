import { define } from "../define.js";
import { HPlusAvatar } from "../avatar.js";

export { HPlusAvatar };
export type { AvatarStatus } from "../avatar.js";

define("hplus-avatar", HPlusAvatar);

declare global {
  interface HTMLElementTagNameMap {
    "hplus-avatar": HPlusAvatar;
  }
}
