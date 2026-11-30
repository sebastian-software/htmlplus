import { fieldStyle } from "./field-style.js";

export const options = { define: false, styles: [fieldStyle] };

export function Field() {
  return <slot />;
}
