import Field from "./field.generated.js";
import { prepareShadow } from "./naos.js";

/** Presentation only: the original light-DOM control owns every native form behavior. */
export class HPlusField extends Field {
  constructor() {
    super();
    prepareShadow(this);
  }
  override focus(options?: FocusOptions): void {
    this.querySelector<HTMLElement>("input:not([type=hidden]), textarea, select")?.focus(options);
  }
}
