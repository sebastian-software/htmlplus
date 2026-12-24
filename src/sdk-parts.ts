import type { Part } from "@ui-sdk/core";
import { applyAttrs, attrs, bind, connect, releaseAttrs, subscribe } from "@ui-sdk/core/renderer";

/** Connect SDK slots to the existing shadow DOM. Child nodes survive value and option changes. */
export class SdkParts {
  #bound = new Map<Element, { part: Part; render(): void; release(): void }>();
  /** Binds once per part; later calls only render. `omit` lists attributes the element manages itself. */
  apply(element: HTMLElement, part: Part, omit: readonly string[] = []): void {
    const current = this.#bound.get(element);
    if (current?.part === part) {
      current.render();
      return;
    }
    current?.release();
    const render = () => {
      const attributes = attrs(part);
      for (const name of omit) delete attributes[name];
      applyAttrs(element, attributes, "htmlplus");
    };
    render();
    const disconnect = connect(part, element);
    const unbind = bind(part, element);
    const unsubscribe = subscribe(part, render);
    this.#bound.set(element, {
      part,
      render,
      release() {
        unsubscribe();
        unbind();
        disconnect();
        releaseAttrs(element, "htmlplus");
      },
    });
    // Binding can itself change state, such as the element an SDK part belongs to.
    render();
  }
  retain(elements: Iterable<Element>): void {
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
