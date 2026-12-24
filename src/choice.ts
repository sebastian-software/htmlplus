import { bindLayer } from "@ui-sdk/core";
import { setAttribute, setText } from "./dom.js";
import { isEditing } from "./editing.js";
import { referencedText } from "./field-label.js";
import { fillText, hostLocale, pluralText, type I18nOverrides, type PluralText } from "./i18n.js";
import { createIcon } from "./icons.js";
import { enableImplicitSubmission } from "./implicit-submission.js";
import { resetField, restoreField, saveState } from "./naos-form.js";
import type { ListOption } from "./option-choices.js";
import {
  assignSelection,
  chooseOption,
  optionsChanged,
  presentField,
  selectionChanged,
  type OptionFieldText,
} from "./option-controller.js";
import { controller, OptionField } from "./option-field.js";
import { textValue, upgradeProperties } from "./upgrade.js";

/** Built-in strings of Select and Combobox. `{label}` stands for the field's name, `{count}` for a number. */
export interface ChoiceText extends OptionFieldText {
  /** Used without a `placeholder` attribute. */
  placeholder: string;
  clear: string;
  /** Combobox only: the button that opens the list. */
  showOptions: string;
  /** Name of the option list. */
  options: string;
  /** Combobox only: announces how many options match, by plural category. */
  optionCount: PluralText;
}
export type ChoiceI18n = I18nOverrides<ChoiceText>;

const choiceText: ChoiceText = {
  label: "Choose an option",
  placeholder: "Choose an option…",
  required: "Choose an option.",
  empty: "No options found.",
  loading: "Loading options…",
  clear: "Clear {label}",
  showOptions: "Show options for {label}",
  options: "{label} options",
  optionCount: { one: "{count} option", other: "{count} options" },
};
const comboboxText: ChoiceText = { ...choiceText, placeholder: "Search options…" };

/** Both controls present the shared option field in a popup. Combobox adds an editable query. */
export abstract class HPlusChoice extends OptionField<ChoiceText> {
  static override observedAttributes = [...OptionField.observedAttributes, "readonly", "placeholder"];
  #control: HTMLElement;
  #trigger: HTMLButtonElement;
  #input?: HTMLInputElement;
  #valueText: HTMLElement;
  #clear: HTMLButtonElement;
  #positioner: HTMLElement;
  #open = false;
  #dismiss?: () => void;
  #query = "";
  #filtering = false;
  #matches?: { of: readonly ListOption[]; query: string; options: readonly ListOption[] };
  #composing = false;

  constructor(editable: boolean) {
    super(editable ? comboboxText : choiceText);
    const field = this[controller];
    const { shadow } = field;
    this.#control = shadow.querySelector("[part=control]")!;
    this.#positioner = shadow.querySelector("[part=positioner]")!;
    this.#trigger = shadow.querySelector("[part=trigger]")!;
    this.#clear = shadow.querySelector("[part=clear-button]")!;
    this.#valueText = shadow.querySelector("[part=value-text]")!;
    const input = shadow.querySelector("input")!;
    field.blocked = () => field.disabled || this.readOnly;
    field.visible = () => this.#visibleOptions;
    const indicator = createIcon("chevron-down");
    indicator.part.add("indicator");
    if (editable) {
      this.#input = field.target = input;
      // An input has no children to lose.
      field.validationAnchor?.remove();
      field.validationAnchor = undefined;
      field.activeOwners = [input];
      // Beside the editor, which keeps the query, for the labels of several selected options.
      this.#control.prepend(this.#valueText);
      input.addEventListener("input", (event) => {
        this.#edit(event as InputEvent);
        if (!this.#composing) this.#show(true);
      });
      this.#trigger.className = "input-trigger";
      // A prevented selection keydown suppresses the implicit submission keypress.
      enableImplicitSubmission(this, [input]);
      input.addEventListener("keydown", (event) => {
        if (this.#composing) event.stopImmediatePropagation();
        else if (event.key === "Tab") this.#close();
      });
      input.addEventListener("compositionstart", () => {
        this.#composing = true;
      });
      input.addEventListener("compositionend", () => {
        this.#composing = false;
        this.#query = input.value;
        field.sync();
        this.#show(true);
      });
      // Native blur/change is query editing, not a second selection commit.
      input.addEventListener("change", (event) => event.stopPropagation());
      // Pressing an option keeps the caret, and a touch keyboard, in the editor.
      field.content.addEventListener("mousedown", (event) => {
        if (event.target instanceof Element && event.target.closest("[role=option]")) event.preventDefault();
      });
    } else {
      field.target = this.#trigger;
      // Focus moves into the open list, while the closed trigger is the combobox.
      field.activeOwners = [this.#trigger, field.content];
      input.remove();
    }
    shadow.addEventListener("keydown", (event) => this.#key(event as KeyboardEvent));
    this.#trigger.addEventListener("click", () => (this.#open ? this.#close() : this.#show()));
    this.#trigger.append(indicator);
    this.#clear.append(createIcon("close"));
    this.#clear.addEventListener("click", () => {
      if (field.blocked()) return;
      const changed = field.selection().size > 0,
        edited = Boolean(this.#query);
      this.clear();
      this.focus();
      if (changed) field.reportChange();
      else if (edited) this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    });
  }
  protected get upgradedProperties(): readonly string[] {
    return [];
  }
  override connectedCallback(): void {
    super.connectedCallback();
    upgradeProperties(this, this.upgradedProperties);
  }
  override disconnectedCallback(): void {
    this.#close();
    super.disconnectedCallback();
  }
  get readOnly(): boolean {
    return this.hasAttribute("readonly");
  }
  set readOnly(value: boolean) {
    this.toggleAttribute("readonly", Boolean(value));
  }
  get placeholder(): string {
    return this.getAttribute("placeholder") ?? this[controller].text("placeholder");
  }
  set placeholder(value: string) {
    this.setAttribute("placeholder", value);
  }
  protected get queryText(): string {
    return this.#query;
  }
  protected set queryText(value: string) {
    const field = this[controller];
    this.#query = textValue(value);
    this.#filtering = true;
    if (!this.multiple) field.store(this.#query === field.selectedOption?.label ? field.stored() : []);
    field.sync();
  }

  [assignSelection](ids: string[]): void {
    const field = this[controller];
    // Writing back the current selection must not replace a query that is being typed.
    if (this.#input && isEditing(this.#input) && String(ids) === String([...field.selection()])) {
      field.store(field.stored());
      return;
    }
    field.store(ids);
    this[selectionChanged]();
    this.#close();
    field.sync();
  }
  /** One selection shows its label in the editor. Several leave the editor to the query. */
  override [selectionChanged](): void {
    this.#query = this.multiple ? "" : (this[controller].selectedOption?.label ?? "");
    this.#filtering = false;
  }
  override [optionsChanged](previous: ListOption | undefined): void {
    if (this.multiple) return;
    const selected = this[controller].selectedOption;
    // The stored selection stays, so it returns with its option.
    if (previous && !selected && !this.#input) this.#query = "";
    if (selected && (!previous || this.#query === previous.label)) this.#query = selected.label;
  }
  override [chooseOption](value: string): void {
    if (!this.#open) return;
    const field = this[controller];
    field.choose(value);
    if (!this.multiple) this.#close(true);
    else if (this.#open) {
      // Several options can be chosen in one go. The cleared query brings back the whole list around this one.
      field.highlight(value, true);
      (this.#input ?? field.content).focus();
    }
  }
  override [resetField](): void {
    this.#composing = false;
    this.#close();
    super[resetField]();
  }
  override [saveState](): string {
    return super[saveState](this.#query);
  }
  override [restoreField](state: string | File | FormData): string {
    const query = super[restoreField](state);
    if (query && this.#input && (this.multiple || !this.value)) this.queryText = query;
    return query;
  }

  get #visibleOptions(): readonly ListOption[] {
    const { options } = this[controller];
    const query = this.#input && this.#filtering ? this.#query.trim().toLocaleLowerCase() : "";
    if (!query) return options;
    if (this.#matches?.of !== options || this.#matches.query !== query)
      this.#matches = {
        of: options,
        query,
        options: options.filter((option) => option.label.toLocaleLowerCase().includes(query)),
      };
    return this.#matches.options;
  }
  #edit(event: InputEvent): void {
    event.stopPropagation();
    const field = this[controller];
    if (field.blocked()) return;
    const replaced = !this.multiple && Boolean(this.value);
    this.#query = this.#input!.value;
    if (!this.multiple) field.store([]);
    this.#filtering = true;
    field.sync();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    if (replaced) this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }
  #close(restoreFocus = false): void {
    this.#dismiss?.();
    this.#dismiss = undefined;
    this.#open = false;
    this[controller].highlight(null);
    this[controller].resetTyping();
    this[presentField]();
    if (restoreFocus) this.focus();
  }
  #show(editing = false): void {
    const field = this[controller];
    if (!field.connected || field.blocked()) return;
    if (!editing) this.#filtering = false;
    if (this.#open) {
      this[presentField]();
      return;
    }
    this.#open = true;
    this[presentField]();
    // Rows can only be scrolled to once the popup is visible.
    field.highlight(this.value || null, true);
    this.#dismiss = bindLayer(field.content, {
      contains: (node) => node === this || field.shadow.contains(node),
      onDismiss: (reason) => this.#close(reason === "escape-key"),
    });
    (this.#input ?? field.content).focus();
  }
  #key(event: KeyboardEvent): void {
    const field = this[controller];
    if (!field.connected || event.defaultPrevented || this.#composing || event.isComposing || field.blocked()) return;
    if (event.composedPath().includes(this.#clear)) return;
    const { key } = event;
    if (key === "Tab") {
      if (this.#open) this.#close(!this.#input);
    } else if (key === "Enter" || (!this.#input && key === " " && !field.typing)) {
      if (this.#input && !this.#open) return;
      event.preventDefault();
      const { highlighted } = field;
      if (!this.#open) this.#show();
      else if (highlighted && field.available(highlighted)) this[chooseOption](highlighted);
      else if (!this.multiple) this.#close(true);
    } else if (["ArrowDown", "ArrowUp", "Home", "End", "PageUp", "PageDown"].includes(key)) {
      if (!this.#open && this.#input && key !== "ArrowDown" && key !== "ArrowUp") return;
      event.preventDefault();
      if (!this.#open) this.#show();
      if (key === "Home" || key === "End") field.move(key === "Home" ? "first" : "last", event);
      else if (key === "ArrowDown" || key === "ArrowUp") field.move(key === "ArrowDown" ? 1 : -1, event);
      else field.navigate(event);
    } else if (!this.#input) {
      const value = field.typeahead(event);
      if (!value) return;
      event.preventDefault();
      if (!this.#open && !this.multiple) field.choose(value);
      else {
        this.#show();
        field.highlight(value, true);
      }
    }
  }
  #hidePopup(): void {
    if (this.#positioner.matches(":popover-open")) this.#positioner.hidePopover();
    this.#positioner.hidden = true;
  }
  [presentField](): void {
    const field = this[controller];
    if (!field.connected) return;
    if (this.#open && field.blocked()) {
      this.#close();
      return;
    }
    const label = field.label();
    const { target, content } = field;
    const input = this.#input;
    const labels = field.selectedLabels();
    target.setAttribute("role", "combobox");
    target.setAttribute("aria-haspopup", "listbox");
    target.setAttribute("aria-controls", content.id);
    target.setAttribute("aria-expanded", String(this.#open));
    this.#trigger.disabled = field.disabled;
    this.#trigger.toggleAttribute("data-placeholder-shown", !labels);
    this.#control.toggleAttribute("data-disabled", field.disabled);
    if (input) {
      input.disabled = field.disabled;
      input.readOnly = this.readOnly;
      input.placeholder = this.placeholder;
      input.setAttribute("aria-autocomplete", "list");
      this.#trigger.tabIndex = -1;
      if (!this.#composing && input.value !== this.#query) input.value = this.#query;
      this.#trigger.setAttribute("aria-label", fillText(field.text("showOptions"), label));
      this.#valueText.hidden = !this.multiple || !labels;
    }
    setText(this.#valueText, input ? labels : labels || this.placeholder);
    // The editor holds only the query, so its description names the selected options.
    const description = [input && this.multiple ? labels : "", referencedText(this, "aria-describedby")];
    target.setAttribute("aria-label", label);
    target.setAttribute("aria-description", description.filter(Boolean).join(". "));
    target.setAttribute("aria-required", String(this.required));
    target.setAttribute("aria-readonly", String(this.readOnly));
    setAttribute(content, "aria-label", fillText(field.text("options"), label));
    this.#clear.hidden = !labels && !this.#query;
    this.#clear.disabled = field.blocked();
    this.#clear.setAttribute("aria-label", fillText(field.text("clear"), label));
    if (this.#open && this.isConnected) {
      this.#positioner.hidden = false;
      if (!this.#positioner.matches(":popover-open")) this.#positioner.showPopover();
      field.internals.states.add("open");
    } else {
      this.#hidePopup();
      field.internals.states.delete("open");
    }
    // The English default keeps English plural rules, whatever language surrounds the field.
    const locale = field.i18n.optionCount ? hostLocale(this) : "en-US";
    const count = this.#open && this.#filtering ? field.visible().length : 0;
    field.present(this.#open, count ? pluralText(field.text("optionCount"), count, locale) : "");
  }
}
