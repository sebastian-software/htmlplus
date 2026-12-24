import { avatarStyle } from "./avatar-style.js";
export const options = { define: false, styles: [avatarStyle] };
export function AvatarView() {
  return (
    <span part="root">
      <span part="fallback">
        <slot name="fallback" />
      </span>
    </span>
  );
}
