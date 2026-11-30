import { bindLayer } from "@ui-sdk/core";
import { calendar, type CalendarGridState, type CalendarWeekdayState } from "@ui-sdk/core/calendar";
import { partState } from "@ui-sdk/core/renderer";
import { CalendarDate, parseDate } from "@internationalized/date";
import { localToday } from "./date-value.js";
import { SdkParts } from "./sdk-parts.js";

interface PickerState {
  value: CalendarDate[];
  min: CalendarDate;
  max: CalendarDate;
  locale: string;
  startOfWeek?: number;
  disabled: boolean;
  readOnly: boolean;
}

/** The calendar owns navigation. The host owns edited values, including unfinished ranges. */
export class CalendarViews {
  #behavior?: ReturnType<typeof calendar>;
  #parts = new SdkParts();
  #view: "day" | "month" | "year" = "day";
  #key = "";
  #hover = "";
  #state?: PickerState;
  #dismiss?: () => void;
  #table: HTMLTableElement;
  #viewRoot: HTMLElement;
  #head: HTMLTableSectionElement;
  #body: HTMLTableSectionElement;
  #trigger: HTMLButtonElement;
  #heading: HTMLButtonElement;
  #positioner: HTMLElement;
  #weekday: HTMLTemplateElement;
  #cell: HTMLTemplateElement;
  #previous: HTMLButtonElement;
  #next: HTMLButtonElement;
  #open = false;
  get open(): boolean {
    return this.#open;
  }

  constructor(
    private content: HTMLElement,
    private range: boolean,
    private commit: (values: string[]) => void,
    private openChanged: (open: boolean) => void,
  ) {
    const root = content.getRootNode() as ShadowRoot;
    this.#positioner = content.parentElement!;
    this.#trigger = root.querySelector("[part=trigger]")!;
    this.#heading = content.querySelector("[part=view-button]")!;
    this.#previous = content.querySelector("[part=prev-button]")!;
    this.#next = content.querySelector("[part=next-button]")!;
    this.#previous.addEventListener("click", () => this.#step(-1));
    this.#next.addEventListener("click", () => this.#step(1));
    this.#heading.addEventListener("click", () => {
      this.#view = this.#view === "day" ? "month" : this.#view === "month" ? "year" : "day";
      this.#render();
    });
    // Safari can delegate mouse focus back to the editor when pressing a shadow button.
    content.addEventListener("mousedown", (event) => {
      const button = (event.target as Element).closest("button");
      if (event.button !== 0 || !button) return;
      event.preventDefault();
      if (!button.hasAttribute("data-outside")) button.focus();
    });
    this.#weekday = content.querySelector("template[data-weekday]")!;
    this.#cell = content.querySelector("template[data-cell]")!;
    this.#viewRoot = content.querySelector("[part=view]")!;
    this.#table = this.#viewRoot.querySelector("table")!;
    this.#head = this.#table.tHead!;
    this.#body = this.#table.tBodies[0]!;
    this.#body.addEventListener("pointerover", (event) => {
      const button = (event.target as Element).closest("button");
      this.#hover = button?.dataset.value ?? "";
      this.#decorateDays();
    });
    this.#body.addEventListener("focusin", (event) => {
      this.#hover = (event.target as HTMLElement).dataset.value ?? "";
      this.#decorateDays();
    });
    this.#body.addEventListener("pointerleave", () => {
      this.#hover = "";
      this.#decorateDays();
    });
  }
  update(state: PickerState): void {
    this.#state = state;
    if (this.#behavior) {
      this.#behavior.setOptions(this.#options());
      this.#render();
    }
  }
  #options() {
    const state = this.#state!;
    return {
      id: `${this.#trigger.id}-calendar`,
      locale: state.locale,
      weekStartsOn: state.startOfWeek,
      weekdayFormat: "narrow" as const,
      fixedWeeks: true,
      min: state.min.toString(),
      max: state.max.toString(),
      disabled: state.disabled,
      readOnly: state.readOnly,
      value: null,
      onMonthChange: () => queueMicrotask(() => this.#render()),
      onFocusedChange: (date: string) =>
        queueMicrotask(() => {
          if (
            this.#open &&
            this.#view === "day" &&
            this.#behavior?.get().focused === date &&
            !this.#body.contains(
              this.content.getRootNode() instanceof ShadowRoot
                ? (this.content.getRootNode() as ShadowRoot).activeElement
                : null,
            )
          ) {
            this.#day(date)?.focus();
          }
        }),
      onValueChange: (value: unknown, details: { event?: Event }) => {
        if (typeof value === "string")
          this.#pick(
            value,
            details.event instanceof KeyboardEvent ||
              (details.event instanceof MouseEvent && details.event.detail === 0),
          );
      },
    };
  }
  show(focusDate: CalendarDate): void {
    if (this.#open || !this.#trigger.isConnected || !this.#state || this.#state.disabled || this.#state.readOnly)
      return;
    this.#view = "day";
    this.#key = "";
    this.#open = true;
    const date = focusDate.toString();
    this.#behavior = calendar({
      ...this.#options(),
      defaultMonth: date.slice(0, 7),
      today: localToday().toString(),
    });
    this.#positioner.hidden = false;
    this.#positioner.showPopover();
    this.#render();
    this.#day(date)?.focus();
    this.#dismiss = bindLayer(this.content, {
      contains: (node) => this.#trigger.contains(node) || this.content.contains(node),
      onDismiss: (reason) => this.close(reason === "escape-key"),
    });
    this.openChanged(true);
  }
  close(restore = false): void {
    if (!this.#open) return;
    this.#open = false;
    this.#dismiss?.();
    this.#dismiss = undefined;
    this.#parts.clear();
    this.#behavior?.destroy();
    this.#behavior = undefined;
    this.#key = this.#hover = "";
    if (this.#positioner.matches(":popover-open")) this.#positioner.hidePopover();
    this.#positioner.hidden = true;
    this.openChanged(false);
    if (restore) this.#trigger.focus();
  }
  #day(date: string) {
    return this.#body.querySelector<HTMLButtonElement>(`[part~=day][data-value="${date}"]`);
  }
  #pick(date: string, keyboard = false) {
    const state = this.#state!;
    if (!this.#open || state.disabled || state.readOnly || date < state.min.toString() || date > state.max.toString())
      return;
    const [start, end] = state.value;
    const values = this.range && start && !end ? [start.toString(), date].sort() : [date];
    this.commit(values);
    if (!this.range || values.length === 2) this.close(true);
    else {
      const start = parseDate(date);
      const next = keyboard && start.compare(state.max) < 0 ? start.add({ days: 1 }).toString() : date;
      this.#behavior?.api.setMonth(next.slice(0, 7));
      this.#render();
      this.#day(next)?.focus();
    }
  }
  #step(amount: number) {
    const api = this.#behavior?.api;
    if (!api) return;
    if (this.#view === "day") amount > 0 ? api.next() : api.previous();
    else {
      const [year, month] = api.getMonth().split("-").map(Number);
      api.setMonth(
        new CalendarDate(year!, month!, 1)
          .add({ years: amount * (this.#view === "year" ? 10 : 1) })
          .toString()
          .slice(0, 7),
      );
    }
    this.#render();
  }
  #render() {
    const sdk = this.#behavior;
    if (!sdk || !this.#open) return;
    const state = this.#state!;
    const month = sdk.api.getMonth(),
      year = Number(month.slice(0, 4)),
      decade = Math.floor(year / 10) * 10;
    const grid: CalendarGridState = partState(sdk.part("grid"));
    const numbers = new Intl.NumberFormat(state.locale, { useGrouping: false });
    const first = this.#view === "day" ? month : this.#view === "month" ? year : decade;
    const last = this.#view === "year" ? decade + 9 : first;
    const min = this.#view === "day" ? state.min.toString().slice(0, 7) : state.min.year;
    const max = this.#view === "day" ? state.max.toString().slice(0, 7) : state.max.year;
    this.#previous.disabled = first <= min;
    this.#next.disabled = last >= max;
    this.#heading.lang = state.locale;
    this.#heading.textContent =
      this.#view === "day"
        ? grid.label
        : this.#view === "month"
          ? numbers.format(year)
          : `${numbers.format(decade)} – ${numbers.format(decade + 9)}`;
    this.#heading.setAttribute("aria-label", `${this.#heading.textContent}: change calendar view`);
    this.#table.setAttribute("aria-label", this.#heading.textContent);
    this.#previous.setAttribute(
      "aria-label",
      `Previous ${this.#view === "day" ? "month" : this.#view === "month" ? "year" : "decade"}`,
    );
    this.#next.setAttribute(
      "aria-label",
      `Next ${this.#view === "day" ? "month" : this.#view === "month" ? "year" : "decade"}`,
    );
    this.#viewRoot.setAttribute("part", `view ${this.#view}-view`);
    this.#table.lang = state.locale;
    const key = [this.#view, month, state.locale, state.startOfWeek, state.min, state.max].join("|");
    if (key !== this.#key) {
      this.#key = key;
      this.#parts.clear();
      this.#head.replaceChildren();
      this.#body.replaceChildren();
      if (this.#view === "day") {
        const row = this.#head.insertRow();
        for (let index = 0; index < 7; index++) {
          const info: CalendarWeekdayState = partState(sdk.part("weekday", { index }));
          const cell = this.#weekday.content.firstElementChild!.cloneNode(true) as HTMLTableCellElement;
          cell.textContent = info.label;
          cell.setAttribute("aria-label", info.name);
          row.append(cell);
        }
        for (const week of grid.weeks) {
          const row = this.#body.insertRow();
          for (const item of week) {
            const cell = this.#cell.content.firstElementChild!.cloneNode(true) as HTMLTableCellElement;
            row.append(cell);
            const btn = cell.querySelector("button")!;
            btn.part.add("day");
            btn.dataset.value = item.date;
            btn.textContent = numbers.format(Number(item.date.slice(-2)));
            cell.dataset.value = item.date;
            cell.setAttribute("role", "gridcell");
            this.#parts.apply(btn, sdk.part("day", { value: item.date }), ["role", "aria-selected", "data-selected"]);
            btn.setAttribute("role", "button");
            btn.toggleAttribute("data-outside-range", item.outside);
            btn.disabled = item.date < state.min.toString() || item.date > state.max.toString();
            if (item.outside) btn.tabIndex = -1;
            if (item.outside)
              btn.addEventListener(
                "click",
                (event) => {
                  event.stopImmediatePropagation();
                  this.#pick(item.date, event.detail === 0);
                },
                true,
              );
          }
        }
      } else {
        const view = this.#view,
          count = view === "month" ? 12 : 10;
        const names = new Intl.DateTimeFormat(state.locale, { month: "short", timeZone: "UTC" });
        for (let index = 0; index < count; index++) {
          const value = view === "month" ? index + 1 : decade + index;
          const row = index % 4 === 0 ? this.#body.insertRow() : this.#body.rows[this.#body.rows.length - 1]!;
          const cell = this.#cell.content.firstElementChild!.cloneNode(true) as HTMLTableCellElement;
          row.append(cell);
          const button = cell.querySelector("button")!;
          button.part.add(view);
          button.dataset.value = String(value);
          button.textContent =
            view === "month" ? names.format(new Date(Date.UTC(2028, index, 1))) : numbers.format(value);
          button.toggleAttribute("data-selected", view === "month" ? Number(month.slice(5)) === value : year === value);
          if (view === "month") {
            const optionMonth = `${month.slice(0, 4)}-${String(value).padStart(2, "0")}`;
            button.disabled =
              optionMonth < state.min.toString().slice(0, 7) || optionMonth > state.max.toString().slice(0, 7);
          } else button.disabled = value < state.min.year || value > state.max.year;
          button.tabIndex = button.hasAttribute("data-selected") ? 0 : -1;
          button.addEventListener("focus", () => {
            for (const cell of this.#body.querySelectorAll("button")) cell.tabIndex = cell === button ? 0 : -1;
          });
          button.addEventListener("click", () => {
            const next = new CalendarDate(
              view === "month" ? year : value,
              view === "month" ? value : Number(month.slice(5)),
              1,
            );
            sdk.api.setMonth(next.toString().slice(0, 7));
            this.#view = view === "month" ? "day" : "month";
            this.#render();
            const active = this.#body.querySelector<HTMLButtonElement>(
              "button[data-selected]:not(:disabled),button[tabindex='0']:not(:disabled)",
            );
            (active ?? this.#body.querySelector<HTMLButtonElement>("button:not(:disabled)"))?.focus();
          });
          button.addEventListener("keydown", (event) => {
            const rtl = getComputedStyle(button).direction === "rtl";
            const offset: Record<string, number> = {
              ArrowUp: -4,
              ArrowDown: 4,
              ArrowLeft: rtl ? 1 : -1,
              ArrowRight: rtl ? -1 : 1,
              Home: -index,
              End: count - index - 1,
            };
            const delta = offset[event.key];
            if (delta === undefined) return;
            event.preventDefault();
            this.#body.querySelectorAll("button")[Math.max(0, Math.min(count - 1, index + delta))]?.focus();
          });
        }
      }
    }
    this.#decorateDays();
  }
  #decorateDays() {
    if (this.#view !== "day" || !this.#state) return;
    const [start, end] = this.#state.value.map((value) => value.toString());
    const [previewStart, previewEnd] = [start ?? "", this.#hover].sort();
    for (const button of this.#body.querySelectorAll<HTMLButtonElement>("button")) {
      const date = button.dataset.value!;
      const inside = !!start && !!end && start <= date && date <= end;
      const selected = date === start || date === end;
      button.part.toggle("selected-day", selected);
      button.part.toggle("today", button.hasAttribute("data-today"));
      button.toggleAttribute("data-selected", selected);
      button.part.toggle("range-start", this.range && date === start);
      button.part.toggle("range-end", this.range && date === end);
      button.part.toggle("in-range", inside);
      button.part.toggle(
        "preview-day",
        this.range && !!start && !end && !!this.#hover && date >= previewStart! && date <= previewEnd!,
      );
      button.parentElement!.setAttribute("aria-selected", String(inside || selected));
    }
  }
}

/** The picker exposes the same opening/closing behavior to its trigger and its callers. */
export function toggleCalendar(element: HTMLElement): void {
  const picker = element as HTMLElement & { showPicker(): void; hidePicker(): void };
  if (picker.matches(":state(open)")) picker.hidePicker();
  else picker.showPicker();
}
