import AccordionView from "./accordion.generated.js";
import { prepareShadow } from "./naos.js";
import { SdkParts } from "./sdk-parts.js";
import { accordion } from "@ui-sdk/core/accordion";
import { upgradeProperties } from "./upgrade.js";
import { createIcon } from "./icons.js";
import { interactionId } from "./interaction.js";
import { setAttribute, setInactive, setText } from "./dom.js";
import { readSections, sectionsChanged, containsFocus, reconcileChildren } from "./sections.js";
import type { Section } from "./sections.js";

interface Entry {
  section: Section;
  item: HTMLDivElement;
  heading: HTMLHeadingElement;
  trigger: HTMLButtonElement;
  label: HTMLSpanElement;
  indicator: SVGSVGElement;
  content: HTMLDivElement;
  slot: HTMLSlotElement;
}

export class HPlusAccordion extends AccordionView {
  static observedAttributes = ["value", "multiple", "disabled", "dir", "heading-level"];
  #root = prepareShadow(this);
  #row = this.#root.querySelector("template")!;
  #container: HTMLDivElement;
  #id = interactionId("accordion");
  #value: string[] = [];
  #initialized = false;
  #revealingInvalid = false;
  #entries: Entry[] = [];
  #behavior?: ReturnType<typeof accordion>;
  #bindings = new SdkParts();
  #observer = new MutationObserver((records) => {
    if (sectionsChanged(records, this)) this.#refresh();
  });

  constructor() {
    super();
    this.#container = this.#root.querySelector("[part=root]")!;
    this.addEventListener(
      "invalid",
      (event) => {
        const entry = this.#entries.find(
          ({ section }) => event.target instanceof Node && section.element.contains(event.target),
        );
        if (!entry) return;
        if (this.#revealingInvalid) {
          if (!this.#value.includes(entry.section.value)) event.preventDefault();
          return;
        }
        this.#revealingInvalid = true;
        // Native validation may run microtask checkpoints between invalid events.
        setTimeout(() => {
          this.#revealingInvalid = false;
        }, 0);
        if (!this.#value.includes(entry.section.value))
          this.value = this.multiple ? [...this.#value, entry.section.value] : [entry.section.value];
        // Flush the newly revealed inert subtree before native validation moves focus.
        entry.content.getBoundingClientRect();
      },
      true,
    );
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, ["value"]);
    this.#refresh();
    this.#behavior = accordion(this.#props());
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
      this.#value = this.#declaredValue();
      this.#initialized = true;
    }
    if (this.isConnected) this.#refresh();
  }
  get value(): string[] {
    return [...this.#value];
  }
  set value(value: string[]) {
    if (!Array.isArray(value) || !value.every((item) => typeof item === "string"))
      throw new TypeError("hplus-accordion.value must be an array of strings.");
    this.#setValue(value, false);
  }
  get multiple(): boolean {
    return this.hasAttribute("multiple");
  }
  set multiple(value: boolean) {
    this.toggleAttribute("multiple", Boolean(value));
  }
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", Boolean(value));
  }

  #declaredValue(): string[] {
    try {
      const value: unknown = JSON.parse(this.getAttribute("value") ?? "[]");
      return Array.isArray(value) && value.every((item) => typeof item === "string") ? value : [];
    } catch {
      return [];
    }
  }
  #normalize(value: string[]): string[] {
    const known = new Set(this.#entries.map(({ section }) => section.value));
    const next = [...new Set(value)].filter((item) => known.has(item));
    return this.multiple ? next : next.slice(0, 1);
  }
  #props() {
    return {
      value: this.#value,
      multiple: this.multiple,
      collapsible: true,
      disabled: this.disabled,
      id: this.#id,
      keepMounted: true,
      onValueChange: (value: string[]) => this.#setValue(value, true),
    };
  }
  #setValue(value: string[], user: boolean): void {
    const next = this.isConnected ? this.#normalize(value) : [...value];
    const changed = JSON.stringify(next) !== JSON.stringify(this.#value);
    const returnFocus = this.#entries.find(({ section }) => !next.includes(section.value) && containsFocus(section));
    this.#value = next;
    this.#initialized = true;
    this.#behavior?.setOptions(this.#props());
    this.#render();
    if (returnFocus && !returnFocus.trigger.disabled) returnFocus.trigger.focus();
    if (user && changed)
      this.dispatchEvent(
        new CustomEvent("valuechange", { detail: { value: this.value }, bubbles: true, composed: true }),
      );
  }
  #refresh(): void {
    const previous = new Map(this.#entries.map((entry) => [entry.section.element, entry]));
    const sections = readSections(this, this.#id);
    const declaredLevel = Number(this.getAttribute("heading-level") ?? 3);
    const level = Number.isInteger(declaredLevel) && declaredLevel >= 1 && declaredLevel <= 6 ? declaredLevel : 3;
    this.#entries = sections.map((section) => {
      let entry = previous.get(section.element);
      if (!entry) {
        const item = this.#row.content.firstElementChild!.cloneNode(true) as HTMLDivElement;
        const heading = item.querySelector("h3")!;
        const trigger = heading.querySelector("button")!;
        trigger.addEventListener("keydown", (event) => {
          const enabled = this.#entries.map((entry) => entry.trigger).filter((button) => !button.disabled);
          const index = enabled.indexOf(trigger);
          if (index < 0) return;
          const target =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? enabled.length - 1
                : event.key === "ArrowDown"
                  ? (index + 1) % enabled.length
                  : event.key === "ArrowUp"
                    ? (index + enabled.length - 1) % enabled.length
                    : -1;
          if (target < 0) return;
          event.preventDefault();
          enabled[target]?.focus();
        });
        trigger.disabled = this.disabled || section.disabled;
        const label = trigger.querySelector("span")!;
        const indicator = createIcon("chevron-down");
        indicator.setAttribute("part", "indicator");
        trigger.append(indicator);
        const content = item.querySelector<HTMLDivElement>("[part=content]")!;
        const slot = content.querySelector("slot")!;
        entry = { section, item, heading, trigger, label, indicator, content, slot };
      }
      entry.section = section;
      setText(entry.label, section.label);
      setAttribute(entry.slot, "name", section.slot);
      setAttribute(entry.heading, "aria-level", String(level));
      return entry;
    });
    this.#bindings.retain([
      this.#container,
      ...this.#entries.flatMap(({ item, trigger, indicator, content }) => [item, trigger, indicator, content]),
    ]);
    reconcileChildren(
      this.#container,
      this.#entries.map(({ item }) => item),
    );
    if (!this.#initialized) this.#value = this.#declaredValue();
    this.#value = this.#normalize(this.#value);
    this.#initialized = true;
    this.#behavior?.setOptions(this.#props());
    this.#render();
  }
  #render(): void {
    const api = this.#behavior;
    if (!api) return;
    this.#bindings.apply(this.#container, api.part("root"));
    const hostDisabled = this.disabled;
    for (const entry of this.#entries) {
      const props = { value: entry.section.value, disabled: hostDisabled || entry.section.disabled };
      const open = this.#value.includes(props.value);
      this.#bindings.apply(entry.item, api.part("item", props));
      this.#bindings.apply(entry.trigger, api.part("trigger", props));
      if (entry.trigger.disabled !== props.disabled) entry.trigger.disabled = props.disabled;
      setAttribute(entry.item, "data-state", open ? "open" : "closed");
      setInactive(entry.content, !open);
      this.#bindings.apply(entry.content, api.part("panel", props));
    }
  }
}
