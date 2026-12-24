import ChoiceView from "./choice.generated.js";
import type { I18nOverrides } from "./i18n.js";
import { presentValidity, restoreField, resetField, saveState, submitValue, validateField } from "./naos-form.js";
import {
  assignSelection,
  chooseOption,
  OptionController,
  optionsChanged,
  parseSelection,
  presentField,
  selectionChanged,
  uniqueIds,
  type OptionFieldText,
} from "./option-controller.js";
import type { ListOption, OptionItem, RenderItem } from "./option-choices.js";
import { upgradeProperties } from "./upgrade.js";

/** Keeps the shared logic out of the element's public API and its generated reference. */
export const controller = Symbol("optionController");

/** Public surface shared by Select, Combobox, and Listbox. Options come from `<option>` children or from `items`. */
export abstract class OptionField<Text extends OptionFieldText> extends ChoiceView {
  static observedAttributes = [
    "value",
    "name",
    "multiple",
    "disabled",
    "required",
    "virtual",
    "loading",
    "has-more",
    "dir",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  readonly [controller]: OptionController<Text>;

  protected constructor(defaults: Text) {
    super();
    this[controller] = new OptionController<Text>(this, defaults, {
      get: () => super.value,
      set: (value) => {
        super.value = value;
      },
    });
  }
  override connectedCallback(): void {
    // Rendering refers to option ids, so navigation exists before Naos connects the view.
    this[controller].connect();
    super.connectedCallback();
    this[controller].readOptions();
    upgradeProperties(this, [
      "i18n",
      "multiple",
      "virtual",
      "loading",
      "hasMore",
      "renderItem",
      "items",
      "defaultValues",
      "values",
    ]);
    this[controller].sync();
    queueMicrotask(() => {
      if (this.isConnected) this[presentField]();
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this[controller].disconnect();
  }
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    this[controller].attributeChanged(name, oldValue, newValue);
  }

  /** The selected identifier, or `""`. With `multiple`, the first of `values`. */
  override get value(): string {
    for (const value of this[controller].selection()) return value;
    return "";
  }
  override set value(value: string) {
    this[assignSelection](uniqueIds([value]));
  }
  /** Every selected identifier, in the order of selection. */
  get values(): string[] {
    return [...this[controller].selection()];
  }
  set values(values: readonly string[]) {
    this[assignSelection](Array.isArray(values) ? uniqueIds(values) : []);
  }
  /** The identifiers declared by the `value` attribute. */
  get defaultValues(): string[] {
    return parseSelection(this.defaultValue, this.multiple);
  }
  set defaultValues(values: readonly string[]) {
    this.defaultValue = JSON.stringify(Array.isArray(values) ? uniqueIds(values) : []);
  }
  get multiple(): boolean {
    return this.hasAttribute("multiple");
  }
  set multiple(value: boolean) {
    this.toggleAttribute("multiple", Boolean(value));
  }
  /** Options as data, instead of `<option>` children. Assign a new array to change them. */
  get items(): readonly OptionItem[] | undefined {
    return this[controller].items;
  }
  set items(value: readonly OptionItem[] | null | undefined) {
    this[controller].items = value ?? undefined;
    this[controller].readOptions();
  }
  /** Draws an option's content from its item. A returned string is shown as text, never parsed as HTML. */
  get renderItem(): RenderItem | undefined {
    return this[controller].renderItem;
  }
  set renderItem(value: RenderItem | null | undefined) {
    this[controller].renderItem = value ?? undefined;
    this[presentField]();
  }
  /** Keeps only the options near the visible part of the list in the DOM. */
  get virtual(): boolean {
    return this.hasAttribute("virtual");
  }
  set virtual(value: boolean) {
    this.toggleAttribute("virtual", Boolean(value));
  }
  get loading(): boolean {
    return this.hasAttribute("loading");
  }
  set loading(value: boolean) {
    this.toggleAttribute("loading", Boolean(value));
  }
  /** More options can be loaded: `loadmore` fires as the end of the list comes near. */
  get hasMore(): boolean {
    return this.hasAttribute("has-more");
  }
  set hasMore(value: boolean) {
    this.toggleAttribute("has-more", Boolean(value));
  }
  get name(): string {
    return this.getAttribute("name") ?? "";
  }
  set name(value: string) {
    this.setAttribute("name", value);
  }
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", Boolean(value));
  }
  get required(): boolean {
    return this.hasAttribute("required");
  }
  set required(value: boolean) {
    this.toggleAttribute("required", Boolean(value));
  }
  /** Replaces built-in English strings. Assign a new object to change them; omitted entries stay English. */
  get i18n(): I18nOverrides<Text> {
    return this[controller].i18n;
  }
  set i18n(value: I18nOverrides<Text> | null | undefined) {
    this[controller].i18n = value ?? {};
    this[controller].sync();
  }
  override focus(options?: FocusOptions): void {
    this[controller].target.focus(options);
  }
  clear(): void {
    this.value = "";
  }

  override formDisabledCallback(disabled: boolean): void {
    this[controller].formDisabled = disabled;
    this[controller].sync();
  }
  [submitValue](): string | FormData | null {
    return this[controller].formValue();
  }
  [saveState](query = ""): string {
    // The stored identifiers include those whose option has not loaded yet.
    return JSON.stringify([this.multiple ? this[controller].stored() : this.value, query]);
  }
  [validateField](internals: ElementInternals): HTMLElement {
    return this[controller].validate(internals);
  }
  [presentValidity](): void {
    this[controller].presentValidity();
  }
  [resetField](): void {
    this.removeAttribute("data-touched");
    this[selectionChanged]();
    this[controller].sync();
  }
  /** Returns the saved query, which only Combobox has. */
  [restoreField](state: string | File | FormData): string {
    if (typeof state !== "string") return "";
    try {
      const parsed: unknown = JSON.parse(state);
      if (Array.isArray(parsed) && parsed.length === 2 && typeof parsed[1] === "string") {
        const [selection, query] = parsed as [unknown, string];
        if (Array.isArray(selection) || typeof selection === "string") {
          this[assignSelection](uniqueIds(typeof selection === "string" ? [selection] : selection));
          return query;
        }
      }
    } catch {
      /* Older state can contain only the selected identifier. */
    }
    this.value = state;
    return "";
  }

  /** Updates the shadow tree from the current state. */
  abstract [presentField](): void;
  /** A person chose an option by pointer or keyboard. */
  abstract [chooseOption](value: string): void;
  /** Code assigned a selection. */
  [assignSelection](ids: string[]): void {
    this[controller].store(ids);
    this[controller].sync();
  }
  /** The selection changed, before the field is presented again. */
  [selectionChanged](): void {}
  /** Options were read again. `previous` was selected before. */
  [optionsChanged](_previous: ListOption | undefined): void {}
}
