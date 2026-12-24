import CollapsibleView from "./collapsible.generated.js";
import { setAttribute, setInactive, setText } from "./dom.js";
import { createIcon } from "./icons.js";
import { prepareShadow } from "./naos.js";
import { upgradeProperties } from "./upgrade.js";

/** One disclosure. The `open` attribute is the live state, as on a native `<details>`. */
export class HPlusCollapsible extends CollapsibleView {
  static observedAttributes = ["open", "disabled", "label"];
  #root: HTMLElement;
  #trigger: HTMLButtonElement;
  #label: HTMLSlotElement;
  #indicator = createIcon("chevron-down");
  #content: HTMLElement;

  constructor() {
    super();
    const shadow = prepareShadow(this);
    this.#root = shadow.querySelector("[part=root]")!;
    this.#trigger = shadow.querySelector("button")!;
    this.#label = this.#trigger.querySelector("slot")!;
    this.#content = shadow.querySelector("[part=content]")!;
    this.#indicator.setAttribute("part", "indicator");
    this.#trigger.append(this.#indicator);
    this.#trigger.addEventListener("click", () => {
      this.open = !this.open;
      this.dispatchEvent(new CustomEvent("openchange", { detail: { open: this.open }, bubbles: true, composed: true }));
    });
    // Invalid events don't bubble, but slotted fields pass the content region while capturing.
    this.#content.addEventListener(
      "invalid",
      () => {
        if (this.open) return;
        this.open = true;
        // Flush the revealed inert subtree before native validation moves focus into it.
        this.#content.getBoundingClientRect();
      },
      true,
    );
    this.#render();
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["open", "disabled", "label"]);
  }
  attributeChangedCallback(): void {
    this.#render();
  }
  get open(): boolean {
    return this.hasAttribute("open");
  }
  set open(value: boolean) {
    this.toggleAttribute("open", Boolean(value));
  }
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", Boolean(value));
  }
  get label(): string {
    return this.getAttribute("label") ?? "";
  }
  set label(value: string) {
    this.setAttribute("label", value);
  }
  override focus(options?: FocusOptions): void {
    this.#trigger.focus(options);
  }

  #render(): void {
    const open = this.open;
    // Focus-within follows slotted content, including editors in nested shadow roots.
    const returnFocus = !open && !this.#content.inert && this.#content.matches(":focus-within");
    setText(this.#label, this.label || "Details");
    this.#trigger.disabled = this.disabled;
    setAttribute(this.#trigger, "aria-expanded", String(open));
    for (const part of [this.#root, this.#trigger, this.#indicator, this.#content])
      setAttribute(part, "data-state", open ? "open" : "closed");
    setInactive(this.#content, !open);
    if (returnFocus) this.#trigger.focus();
  }
}
