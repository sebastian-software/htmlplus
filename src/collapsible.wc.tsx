import { collapsibleStyle } from "./collapsible-style.js";
export const options = { define: false, styles: [collapsibleStyle] };
export function CollapsibleView() {
  return (
    <div part="root">
      <button type="button" part="trigger" aria-controls="content">
        <span part="label">
          <slot name="trigger" />
        </span>
      </button>
      <div part="content" id="content">
        <slot />
      </div>
    </div>
  );
}
