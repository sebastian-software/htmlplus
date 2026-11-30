import { fieldLabel, referencedText } from "./field-label.js";
import type { TextFieldControl } from "./text-field-base.js";
export function label(host: TextFieldControl): void {
  host.input.setAttribute("aria-label", fieldLabel(host, host.labels, "Text field"));
  host.input.setAttribute("aria-description", referencedText(host, "aria-describedby"));
}
