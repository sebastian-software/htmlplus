import { createListbox, createTypeahead, definePrimitive, isTypeaheadKey } from "@ui-sdk/core";
import { setAttribute, setText } from "./dom.js";
import { LabelContext, fieldLabel } from "./field-label.js";
import { i18nText, type I18nOverrides } from "./i18n.js";
import { interactionId } from "./interaction.js";
import { prepareShadow } from "./naos.js";
import { formHandle } from "./naos-form.js";
import {
  readOptionChoices,
  readOptionItems,
  type ListOption,
  type OptionItem,
  type RenderItem,
} from "./option-choices.js";
import type { OptionField } from "./option-field.js";
import { OptionList } from "./option-list.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { textValue } from "./upgrade.js";

/** Built-in strings every option field has. */
export interface OptionFieldText {
  /** Name of a field without a label. */
  label: string;
  /** Validation message of a required field without a selection. */
  required: string;
  /** Shown when there is no option, or none that matches. */
  empty: string;
  /** Shown while `loading` is set. */
  loading: string;
}

export const assignSelection = Symbol("assignSelection");
export const chooseOption = Symbol("chooseOption");
export const optionsChanged = Symbol("optionsChanged");
export const presentField = Symbol("presentField");
export const selectionChanged = Symbol("selectionChanged");

export const uniqueIds = (values: readonly unknown[]): string[] => [...new Set(values.map(textValue))].filter(Boolean);

/** With `multiple`, the `value` attribute can be a JSON array of identifiers. Anything else is one identifier. */
export function parseSelection(source: string, multiple: boolean): string[] {
  if (multiple && source.startsWith("[")) {
    try {
      const values: unknown = JSON.parse(source);
      if (Array.isArray(values)) return uniqueIds(values.filter((value) => typeof value === "string"));
    } catch {
      /* An identifier may start with a bracket. */
    }
  }
  return source ? [source] : [];
}

const createNavigation = (options: () => readonly ListOption[], loop: () => boolean) =>
  definePrimitive({
    name: "hplus-option-navigation",
    state: () => ({ highlighted: null as string | null }),
    api: (context) =>
      createListbox(context, {
        key: "highlighted",
        focus: "virtual",
        items: () => options() as ListOption[],
        loop,
      }),
    slots: () => ({}),
  });

/** Options, selection, highlight, and paging of one field. The element decides how the list is presented. */
export class OptionController<Text extends OptionFieldText> {
  readonly shadow: ShadowRoot;
  readonly internals: ElementInternals;
  /** Scrolls the options and has the listbox role. */
  readonly content: HTMLElement;
  readonly empty: HTMLElement;
  readonly announcement: HTMLElement;
  /** Receives focus. */
  target: HTMLElement;
  /**
   * An empty element that covers the field and holds the browser's validation message in WebKit. On Linux,
   * WebKit puts the message into a shadow root of its anchor, and the anchor's own children disappear for good.
   * Other engines use the target, because Firefox ignores repeated reports when an anchor passes focus on.
   */
  validationAnchor?: HTMLElement;
  /** Elements that refer to the highlighted option. */
  activeOwners: readonly HTMLElement[];
  i18n: I18nOverrides<Text> = {};
  items?: readonly OptionItem[];
  renderItem?: RenderItem;
  formDisabled = false;
  horizontal = false;
  /** The options that match a query; the same array while there is none. */
  visible = (): readonly ListOption[] => this.options;
  /** Whether a person cannot change the selection. */
  blocked = (): boolean => this.disabled;

  options: readonly ListOption[] = [];
  #byValue = new Map<string, ListOption>();
  #loading: HTMLElement;
  #list: OptionList;
  #navigation?: ReturnType<ReturnType<typeof createNavigation>>;
  #search = createTypeahead();
  #labels?: { of: readonly ListOption[]; texts: string[] };
  /** The last assigned identifiers. `multiple` picks them up when it is set after them. */
  #assigned?: readonly string[];
  #selection?: { source: string; multiple: boolean; of: readonly ListOption[]; values: ReadonlySet<string> };
  /** The options `loadmore` was last sent for, so each page is requested once. */
  #requestedFor?: readonly ListOption[];
  #mayRetry = false;
  /** Where the list was last seen. Only moving on toward the end from there retries a failed page. */
  #position = 0;
  #labelContext: LabelContext;
  #observer = new MutationObserver(() => {
    if (!this.items) this.readOptions();
  });

  constructor(
    private readonly host: OptionField<Text>,
    private readonly defaults: Text,
    /** The raw value model of the form control, which owns default, dirty, and reset. */
    private readonly model: { get(): string; set(value: string): void },
  ) {
    this.shadow = prepareShadow(host);
    this.internals = formHandle(host).internals;
    const part = (name: string): HTMLElement => this.shadow.querySelector(`[part=${name}]`)!;
    this.content = this.target = part("content");
    this.activeOwners = [this.content];
    this.empty = part("empty");
    this.#loading = part("loading");
    this.announcement = this.shadow.querySelector("[data-live-announcer]")!;
    const anchor = this.shadow.querySelector<HTMLElement>("[data-validation-anchor]")!;
    if (CSS.supports("-webkit-nbsp-mode", "space")) {
      this.validationAnchor = anchor;
      // Browsers focus the anchor to show the message.
      anchor.addEventListener("focus", () => this.target.focus());
    } else anchor.remove();
    this.content.setAttribute("role", "listbox");
    this.content.tabIndex = -1;
    this.#labelContext = new LabelContext(host, () => host[presentField]());
    this.#list = new OptionList(
      this.content,
      this.shadow.querySelector("template")!,
      (value) => this.#optionId(value),
      () => {
        host[presentField]();
        this.presentHighlight(true);
      },
    );
    this.content.addEventListener(
      "scroll",
      () => {
        const last = this.#position;
        this.#position = this.#scrollPosition;
        this.requestMore(this.#position > last);
      },
      { passive: true },
    );
    this.content.addEventListener("pointermove", (event) => {
      const value = this.#list.valueFrom(event);
      if (value && value !== this.highlighted && !this.blocked() && this.available(value)) this.highlight(value);
    });
    this.content.addEventListener("click", (event) => {
      const value = this.#list.valueFrom(event);
      if (value && this.available(value)) host[chooseOption](value);
    });
    host.addEventListener("click", (event) => {
      if (event.composedPath()[0] === host) host.focus();
    });
    trackTouched(host, () => this.sync());
  }

  connect(): void {
    this.#navigation = createNavigation(
      () => this.visible(),
      // Wrapping around would skip the options that are still to come.
      () => !this.host.hasMore,
    )({ id: interactionId("choice") });
    this.content.id = `${this.#navigation.id}-options`;
    this.#labelContext.connect();
    this.#observer.observe(this.host, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["value", "label", "disabled", "data-description"],
    });
  }
  disconnect(): void {
    this.#labelContext.disconnect();
    this.#observer.disconnect();
    this.#search.reset();
    this.#list.disconnect();
    this.#navigation?.destroy();
    this.#navigation = undefined;
  }
  get connected(): boolean {
    return Boolean(this.#navigation);
  }
  attributeChanged(name: string, oldValue: string | null, newValue: string | null): void {
    const dirty = Boolean(formHandle(this.host).isValueDirty?.());
    if (name === "multiple" && (oldValue === null) !== (newValue === null)) {
      if (dirty) this.store(this.#assigned ?? parseSelection(this.model.get(), oldValue !== null));
      this.host[selectionChanged]();
    }
    if (name === "value" && !dirty) this.host[selectionChanged]();
    // A failed request leaves the same options. The next scroll may ask again.
    if (name === "loading") this.#mayRetry = newValue === null;
    this.sync();
    // Scroll events arrive late. One for a scroll before this moment, or for the loading row going away, is no retry.
    if (name === "loading" && newValue === null && this.host.hasMore) this.#position = this.#scrollPosition;
  }

  text<Key extends keyof Text>(key: Key): Text[Key] {
    return i18nText(this.defaults, this.i18n, key);
  }
  label(): string {
    return fieldLabel(this.host, this.host.labels, this.text("label"));
  }
  get disabled(): boolean {
    return this.host.disabled || this.formDisabled;
  }

  readOptions(): void {
    const previous = this.selectedOption;
    this.options = this.items
      ? readOptionItems(this.items)
      : readOptionChoices(this.host).map((option) => ({ ...option, item: option }));
    this.#byValue = new Map(this.options.map((option) => [option.value, option]));
    this.host[optionsChanged](previous);
    this.sync();
  }
  /** Whether the option can be highlighted and chosen now. */
  available(value: string): boolean {
    const option = this.#byValue.get(value);
    if (!option || option.disabled) return false;
    const visible = this.visible();
    return visible === this.options || visible.includes(option);
  }

  /** Assigned or chosen identifiers, including those whose option is missing or disabled. */
  stored(): string[] {
    return parseSelection(this.model.get(), this.host.multiple);
  }
  store(ids: readonly string[]): void {
    this.#assigned = ids;
    this.model.set(this.host.multiple && ids.length ? JSON.stringify(ids) : (ids[0] ?? ""));
  }
  /** A stored selection only counts while its option is present and enabled, and returns with it. */
  selection(): ReadonlySet<string> {
    const source = this.model.get(),
      { multiple } = this.host,
      last = this.#selection;
    if (last?.source === source && last.multiple === multiple && last.of === this.options) return last.values;
    const values = new Set(this.stored().filter((value) => this.#byValue.get(value)?.disabled === false));
    this.#selection = { source, multiple, of: this.options, values };
    return values;
  }
  get selectedOption(): ListOption | undefined {
    return this.#byValue.get(this.host.value);
  }
  selectedLabels(): string {
    return Array.from(this.selection(), (value) => this.#byValue.get(value)!.label).join(", ");
  }
  /** Selects the option, or toggles it with `multiple`, and reports a change once. */
  choose(value: string): void {
    if (this.blocked()) return;
    const before = this.selection();
    if (this.host.multiple) {
      const stored = this.stored();
      this.store(before.has(value) ? stored.filter((id) => id !== value) : [...stored, value]);
    } else this.store([value]);
    this.host[selectionChanged]();
    this.sync();
    if (this.host.multiple || !before.has(value)) this.reportChange();
  }
  reportChange(): void {
    for (const type of ["input", "change"]) this.host.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
  }

  get highlighted(): string | null {
    return this.#navigation?.get().highlighted ?? null;
  }
  highlight(value: string | null, scroll = false): void {
    this.#navigation?.api.highlight(value);
    this.presentHighlight(scroll);
  }
  move(step: number | "first" | "last", event: Event): void {
    this.#navigation?.api.move(step, event);
    this.presentHighlight(true);
    this.requestMore(true);
  }
  /** Arrow and Page keys along a vertical list. */
  navigate(event: KeyboardEvent): void {
    this.#navigation?.api.keydown(event);
    this.presentHighlight(true);
    this.requestMore(true);
  }
  /** The next option whose label starts with the typed text. */
  typeahead(event: KeyboardEvent): string | undefined {
    if (!isTypeaheadKey(event)) return undefined;
    const options = this.visible();
    if (this.#labels?.of !== options)
      this.#labels = { of: options, texts: options.map((option) => (option.disabled ? "" : option.label)) };
    const from = this.highlighted ?? this.host.value;
    const index = this.#search(
      event.key,
      this.#labels.texts,
      options.findIndex((option) => option.value === from),
    );
    return options[index]?.value;
  }
  get typing(): boolean {
    return this.#search.active();
  }
  resetTyping(): void {
    this.#search.reset();
  }

  sync(): void {
    formHandle(this.host).sync();
    if (this.selection().size) this.internals.states.add("selected");
    else this.internals.states.delete("selected");
    this.host[presentField]();
  }
  /** Rows and status text. `shown` is false while a popup is closed; `status` is announced unless options load. */
  present(shown = true, status = ""): void {
    if (!this.#navigation) return;
    const { loading, multiple } = this.host;
    // Otherwise it could take the focus that a disabled field refuses.
    if (this.validationAnchor) this.validationAnchor.hidden = this.disabled;
    if (this.highlighted !== null && !this.#byValue.has(this.highlighted)) this.#navigation.api.highlight(null);
    setAttribute(this.content, "aria-multiselectable", multiple ? "true" : null);
    setAttribute(this.content, "aria-busy", loading ? "true" : null);
    setText(this.#loading, this.text("loading"));
    this.#loading.hidden = !loading;
    setText(this.empty, this.text("empty"));
    this.empty.hidden = loading || this.visible().length > 0;
    this.announcement.hidden = !shown;
    setText(this.announcement, shown && loading ? this.text("loading") : status);
    this.presentHighlight();
    this.requestMore();
  }
  /** Moves the highlight in the DOM. The list touches only the two rows involved. */
  presentHighlight(scroll = false): void {
    const { highlighted } = this;
    this.#list.update({
      options: this.options,
      visible: this.visible(),
      selected: this.selection(),
      highlighted,
      disabled: this.disabled,
      virtual: this.host.virtual,
      horizontal: this.horizontal,
      hasMore: this.host.hasMore,
      renderItem: this.renderItem,
    });
    if (scroll && highlighted !== null) this.#list.reveal(highlighted);
    const active = highlighted !== null && this.#list.has(highlighted) && this.available(highlighted);
    for (const owner of this.activeOwners)
      setAttribute(owner, "aria-activedescendant", active ? this.#optionId(highlighted) : null);
  }
  /** Scrolls to an option. Returns false while the list is not on screen. */
  reveal(value: string): boolean {
    return this.#list.reveal(value);
  }
  /** The option an event happened on. */
  valueFrom(event: Event): string | undefined {
    return this.#list.valueFrom(event);
  }
  presentValidity(): void {
    this.target.setAttribute("aria-invalid", String(visiblyInvalid(this.host)));
  }
  #optionId(value: string): string {
    return `${this.#navigation?.id}-option-${encodeURIComponent(value)}`;
  }

  get #scrollPosition(): number {
    return Math.abs(this.horizontal ? this.content.scrollLeft : this.content.scrollTop);
  }
  /** Asks for the next page once per set of options; again after a failure, when a person keeps scrolling. */
  requestMore(scrolled = false): void {
    const { host, options } = this;
    if (!host.hasMore || host.loading || !this.#list.nearEnd()) return;
    if (this.#requestedFor === options && !(scrolled && this.#mayRetry)) return;
    this.#requestedFor = options;
    this.#mayRetry = false;
    // The application answers by changing this field, which must not happen during its own update.
    queueMicrotask(() => {
      if (host.isConnected && host.hasMore && !host.loading && options === this.options)
        host.dispatchEvent(
          new CustomEvent("loadmore", { detail: { loadedCount: options.length }, bubbles: true, composed: true }),
        );
    });
  }

  formValue(): string | FormData | null {
    const values = this.selection();
    if (!this.host.multiple) return this.host.value || null;
    if (!values.size || !this.host.name) return null;
    const data = new FormData();
    for (const value of values) data.append(this.host.name, value);
    return data;
  }
  validate(internals: ElementInternals): HTMLElement {
    const anchor = this.validationAnchor ?? this.target;
    if (this.host.required && !this.selection().size)
      internals.setValidity({ valueMissing: true }, this.text("required"), anchor);
    else internals.setValidity({});
    return anchor;
  }
}
