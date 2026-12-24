import type { NaosVirtualDriver, NaosVirtualSegment } from "@naos-ui/virtual";
import { setAttribute, setText } from "./dom.js";
import type { ListOption, RenderItem } from "./option-choices.js";

type VirtualModule = typeof import("./virtual.js");
let virtualModule: VirtualModule | undefined;
let virtualLoad: Promise<void> | undefined;
let virtualFailed = false;

/** Windowing code loads once, with the first virtual list. */
function loadVirtualModule(): Promise<void> {
  return (virtualLoad ??= import("./virtual.js").then(
    (loaded) => {
      virtualModule = loaded;
    },
    (error: unknown) => {
      // Without windowing the list still works; it renders every row.
      virtualFailed = true;
      reportError(error);
    },
  ));
}

/** First guesses until rows are measured, in pixels. */
const estimatedRow = { vertical: 36, horizontal: 96 };
const maxSpareRows = 64;

interface Row {
  node: HTMLElement;
  label: HTMLElement;
  description: HTMLElement;
  option?: ListOption;
  renderItem?: RenderItem;
}

export interface OptionListState {
  /** Every option, in order. */
  options: readonly ListOption[];
  /** The options that match a query; the same array while there is none. */
  visible: readonly ListOption[];
  selected: ReadonlySet<string>;
  highlighted: string | null;
  /** The whole field is disabled. */
  disabled: boolean;
  virtual: boolean;
  horizontal: boolean;
  /** More options exist than are loaded, so the size of a windowed list is unknown. */
  hasMore: boolean;
  renderItem: RenderItem | undefined;
}

const emptyState: OptionListState = {
  options: [],
  visible: [],
  selected: new Set(),
  highlighted: null,
  disabled: false,
  virtual: false,
  horizontal: false,
  hasMore: false,
  renderItem: undefined,
};

/**
 * Draws option rows and scrolls to them. It compares each state with the previous one, so moving the
 * highlight touches two rows and selecting touches the rows that changed, whatever the size of the list.
 */
export class OptionList {
  #rows = new Map<string, Row>();
  #state = emptyState;
  #container: HTMLElement;
  #driver?: NaosVirtualDriver;
  #driverAxis = false;
  #spacers: HTMLElement[] = [];
  #spare: Row[] = [];
  #indexes?: { of: readonly ListOption[]; byValue: Map<string, number> };
  // A windowed list has rows only while it is on screen, where they can be measured.
  #visibility = new ResizeObserver(() => {
    if (this.#windowed && Boolean(this.#driver) !== this.#onScreen) this.#restart();
  });
  #watching = false;
  /** Waits until the row that was scrolled to has its real size. */
  #settling?: ResizeObserver;

  constructor(
    private readonly scroller: HTMLElement,
    private readonly template: HTMLTemplateElement,
    private readonly optionId: (value: string) => string,
    /** Rows appeared without an update, once windowing loaded or the list came on screen. */
    private readonly restarted: () => void,
  ) {
    this.#container = scroller.querySelector("[data-options]")!;
  }

  update(next: OptionListState): void {
    const last = this.#state;
    this.#state = next;
    if (
      last.options !== next.options ||
      last.visible !== next.visible ||
      last.disabled !== next.disabled ||
      last.virtual !== next.virtual ||
      last.horizontal !== next.horizontal ||
      last.hasMore !== next.hasMore ||
      last.renderItem !== next.renderItem ||
      (this.#windowed && !this.#driver)
    ) {
      this.#render();
      return;
    }
    if (last.selected !== next.selected)
      for (const value of new Set([...last.selected, ...next.selected]))
        if (last.selected.has(value) !== next.selected.has(value)) this.#mark(value);
    if (last.highlighted !== next.highlighted) {
      this.#mark(last.highlighted);
      this.#mark(next.highlighted);
    }
  }

  /** Whether the option has a row that ARIA can refer to. */
  has(value: string): boolean {
    return this.#rows.has(value);
  }

  /** Scrolls the list itself, never the page, as far as needed. Returns false without a row on screen. */
  reveal(value: string): boolean {
    if (this.#driver) {
      const index = this.#indexOf(value);
      if (index === undefined) return false;
      this.#driver.scrollToIndex(index, { align: "nearest" });
      if (!this.#rows.has(value)) this.#render();
      this.#settle(value);
      return true;
    }
    return this.#scrollToRow(value);
  }

  /**
   * The driver scrolls by estimated sizes and gives up on the option when the list could not scroll far enough
   * at first. This observer starts after the driver's, so it runs once the rows around the option are measured.
   */
  #settle(value: string): void {
    this.#settling?.disconnect();
    const row = this.#rows.get(value)?.node;
    if (!row) return;
    this.#settling = new ResizeObserver(() => {
      this.#settling?.disconnect();
      if (this.#driver) this.#scrollToRow(value);
    });
    this.#settling.observe(row);
  }

  #scrollToRow(value: string): boolean {
    const node = this.#rows.get(value)?.node;
    if (!node || !this.#onScreen) return false;
    const { scroller } = this;
    const row = node.getBoundingClientRect(),
      box = scroller.getBoundingClientRect();
    const past = (start: number, end: number, from: number, size: number): number =>
      start < from ? start - from : end > from + size ? Math.min(end - from - size, start - from) : 0;
    const down = past(row.top, row.bottom, box.top + scroller.clientTop, scroller.clientHeight);
    const across = past(row.left, row.right, box.left + scroller.clientLeft, scroller.clientWidth);
    if (down) scroller.scrollTop += down;
    if (across && this.#state.horizontal) scroller.scrollLeft += across;
    return true;
  }

  /** Whether less than half a view of loaded options remains. */
  nearEnd(): boolean {
    if (this.#windowed && !this.#driver) return false;
    const { scroller } = this;
    const [size, total, start] = this.#state.horizontal
      ? [scroller.clientWidth, scroller.scrollWidth, Math.abs(scroller.scrollLeft)]
      : [scroller.clientHeight, scroller.scrollHeight, scroller.scrollTop];
    return size > 0 && total - start - size <= size / 2;
  }

  /** The option an event happened on. */
  valueFrom(event: Event): string | undefined {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[role=option]") : null;
    return target?.dataset.value;
  }

  disconnect(): void {
    this.#watch(false);
    this.#stopWindow();
    // The next update after reconnecting starts over.
    if (this.#state.virtual) this.#state = emptyState;
  }

  get #windowed(): boolean {
    return this.#state.virtual && !virtualFailed;
  }
  get #onScreen(): boolean {
    return this.scroller.clientHeight > 0;
  }
  #watch(active: boolean): void {
    if (active === this.#watching) return;
    this.#watching = active;
    if (active) this.#visibility.observe(this.scroller);
    else this.#visibility.disconnect();
  }
  #restart(): void {
    this.#render();
    this.restarted();
  }

  #indexOf(value: string): number | undefined {
    const { visible } = this.#state;
    if (this.#indexes?.of !== visible)
      this.#indexes = { of: visible, byValue: new Map(visible.map((option, index) => [option.value, index])) };
    return this.#indexes.byValue.get(value);
  }

  /** Starts or stops windowing. Returns false while a windowed list has nothing to draw into. */
  #prepareWindow(): boolean {
    this.#watch(this.#windowed);
    if (!this.#windowed) {
      this.#stopWindow();
      return true;
    }
    if (!virtualModule) {
      void loadVirtualModule().then(() => {
        if (this.#state.virtual && !this.#driver) this.#restart();
      });
      return false;
    }
    const { horizontal } = this.#state;
    if (!this.#onScreen || (this.#driver && this.#driverAxis !== horizontal)) this.#stopWindow();
    if (!this.#onScreen) return false;
    if (!this.#driver) {
      // Rows of the complete list would not take part in windowing.
      this.#clear();
      this.#driverAxis = horizontal;
      this.#driver = virtualModule.scaledContainerDriver(this.#container, {
        axis: horizontal ? "horizontal" : "vertical",
        // Labels wrap and themes change the spacing, so rows are measured rather than assumed equal.
        layout: virtualModule.measuredLayout(estimatedRow[horizontal ? "horizontal" : "vertical"]),
        scroller: this.scroller,
        onRange: () => this.#render(),
      });
    }
    return true;
  }
  #stopWindow(): void {
    this.#settling?.disconnect();
    if (!this.#driver) return;
    this.#driver.destroy();
    this.#driver = undefined;
    this.#clear();
  }
  #clear(): void {
    this.#rows.clear();
    this.#spare = [];
    this.#spacers = [];
    this.#container.replaceChildren();
  }

  #render(): void {
    if (!this.#prepareWindow()) return;
    const { options, visible, highlighted, horizontal, hasMore } = this.#state;
    const driver = this.#driver;
    let source = options;
    let segments: NaosVirtualSegment[] = [{ kind: "items", start: 0, end: options.length }];
    if (driver) {
      source = visible;
      driver.setLength(visible.length);
      // The highlighted row stays in the DOM while scrolled away: `aria-activedescendant` refers to it.
      const active = highlighted === null ? undefined : this.#indexOf(highlighted);
      segments = driver.segments(active === undefined ? [] : [active]);
    }

    const wanted = new Set<string>();
    for (const segment of segments)
      if (segment.kind === "items")
        for (let index = segment.start; index < segment.end; index += 1) wanted.add(source[index]!.value);
    for (const [value, row] of this.#rows) {
      if (wanted.has(value)) continue;
      this.#rows.delete(value);
      row.node.remove();
      driver?.unobserveRow(row.node);
      if (driver && this.#spare.length < maxSpareRows) this.#spare.push(row);
    }

    const shown = driver || visible === options ? undefined : new Set(visible);
    let cursor = this.#container.firstChild;
    const place = (node: HTMLElement): void => {
      if (node === cursor) cursor = cursor.nextSibling;
      else this.#container.insertBefore(node, cursor);
    };
    let spacerCount = 0;
    for (const segment of segments) {
      if (segment.kind === "spacer") {
        const sync = horizontal ? virtualModule!.syncHorizontalSpacer : virtualModule!.syncSpacer;
        const spacer = sync(this.#container, this.#spacers[spacerCount], segment.size);
        this.#spacers[spacerCount] = spacer;
        spacerCount += 1;
        place(spacer);
        continue;
      }
      for (let index = segment.start; index < segment.end; index += 1) {
        const option = source[index]!;
        const row = this.#rows.get(option.value) ?? this.#spare.pop() ?? this.#createRow();
        this.#rows.set(option.value, row);
        this.#fill(row, option);
        this.#mark(option.value);
        const hidden = shown ? !shown.has(option) : false;
        if (row.node.hidden !== hidden) row.node.hidden = hidden;
        setAttribute(row.node, "aria-posinset", driver ? String(index + 1) : null);
        setAttribute(row.node, "aria-setsize", driver ? String(hasMore ? -1 : visible.length) : null);
        place(row.node);
        driver?.observeRow(row.node, index);
      }
    }
    for (const spacer of this.#spacers.splice(spacerCount)) spacer.remove();
  }

  #createRow(): Row {
    const node = this.template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    return {
      node,
      label: node.querySelector("[part=option-label]")!,
      description: node.querySelector("[part=option-description]")!,
    };
  }

  #fill(row: Row, option: ListOption): void {
    const { renderItem } = this.#state;
    if (row.option === option && row.renderItem === renderItem) return;
    const { node, label, description } = row;
    if (renderItem) label.replaceChildren(renderItem(option.item));
    else if (row.renderItem) label.replaceChildren(option.label);
    else setText(label, option.label);
    setText(description, option.description);
    setAttribute(node, "id", this.optionId(option.value));
    setAttribute(node, "data-value", option.value);
    node.toggleAttribute("data-disabled", option.disabled);
    // The name comes from the content, unless custom content has no text.
    setAttribute(node, "aria-label", renderItem && !label.textContent?.trim() ? option.label : null);
    setAttribute(node, "aria-description", option.description || null);
    row.option = option;
    row.renderItem = renderItem;
  }

  /** Writes the state that changes while the options stay the same. */
  #mark(value: string | null): void {
    const row = value === null ? undefined : this.#rows.get(value);
    if (!row) return;
    const { node } = row;
    const selected = this.#state.selected.has(value!);
    setAttribute(node, "part", selected ? "option selected-option" : "option");
    setAttribute(node, "aria-selected", String(selected));
    setAttribute(node, "aria-disabled", String(this.#state.disabled || row.option!.disabled));
    node.toggleAttribute("data-highlighted", this.#state.highlighted === value);
  }
}
