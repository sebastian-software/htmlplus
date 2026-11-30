import type { Part } from "@ui-sdk/core";
import { applyAttrs, attrs, bind, connect, releaseAttrs, subscribe } from "@ui-sdk/core/renderer";

/** Connect SDK slots to the existing shadow DOM. Child nodes survive value and option changes. */
export class SdkParts {
  #bound = new Map<HTMLElement, { part: Part; release(): void }>();
  apply(element: HTMLElement, part: Part, omit: readonly string[] = []): void {
    const current = this.#bound.get(element);
    const render = () => {
      const attributes = attrs(part);
      for (const name of omit) delete attributes[name];
      applyAttrs(element, attributes, "htmlplus");
    };
    if (current?.part !== part) {
      current?.release();
      render();
      const disconnect = connect(part, element);
      const unbind = bind(part, element);
      const unsubscribe = subscribe(part, render);
      this.#bound.set(element, {
        part,
        release() {
          unsubscribe();
          unbind();
          disconnect();
          releaseAttrs(element, "htmlplus");
        },
      });
    }
    render();
  }
  retain(elements: Element[]): void {
    const keep = new Set(elements);
    for (const [element, entry] of this.#bound)
      if (!keep.has(element)) {
        entry.release();
        this.#bound.delete(element);
      }
  }
  clear(): void {
    this.retain([]);
  }
}
