import { toolbarStyle } from "./toolbar-style.js";

export const options = { define: false, styles: [toolbarStyle] };

export function ToolbarView() {
  return (
    <div part="root" role="toolbar">
      <slot />
    </div>
  );
}
