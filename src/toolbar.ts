import ToolbarView from "./toolbar.generated.js";
import { prepareShadow } from "./naos.js";
import { LabelContext, referencedText } from "./field-label.js";
import { ancestors } from "./i18n.js";
import { direction } from "./interaction.js";
import { setAttribute } from "./dom.js";

const nativeControls =
  "button, a[href], area[href], input:not([type=hidden]), select, textarea, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable=false])";
/** Content that opens over the toolbar, or manages its own Tab stop, is not part of the row. */
const excluded = "[popover], dialog, [role=menu], [role=listbox], [role=dialog], [role=toolbar], hplus-toolbar";
const caretFree = new Set(["button", "submit", "reset", "image", "checkbox", "radio", "range", "color", "file"]);

const isCustom = (element: Element): boolean => element.localName.includes("-");

/** Form fields and hosts that delegate focus act as one control, whatever their shadow root contains. */
function isControl(element: HTMLElement): boolean {
  if (element.matches(nativeControls)) return true;
  if (!isCustom(element)) return false;
  const definition = customElements.get(element.localName) as { formAssociated?: boolean } | undefined;
  return Boolean(definition?.formAssociated || element.shadowRoot?.delegatesFocus);
}

function matchesSafely(element: Element, selector: string): boolean {
  try {
    return element.matches(selector);
  } catch {
    return false;
  }
}

/** A select, combobox, menu button, or date picker whose popup still uses the arrow keys. */
function isOpen(item: Element, origin: Element): boolean {
  return (
    matchesSafely(item, ":open") ||
    matchesSafely(item, ":state(open)") ||
    (origin.getAttribute("aria-expanded") === "true" && origin.hasAttribute("aria-haspopup"))
  );
}

function isEditor(origin: Element): boolean {
  // A date segment already moved within its field, so a key that arrives here leaves it.
  if (origin instanceof HTMLInputElement) return !caretFree.has(origin.type) && !("segment" in origin.dataset);
  return origin instanceof HTMLElement && (origin instanceof HTMLTextAreaElement || origin.isContentEditable);
}

/**
 * Whether the caret can move no further, which lets people walk past a text field without leaving the toolbar.
 * The result is undefined where the browser does not reveal the caret.
 */
function caretAtEdge(origin: Element, key: string): boolean | undefined {
  if (!(origin instanceof HTMLInputElement || origin instanceof HTMLTextAreaElement)) return undefined;
  const { selectionStart: start, selectionEnd: end, value } = origin;
  if (start === null)
    return ["number", "email"].includes(origin.type) && !value && !origin.validity.badInput ? true : undefined;
  const forward =
    key === "ArrowDown" || (key !== "ArrowUp" && (key === "ArrowRight") === (direction(origin) === "ltr"));
  return start === end && start === (forward ? value.length : 0);
}

/** One Tab stop for a row of light-DOM controls. The controls keep their own semantics, values, and events. */
export class HPlusToolbar extends ToolbarView {
  static observedAttributes = ["orientation", "disabled", "aria-label"];
  #root: HTMLElement;
  #items: HTMLElement[] = [];
  /** The tabindex each managed control had before, restored when it leaves the toolbar. */
  #managed = new Map<HTMLElement, string | null>();
  #active?: HTMLElement;
  /** The control that used the toolbar's arrow keys itself, so only Tab can leave it. */
  #held?: HTMLElement;
  #pending = new Set<string>();
  #labelContext = new LabelContext(this, () => this.#label());
  #observer = new MutationObserver(() => this.#refresh());
  // Media queries and stylesheet changes can hide a control without a mutation.
  #resize = new ResizeObserver(() => this.#refresh());

  constructor() {
    super();
    const shadow = prepareShadow(this);
    this.#root = shadow.querySelector("[part=root]")!;
    shadow.querySelector("slot")!.addEventListener("slotchange", () => this.#refresh());
    this.addEventListener("keydown", (event) => this.#navigate(event));
    this.addEventListener("focusin", (event) => {
      const item = this.#itemOf(event);
      if (!item || item === this.#active) return;
      this.#held = undefined;
      this.#activate(item);
    });
    this.addEventListener("focusout", (event) => {
      const held = this.#held;
      if (!held || (event.relatedTarget instanceof Node && held.contains(event.relatedTarget))) return;
      this.#held = undefined;
      // Returning to the same control would trap keyboard users in front of the controls behind it.
      const next = this.#neighbor(held, 1);
      if (next) this.#activate(next);
    });
  }
  override connectedCallback(): void {
    super.connectedCallback();
    // An enclosing fieldset or inert section changes the available controls without touching this element.
    for (const node of ancestors(this))
      this.#observer.observe(
        node,
        node === this
          ? {
              childList: true,
              subtree: true,
              attributes: true,
              // tabindex: a Switch writes its own whenever its state changes.
              attributeFilter: "disabled aria-disabled hidden inert tabindex href type class style".split(" "),
            }
          : { attributes: true, attributeFilter: ["disabled", "hidden", "inert"] },
      );
    this.#labelContext.connect();
    this.#label();
    this.#refresh();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#observer.disconnect();
    this.#resize.disconnect();
    this.#held = undefined;
    for (const item of this.#managed.keys()) this.#release(item);
    this.#items = [];
  }
  attributeChangedCallback(): void {
    this.#label();
  }
  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
  }
  set orientation(value: "horizontal" | "vertical") {
    this.setAttribute("orientation", value);
  }
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", Boolean(value));
  }
  /** Focuses the toolbar's Tab stop. */
  override focus(options?: FocusOptions): void {
    if (!this.disabled) this.#active?.focus(options);
  }

  #label(): void {
    setAttribute(this.#root, "aria-orientation", this.orientation);
    setAttribute(
      this.#root,
      "aria-label",
      referencedText(this, "aria-labelledby") || this.getAttribute("aria-label") || null,
    );
    setAttribute(this.#root, "aria-disabled", this.disabled ? "true" : null);
    // Inert content takes no focus, clicks, or keys, whatever kind of control it is.
    this.#root.inert = this.disabled;
  }

  #collect(parent: Element, result: HTMLElement[] = []): HTMLElement[] {
    const children =
      parent instanceof HTMLSlotElement ? parent.assignedElements({ flatten: true }) : Array.from(parent.children);
    for (const child of children) {
      if (!(child instanceof HTMLElement) || child.matches(excluded)) continue;
      if (isCustom(child) && !customElements.get(child.localName)) this.#awaitDefinition(child.localName);
      const focusable = this.#managed.has(child) || (child.hasAttribute("tabindex") && child.tabIndex >= 0);
      // A control's own descendants, such as a select's options, are not separate stops.
      if (focusable || isControl(child)) result.push(child);
      else this.#collect(child, result);
    }
    return result;
  }
  #awaitDefinition(name: string): void {
    if (this.#pending.has(name)) return;
    this.#pending.add(name);
    void customElements.whenDefined(name).then(() => {
      if (this.isConnected) this.#refresh();
    });
  }
  #available(item: HTMLElement): boolean {
    if (item.matches(":disabled, [disabled], [aria-disabled=true]")) return false;
    const inert = item.closest("[inert]");
    if (inert && inert !== this && this.contains(inert)) return false;
    // Inside a closed section nothing is visible yet, but the toolbar still needs a stop for when it opens.
    return !this.checkVisibility({ visibilityProperty: true }) || item.checkVisibility({ visibilityProperty: true });
  }
  #neighbor(from: HTMLElement, step: number): HTMLElement | undefined {
    const { length } = this.#items;
    const start = this.#items.indexOf(from);
    for (let distance = 1; distance < length; distance++) {
      const item = this.#items[(start + step * distance + length * distance) % length]!;
      if (this.#available(item)) return item;
    }
    return undefined;
  }

  #refresh(): void {
    const previous = this.#items,
      items = this.#collect(this);
    this.#items = items;
    for (const item of this.#managed.keys()) if (!items.includes(item)) this.#release(item);
    for (const item of items) {
      if (this.#managed.has(item)) continue;
      this.#managed.set(item, item.getAttribute("tabindex"));
      this.#resize.observe(item);
    }
    if (this.#active && items.includes(this.#active) && this.#available(this.#active)) this.#activate(this.#active);
    else {
      // Continue at the control that took the lost one's place, then at the one before it.
      const position = this.#active ? Math.max(0, items.indexOf(this.#active), previous.indexOf(this.#active)) : 0;
      const next =
        items.slice(position).find((item) => this.#available(item)) ??
        items.slice(0, position).findLast((item) => this.#available(item));
      this.#activate(next);
    }
  }
  #activate(active: HTMLElement | undefined): void {
    this.#active = active;
    for (const item of this.#items) setAttribute(item, "tabindex", item === active ? "0" : "-1");
  }
  #release(item: HTMLElement): void {
    setAttribute(item, "tabindex", this.#managed.get(item) ?? null);
    this.#managed.delete(item);
    this.#resize.unobserve(item);
  }
  #itemOf(event: Event): HTMLElement | undefined {
    const path = event.composedPath();
    return this.#items.find((item) => path.includes(item));
  }

  #navigate(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
    const keys =
      this.orientation === "vertical"
        ? ["ArrowUp", "ArrowDown"]
        : direction(this) === "rtl"
          ? ["ArrowRight", "ArrowLeft"]
          : ["ArrowLeft", "ArrowRight"];
    const arrow = keys.indexOf(event.key);
    if (arrow < 0 && event.key !== "Home" && event.key !== "End") return;
    const item = this.#itemOf(event);
    if (!item) return;
    const origin = event.composedPath()[0] as Element;
    const open = isOpen(item, origin);
    const atEdge = isEditor(origin) ? arrow >= 0 && caretAtEdge(origin, event.key) : true;
    if (event.defaultPrevented || open || !atEdge) {
      // In a vertical toolbar, the arrow keys that would leave a select open it instead.
      const kept = event.defaultPrevented ? !origin.hasAttribute("data-segment") : atEdge === undefined;
      if (arrow >= 0 && kept && (!open || this.orientation === "vertical")) this.#held = item;
      return;
    }
    event.preventDefault();
    this.#refresh();
    const enabled = this.#items.filter((candidate) => this.#available(candidate));
    const next =
      event.key === "Home" ? enabled[0] : event.key === "End" ? enabled.at(-1) : this.#neighbor(item, arrow ? 1 : -1);
    if (!next) return;
    this.#activate(next);
    next.focus();
  }
}
