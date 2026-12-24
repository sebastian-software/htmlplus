import { atomStyle } from "./atom-style.js";

export const options = { define: false, styles: [atomStyle] };

export function AtomView() {
  return (
    <span part="root">
      <span part="icon">
        <slot name="icon" />
      </span>
      <span part="label">
        <slot />
        <span data-label="" />
      </span>
    </span>
  );
}
