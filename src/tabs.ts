import TabsView from "./tabs.generated.js";
import { prepareShadow } from "./naos.js";
import { SdkParts } from "./sdk-parts.js";
import { tabs } from "@ui-sdk/core/tabs";
import { upgradeProperties } from "./upgrade.js";
import { direction, interactionId } from "./interaction.js";
import { setAttribute, setInactive, setText } from "./dom.js";
import { readSections, sectionsChanged, containsFocus, reconcileChildren } from "./sections.js";
import type { Section } from "./sections.js";

interface Entry {
  section: Section;
  trigger: HTMLButtonElement;
  panel: HTMLDivElement;
  slot: HTMLSlotElement;
}

export class HPlusTabs extends TabsView {
  static observedAttributes = ["value", "disabled", "orientation", "activation-mode", "dir", "aria-label"];
  #root = prepareShadow(this);
  #row = this.#root.querySelector("template")!;
  #container: HTMLDivElement;
  #list: HTMLDivElement;
  #panels: HTMLDivElement;
  #id = interactionId("tabs");
  #value = "";
  #initialized = false;
  /** The tab that arrow keys moved focus to, until the selection changes. */
  #roved?: string;
  #revealingInvalid = false;
  #entries: Entry[] = [];
  #behavior?: ReturnType<typeof tabs>;
  #bindings = new SdkParts();
  #observer = new MutationObserver((records) => {
    if (sectionsChanged(records, this)) this.#refresh();
  });

  constructor() {
    super();
    this.#container = this.#root.querySelector("[part=root]")!;
    this.#list = this.#root.querySelector("[part=list]")!;
    this.#panels = this.#root.querySelector("[part=panels]")!;
    // Registered before the SDK binds the list. It counts natively disabled tabs as stops, so keys stay here.
    this.#list.addEventListener("keydown", (event) => this.#navigate(event));
    this.addEventListener(
      "invalid",
      (event) => {
        const entry = this.#entries.find(
          ({ section }) => event.target instanceof Node && section.element.contains(event.target),
        );
        if (!entry) return;
        if (this.#revealingInvalid) {
          if (entry.section.value !== this.#value) event.preventDefault();
          return;
        }
        this.#revealingInvalid = true;
        // Preserve the first invalid panel through the browser's whole validation task.
        setTimeout(() => {
          this.#revealingInvalid = false;
        }, 0);
        this.value = entry.section.value;
        // Flush the newly revealed inert subtree before native validation moves focus.
        entry.panel.getBoundingClientRect();
      },
      true,
    );
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["value"]);
    this.#refresh();
    this.#behavior = tabs(this.#props());
    this.#render();
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-value", "data-label", "data-disabled"],
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer.disconnect();
    this.#bindings.clear();
    this.#behavior?.destroy();
    this.#behavior = undefined;
  }
  attributeChangedCallback(name: string): void {
    if (name === "value") {
      this.#value = this.getAttribute("value") ?? "";
      this.#initialized = true;
    }
    if (this.isConnected) this.#refresh();
  }
  get value(): string {
    return this.#value;
  }
  set value(value: string) {
    this.#setValue(String(value), false);
  }
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", Boolean(value));
  }
  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
  }
  set orientation(value: "horizontal" | "vertical") {
    this.setAttribute("orientation", value);
  }
  get activationMode(): "automatic" | "manual" {
    return this.getAttribute("activation-mode") === "manual" ? "manual" : "automatic";
  }
  set activationMode(value: "automatic" | "manual") {
    this.setAttribute("activation-mode", value);
  }

  #normalize(value: string): string {
    return (
      this.#entries.find(({ section }) => section.value === value)?.section.value ??
      this.#entries.find(({ section }) => !section.disabled)?.section.value ??
      this.#entries[0]?.section.value ??
      ""
    );
  }
  /** The enabled tab that Tab reaches: the roved one, else the selected one, else the first. */
  get #tabStop(): Entry | undefined {
    const enabled = this.#enabled;
    return (
      enabled.find(({ section }) => section.value === this.#roved) ??
      enabled.find(({ section }) => section.value === this.#value) ??
      enabled[0]
    );
  }
  get #enabled(): Entry[] {
    return this.disabled ? [] : this.#entries.filter(({ section }) => !section.disabled);
  }
  #navigate(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const enabled = this.#enabled;
    const index = enabled.findIndex(({ trigger }) => trigger === event.target);
    if (index < 0) return;
    const keys =
      this.orientation === "vertical"
        ? ["ArrowUp", "ArrowDown"]
        : direction(this) === "rtl"
          ? ["ArrowRight", "ArrowLeft"]
          : ["ArrowLeft", "ArrowRight"];
    const step = keys.indexOf(event.key);
    if (step < 0 && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? enabled[0]!
        : event.key === "End"
          ? enabled.at(-1)!
          : enabled[(index + (step ? 1 : -1) + enabled.length) % enabled.length]!;
    this.#roved = next.section.value;
    this.#renderTabStop();
    next.trigger.focus();
    if (this.activationMode === "automatic")
      this.#behavior?.api.setValue(next.section.value, { reason: "list-navigation", event });
  }
  #props() {
    return {
      value: this.#value || null,
      orientation: this.orientation,
      activation: this.activationMode,
      id: this.#id,
      keepMounted: true,
      onValueChange: (value: string | null) => this.#setValue(value ?? "", true),
    };
  }
  #setValue(value: string, user: boolean): void {
    const next = this.isConnected ? this.#normalize(value) : value;
    const changed = next !== this.#value;
    const returnFocus = this.#entries.some(({ section }) => section.value !== next && containsFocus(section));
    this.#value = next;
    this.#roved = undefined;
    this.#initialized = true;
    this.#behavior?.setOptions(this.#props());
    this.#render();
    if (returnFocus) this.#entries.find(({ section }) => section.value === next)?.trigger.focus();
    if (user && changed)
      this.dispatchEvent(
        new CustomEvent("valuechange", { detail: { value: this.value }, bubbles: true, composed: true }),
      );
  }
  #refresh(): void {
    const previous = new Map(this.#entries.map((entry) => [entry.section.element, entry]));
    this.#entries = readSections(this, this.#id).map((section) => {
      let entry = previous.get(section.element);
      if (!entry) {
        const row = this.#row.content.cloneNode(true) as DocumentFragment;
        const trigger = row.querySelector("button")!;
        const panel = row.querySelector("div")!;
        const slot = panel.querySelector("slot")!;
        entry = { section, trigger, panel, slot };
      }
      entry.section = section;
      setText(entry.trigger, section.label);
      setAttribute(entry.slot, "name", section.slot);
      return entry;
    });
    this.#bindings.retain([
      this.#container,
      this.#list,
      ...this.#entries.flatMap(({ trigger, panel }) => [trigger, panel]),
    ]);
    reconcileChildren(
      this.#list,
      this.#entries.map(({ trigger }) => trigger),
    );
    reconcileChildren(
      this.#panels,
      this.#entries.map(({ panel }) => panel),
    );
    if (!this.#initialized) this.#value = this.getAttribute("value") ?? "";
    this.#value = this.#normalize(this.#value);
    this.#initialized = true;
    this.#behavior?.setOptions(this.#props());
    this.#render();
  }
  #render(): void {
    const api = this.#behavior;
    if (!api) return;
    this.#bindings.apply(this.#container, api.part("root"));
    this.#bindings.apply(this.#list, api.part("list"));
    setAttribute(this.#list, "aria-label", this.getAttribute("aria-label") || "Sections");
    const hostDisabled = this.disabled;
    for (const { section, trigger, panel } of this.#entries) {
      const disabled = hostDisabled || section.disabled;
      const selected = section.value === this.#value;
      this.#bindings.apply(trigger, api.part("tab", { value: section.value, disabled }), ["tabindex"]);
      if (trigger.disabled !== disabled) trigger.disabled = disabled;
      setAttribute(trigger, "part", selected ? "tab selected-tab" : "tab");
      setInactive(panel, !selected);
      this.#bindings.apply(panel, api.part("panel", { value: section.value }));
    }
    this.#renderTabStop();
  }
  #renderTabStop(): void {
    const stop = this.#tabStop;
    for (const entry of this.#entries) setAttribute(entry.trigger, "tabindex", entry === stop ? "0" : "-1");
  }
}
