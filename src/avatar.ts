import AvatarView from "./avatar.generated.js";
import { setAttribute, setText } from "./dom.js";
import { prepareShadow } from "./naos.js";
import { upgradeProperties } from "./upgrade.js";

/** `idle` means there is no source to load. Every state except `loaded` shows the fallback. */
export type AvatarStatus = "idle" | "loading" | "loaded" | "error";
const statuses: readonly AvatarStatus[] = ["idle", "loading", "loaded", "error"];
const requestAttributes = ["src", "crossorigin", "referrerpolicy"];

export class HPlusAvatar extends AvatarView {
  static observedAttributes = [...requestAttributes, "alt", "fallback", "loading"];
  #internals = this.attachInternals();
  #root: HTMLElement;
  #fallback: HTMLElement;
  #fallbackSlot: HTMLSlotElement;
  #image?: HTMLImageElement;
  #requested = false;
  #status: AvatarStatus = "idle";

  constructor() {
    super();
    const shadow = prepareShadow(this);
    this.#root = shadow.querySelector("[part=root]")!;
    this.#fallback = shadow.querySelector("[part=fallback]")!;
    this.#fallbackSlot = this.#fallback.querySelector("slot")!;
    this.#render();
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["crossOrigin", "referrerPolicy", "loading", "alt", "fallback", "src"]);
    // Moving the element keeps its image; the first connection collects every request attribute first.
    if (!this.#requested) this.#request();
  }
  attributeChangedCallback(name: string, previous: string | null, value: string | null): void {
    if (!requestAttributes.includes(name)) this.#render();
    // Assigning a failed source again retries it, as on a native image.
    else if (previous === value && this.#status !== "error") return;
    else if (this.isConnected && this.#requested) this.#request();
    else this.#requested = false;
  }
  get src(): string {
    return this.getAttribute("src") ?? "";
  }
  set src(value: string) {
    this.setAttribute("src", value);
  }
  get alt(): string {
    return this.getAttribute("alt") ?? "";
  }
  set alt(value: string) {
    this.setAttribute("alt", value);
  }
  get fallback(): string {
    return this.getAttribute("fallback") ?? "";
  }
  set fallback(value: string) {
    this.setAttribute("fallback", value);
  }
  get loading(): "eager" | "lazy" {
    return this.getAttribute("loading")?.toLowerCase() === "lazy" ? "lazy" : "eager";
  }
  set loading(value: "eager" | "lazy") {
    this.setAttribute("loading", value);
  }
  get referrerPolicy(): string {
    return this.getAttribute("referrerpolicy") ?? "";
  }
  set referrerPolicy(value: string) {
    this.setAttribute("referrerpolicy", value);
  }
  get crossOrigin(): string | null {
    return this.getAttribute("crossorigin");
  }
  set crossOrigin(value: string | null) {
    setAttribute(this, "crossorigin", value);
  }
  get status(): AvatarStatus {
    return this.#status;
  }

  /** A fresh image per request cannot show the previous person or report an outdated load. */
  #request(): void {
    this.#requested = true;
    this.#image?.remove();
    this.#image = undefined;
    if (!this.src.trim()) {
      this.#settle("idle");
      return;
    }
    const image = document.createElement("img");
    this.#image = image;
    image.setAttribute("part", "image");
    for (const type of ["load", "error"] as const)
      image.addEventListener(type, () => {
        if (this.#image !== image) return;
        this.#settle(type === "load" ? "loaded" : "error");
        this.dispatchEvent(new Event(type));
      });
    for (const name of ["loading", "crossorigin", "referrerpolicy"]) setAttribute(image, name, this.getAttribute(name));
    this.#root.append(image);
    image.src = this.src;
    // A cached image is already complete, so it never paints the fallback first.
    this.#settle(image.complete && image.naturalWidth > 0 ? "loaded" : "loading");
  }
  #settle(status: AvatarStatus): void {
    this.#status = status;
    this.#render();
  }
  #render(): void {
    const status = this.#status;
    // An empty `alt` marks the avatar as decorative; only a missing one falls back to the visible text.
    const name = this.getAttribute("alt") ?? (this.fallback || null);
    setText(this.#fallbackSlot, this.fallback);
    setAttribute(this.#fallback, "role", name ? "img" : null);
    setAttribute(this.#fallback, "aria-label", name || null);
    setAttribute(this.#fallback, "aria-hidden", name === "" ? "true" : null);
    if (this.#image) {
      setAttribute(this.#image, "alt", name);
      setAttribute(this.#image, "loading", this.getAttribute("loading"));
    }
    for (const part of [this.#root, this.#fallback, this.#image]) if (part) setAttribute(part, "data-state", status);
    for (const item of statuses) {
      if (item === status) this.#internals.states.add(item);
      else this.#internals.states.delete(item);
    }
  }
}
