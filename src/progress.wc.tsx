import { progressStyle } from "./progress-style.js";
export const options = { define: false, styles: [progressStyle] };
export function ProgressView() {
  return (
    <div part="root">
      <span part="value-text" aria-hidden="true" />
      <div part="track" role="progressbar">
        <div part="range" />
      </div>
    </div>
  );
}
