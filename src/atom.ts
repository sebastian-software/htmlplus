import AtomView from "./atom.generated.js";
import { prepareShadow } from "./naos.js";
import { setAttribute, setText } from "./dom.js";

export type AtomPlacement = "start" | "end" | "top" | "bottom";
const placements: readonly string[] = ["start", "end", "top", "bottom"];
const graphics = "svg, img, picture, canvas, video";

const hidden = (node: Node): boolean => node instanceof HTMLElement && Boolean(node.hidden);
/** Comments, whitespace between tags, and hidden nodes occupy no space, so they must not reserve a gap either. */
const hasText = (node: Node): boolean => !hidden(node) && Boolean(node.textContent?.trim());
const isLabel = (node: Node): boolean =>
  hasText(node) ||
  (node instanceof Element && !hidden(node) && (node.matches(graphics) || !!node.querySelector(graphics)));

/** One icon and one line of text. It has no role of its own beside a visible label. */
export class HPlusAtom extends AtomView {
  static observedAttributes = ["label", "placement", "aria-label", "aria-labelledby"];
  #internals = this.attachInternals();
  #icon: HTMLElement;
  #label: HTMLElement;
  #text: HTMLElement;
  // slotchange covers assignment; text edited in place and later `hidden` changes need an observer.
  #observer = new MutationObserver(() => this.#render());

  constructor() {
    super();
    const shadow = prepareShadow(this);
    this.#icon = shadow.querySelector("[part=icon]")!;
    this.#label = shadow.querySelector("[part=label]")!;
    this.#text = shadow.querySelector("[data-label]")!;
    shadow.addEventListener("slotchange", () => this.#render());
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.#observer.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden"],
    });
    this.#render();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer.disconnect();
  }
  attributeChangedCallback(): void {
    this.#render();
  }
  get label(): string {
    return this.getAttribute("label") ?? "";
  }
  set label(value: string | null | undefined) {
    setAttribute(this, "label", value === null || value === undefined ? null : String(value));
  }
  get placement(): AtomPlacement {
    const value = this.getAttribute("placement") ?? "";
    return placements.includes(value) ? (value as AtomPlacement) : "start";
  }
  set placement(value: AtomPlacement) {
    this.setAttribute("placement", value);
  }

  #render(): void {
    const icons = this.#icon.querySelector("slot")!.assignedNodes({ flatten: true });
    const labels = this.#label.querySelector("slot")!.assignedNodes({ flatten: true });
    const slotted = labels.some(isLabel);
    setText(this.#text, slotted ? "" : this.label);
    const hasLabel = slotted || Boolean(this.label.trim());
    // Icon fonts put an empty element in the slot, so any visible element counts.
    const hasIcon = icons.some((node) => (node instanceof Element && !hidden(node)) || hasText(node));
    this.#icon.hidden = !hasIcon;
    this.#label.hidden = !hasLabel;
    const named = this.hasAttribute("aria-label") || this.hasAttribute("aria-labelledby");
    // The label or the host's name speaks for the icon. Otherwise the icon may name itself, such as with an SVG title.
    setAttribute(this.#icon, "aria-hidden", hasLabel || named ? "true" : null);
    this.#internals.role = hasIcon && !hasLabel && named ? "img" : null;
    for (const [state, active] of [
      ["icon-only", hasIcon && !hasLabel],
      ["label-only", hasLabel && !hasIcon],
    ] as const) {
      if (active) this.#internals.states.add(state);
      else this.#internals.states.delete(state);
    }
  }
}
