import { renderChoiceRows, type ChoiceRow, type InteractiveOption } from "./choice-rows.js";
import ChoiceView from "./choice.generated.js";
import { prepareShadow } from "./naos.js";
import { formHandle, submitValue, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { bindLayer, createListbox, createTypeahead, definePrimitive, isTypeaheadKey } from "@ui-sdk/core";
import { interactionId } from "./interaction.js";
import { LabelContext, fieldLabel, referencedText } from "./field-label.js";
import { readOptionChoices, enabledChoice } from "./option-choices.js";
import { textValue, upgradeProperties } from "./upgrade.js";
import { trackTouched, visiblyInvalid } from "./touched.js";
import { createIcon } from "./icons.js";
import { isEditing } from "./editing.js";
import { enableImplicitSubmission } from "./implicit-submission.js";

type Choice = ReturnType<typeof readOptionChoices>[number];

const choiceNavigation = definePrimitive({
  name: "hplus-option-navigation",
  state: () => ({ highlighted: null as string | null }),
  api: (context) => createListbox(context, { key: "highlighted", focus: "virtual" }),
  slots: () => ({}),
});

/** Both controls share option navigation and submit one selected identifier. */
export abstract class HPlusChoice extends ChoiceView {
  static observedAttributes = [
    "value",
    "name",
    "disabled",
    "readonly",
    "required",
    "placeholder",
    "dir",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  ];
  #internals = formHandle(this).internals;
  #editable: boolean;
  #control: HTMLElement;
  #trigger: HTMLButtonElement;
  #input?: HTMLInputElement;
  #valueText?: HTMLElement;
  #clear: HTMLButtonElement;
  #positioner: HTMLElement;
  declare [renderChoiceRows]?: (rows: readonly ChoiceRow[]) => void;
  #content: HTMLElement;
  #empty: HTMLElement;
  #navigation?: ReturnType<typeof choiceNavigation>;
  #search = createTypeahead();
  #open = false;
  #dismiss?: () => void;
  #announcement?: HTMLElement;
  #options: InteractiveOption[] = [];
  #selected = "";
  #query = "";
  #filtering = false;
  #dirty = false;
  #formDisabled = false;
  #customError = "";
  #composing = false;
  #observer = new MutationObserver(() => this.#readOptions());
  #labelContext = new LabelContext(this, () => this.#render());

  constructor(editable: boolean) {
    super();
    this.#editable = editable;
    const shadow = prepareShadow(this);
    this.#control = shadow.querySelector("[part=control]")!;
    this.#positioner = shadow.querySelector("[part=positioner]")!;
    this.#content = shadow.querySelector("[part=content]")!;
    this.#empty = shadow.querySelector("[part=empty]")!;
    this.#trigger = shadow.querySelector("[part=trigger]")!;
    this.#clear = shadow.querySelector("[part=clear-button]")!;
    const input = shadow.querySelector("input")!;
    const valueText = shadow.querySelector<HTMLElement>("[part=value-text]")!;
    const announcement = shadow.querySelector<HTMLElement>("[data-live-announcer]")!;
    const indicator = createIcon("chevron-down");
    indicator.part.add("indicator");
    if (editable) {
      this.#input = input;
      this.#announcement = announcement;
      valueText.remove();
      this.#input.addEventListener("input", (event) => {
        this.#edit(event as InputEvent);
        if (!this.#composing) this.#show(true);
      });
      this.#trigger.className = "input-trigger";
      // A prevented selection keydown suppresses the implicit submission keypress.
      enableImplicitSubmission(this, [this.#input]);
      this.#input.addEventListener("keydown", (event) => {
        if (this.#composing) event.stopImmediatePropagation();
        else if (event.key === "Tab") this.#close();
      });
      this.#input.addEventListener("compositionstart", () => {
        this.#composing = true;
      });
      this.#input.addEventListener("compositionend", () => {
        this.#composing = false;
        this.#query = this.#input!.value;
        this.#sync();
        this.#show(true);
      });
      // Native blur/change is query editing, not a second selection commit.
      this.#input.addEventListener("change", (event) => event.stopPropagation());
    } else {
      this.#valueText = valueText;
      input.remove();
      announcement.remove();
    }
    shadow.addEventListener("keydown", (event) => this.#key(event as KeyboardEvent));
    this.#trigger.addEventListener("click", () => (this.#open ? this.#close() : this.#show()));
    this.#trigger.append(indicator);
    this.#clear.append(createIcon("close"));
    this.#clear.addEventListener("click", () => {
      if (this.#disabled || this.readOnly) return;
      const changed = Boolean(this.value),
        edited = Boolean(this.#query);
      this.clear();
      this.focus();
      if (changed) this.#emitCommit();
      else if (edited) this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    });
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this) this.focus();
    });
    trackTouched(this, () => this.#sync());
  }
  protected get upgradedProperties(): readonly string[] {
    return ["value"];
  }
  override connectedCallback(): void {
    this.#navigation = choiceNavigation({ id: interactionId("choice") });
    super.connectedCallback();
    this.#labelContext.connect();
    this.#readOptions();
    upgradeProperties(this, this.upgradedProperties);
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["value", "label", "disabled"],
    });
    this.#content.id = `${this.#navigation.id}-options`;
    this.#content.setAttribute("role", "listbox");
    this.#content.tabIndex = -1;
    this.#sync();
    queueMicrotask(() => {
      if (this.isConnected) this.#render();
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#labelContext.disconnect();
    this.#observer.disconnect();
    this.#close();
    this.#navigation?.destroy();
    this.#navigation = undefined;
  }
  attributeChangedCallback(name: string): void {
    if (name === "value" && !this.#dirty) {
      this.#selected = this.defaultValue;
      this.#query = this.#selectedOption?.label ?? "";
      this.#filtering = false;
    }
    this.#sync();
  }
  get value(): string {
    return this.#selectedOption?.value ?? "";
  }
  set value(value: string) {
    this.#dirty = true;
    if (this.#input && isEditing(this.#input) && textValue(value) === this.value) {
      this.#sync();
      return;
    }
    this.#selected = textValue(value);
    this.#query = this.#selectedOption?.label ?? "";
    this.#filtering = false;
    this.#close();
    this.#sync();
  }
  get defaultValue(): string {
    return this.getAttribute("value") ?? "";
  }
  set defaultValue(value: string) {
    this.setAttribute("value", String(value));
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
  get readOnly(): boolean {
    return this.hasAttribute("readonly");
  }
  set readOnly(value: boolean) {
    this.toggleAttribute("readonly", Boolean(value));
  }
  get required(): boolean {
    return this.hasAttribute("required");
  }
  set required(value: boolean) {
    this.toggleAttribute("required", Boolean(value));
  }
  get placeholder(): string {
    return this.getAttribute("placeholder") ?? (this.#editable ? "Search options…" : "Choose an option…");
  }
  set placeholder(value: string) {
    this.setAttribute("placeholder", value);
  }
  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }
  get labels(): NodeList {
    return this.#internals.labels;
  }
  get validity(): ValidityState {
    return this.#internals.validity;
  }
  get validationMessage(): string {
    return this.#internals.validationMessage;
  }
  get willValidate(): boolean {
    return this.#internals.willValidate;
  }
  checkValidity(): boolean {
    return this.#internals.checkValidity();
  }
  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }
  setCustomValidity(message: string): void {
    this.#customError = String(message);
    this.#sync();
  }
  override focus(options?: FocusOptions): void {
    (this.#input ?? this.#trigger).focus(options);
  }
  clear(): void {
    this.value = "";
  }
  protected get queryText(): string {
    return this.#query;
  }
  protected set queryText(value: string) {
    this.#dirty = true;
    this.#query = textValue(value);
    this.#filtering = true;
    if (this.#query !== this.#selectedOption?.label) this.#selected = "";
    this.#sync();
  }
  override formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.#sync();
  }
  [resetField](): void {
    this.#dirty = false;
    this.#selected = this.defaultValue;
    this.#query = this.#selectedOption?.label ?? "";
    this.#filtering = false;
    this.#composing = false;
    this.removeAttribute("data-touched");
    this.#close();
    this.#sync();
  }
  [restoreField](state: string | File | FormData): void {
    if (typeof state !== "string") return;
    try {
      const parsed: unknown = JSON.parse(state);
      if (Array.isArray(parsed) && parsed.length === 2 && parsed.every((value) => typeof value === "string")) {
        this.value = parsed[0]!;
        if (this.#editable && !this.value) this.queryText = parsed[1]!;
        return;
      }
    } catch {
      /* Older state can contain only the selected identifier. */
    }
    this.value = state;
  }
  get #disabled(): boolean {
    return this.disabled || this.#formDisabled;
  }
  get #selectedOption(): Choice | undefined {
    return enabledChoice(this.#options, this.#selected);
  }
  get #visibleOptions(): Choice[] {
    const query = this.#query.trim().toLocaleLowerCase();
    return this.#editable && this.#filtering && query
      ? this.#options.filter((option) => option.label.toLocaleLowerCase().includes(query))
      : this.#options;
  }
  #readOptions(): void {
    const previous = this.#selectedOption;
    const byValue = new Map(this.#options.map((option) => [option.value, option]));
    this.#options = readOptionChoices(this).map((option) => {
      const current = byValue.get(option.value);
      if (
        current &&
        current.label === option.label &&
        current.disabled === option.disabled &&
        current.description === option.description
      )
        return current;
      return this.#interactiveOption(option);
    });
    // The stored selection stays, so it returns with its option.
    if (previous && !this.#selectedOption && !this.#editable) this.#query = "";
    if (this.#selectedOption && (!previous || this.#query === previous.label)) this.#query = this.#selectedOption.label;
    this.#sync();
  }
  #interactiveOption(option: Choice): InteractiveOption {
    return {
      ...option,
      bind: (node) => this.#navigation?.api.bind(node, { key: option.value, props: option }),
      highlight: () => {
        if (!this.#open || option.disabled || this.#navigation?.get().highlighted === option.value) return;
        this.#navigation?.api.highlight(option.value);
        this.#render();
      },
      choose: () => {
        if (!this.#open || option.disabled) return;
        this.#choose(option.value);
        this.#close(true);
      },
    };
  }
  #choose(value: string): void {
    if (this.#disabled || this.readOnly) return;
    const before = this.value;
    this.#selected = value;
    this.#query = this.#selectedOption?.label ?? "";
    this.#dirty = true;
    this.#filtering = false;
    this.#sync();
    if (this.value !== before) this.#emitCommit();
  }
  #edit(event: InputEvent): void {
    event.stopPropagation();
    if (this.#disabled || this.readOnly) return;
    const before = this.value;
    this.#query = this.#input!.value;
    this.#selected = "";
    this.#filtering = true;
    this.#dirty = true;
    this.#sync();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    if (before) this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }
  #emitCommit(): void {
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }
  #close(restoreFocus = false): void {
    this.#dismiss?.();
    this.#dismiss = undefined;
    this.#open = false;
    this.#navigation?.api.highlight(null);
    this.#search.reset();
    this.#hidePopup();
    this.#render();
    if (restoreFocus) this.focus();
  }
  #show(editing = false): void {
    if (!this.#navigation || this.#disabled || this.readOnly) return;
    if (!editing) this.#filtering = false;
    if (!this.#open) {
      this.#open = true;
      this.#navigation.api.highlight(this.value || null);
      this.#render();
      this.#dismiss = bindLayer(this.#content, {
        contains: (node) => node === this || this.shadowRoot!.contains(node),
        onDismiss: (reason) => this.#close(reason === "escape-key"),
      });
      (this.#input ?? this.#content).focus();
    } else this.#render();
  }
  #key(event: KeyboardEvent): void {
    const nav = this.#navigation;
    if (!nav || event.defaultPrevented || this.#composing || event.isComposing || this.#disabled || this.readOnly)
      return;
    if (event.composedPath().includes(this.#clear)) return;
    const key = event.key;
    if (key === "Tab") {
      if (this.#open) this.#close(!this.#editable);
      return;
    }
    if (key === "Enter" || (!this.#editable && key === " " && !this.#search.active())) {
      if (this.#editable && !this.#open) return;
      event.preventDefault();
      if (!this.#open) this.#show();
      else {
        const value = nav.get().highlighted;
        if (value && enabledChoice(this.#visibleOptions, value)) this.#choose(value);
        this.#close(true);
      }
    } else if (["ArrowDown", "ArrowUp", "Home", "End", "PageUp", "PageDown"].includes(key)) {
      if (!this.#open && this.#editable && key !== "ArrowDown" && key !== "ArrowUp") return;
      event.preventDefault();
      if (!this.#open) this.#show();
      if (key === "Home" || key === "End") nav.api.move(key === "Home" ? "first" : "last", event);
      else if (key === "ArrowDown" || key === "ArrowUp") nav.api.move(key === "ArrowDown" ? 1 : -1, event);
      else nav.api.keydown(event);
      this.#render();
    } else if (!this.#editable && isTypeaheadKey(event)) {
      const options = this.#visibleOptions.filter((option) => !option.disabled);
      const index = this.#search(
        key,
        options.map((option) => option.label),
        options.findIndex((option) => option.value === (nav.get().highlighted ?? this.value)),
      );
      const option = options[index];
      if (!option) return;
      event.preventDefault();
      if (this.#open) nav.api.highlight(option.value);
      else this.#choose(option.value);
      this.#render();
    }
  }
  [submitValue](): string | null {
    return this.value || null;
  }
  [saveState](): string {
    return JSON.stringify([this.value, this.#query]);
  }
  [validateField](internals: ElementInternals): void {
    const value = this.value;
    const message = this.#customError || (this.required && !value ? "Choose an option." : "");
    internals.setValidity(
      message ? (this.#customError ? { customError: true } : { valueMissing: true }) : {},
      message,
      this.#input ?? this.#trigger,
    );
  }
  #sync(): void {
    formHandle(this).sync();
    if (this.value) this.#internals.states.add("selected");
    else this.#internals.states.delete("selected");
    if (this.#disabled || this.readOnly) this.#close();

    this.#render();
  }
  #hidePopup(): void {
    if (this.#positioner.matches(":popover-open")) this.#positioner.hidePopover();
    this.#positioner.hidden = true;
  }
  #render(): void {
    const nav = this.#navigation;
    if (!nav) return;
    const label = fieldLabel(this, this.labels, "Choose an option");
    const target = this.#input ?? this.#trigger;
    target.setAttribute("role", "combobox");
    target.setAttribute("aria-haspopup", "listbox");
    target.setAttribute("aria-controls", this.#content.id);
    target.setAttribute("aria-expanded", String(this.#open));
    this.#trigger.disabled = this.#disabled;
    this.#trigger.toggleAttribute("data-placeholder-shown", !this.value);
    this.#control.toggleAttribute("data-disabled", this.#disabled);
    if (this.#input) {
      this.#input.disabled = this.#disabled;
      this.#input.readOnly = this.readOnly;
      this.#input.placeholder = this.placeholder;
      this.#input.setAttribute("aria-autocomplete", "list");
      this.#trigger.tabIndex = -1;
      if (!this.#composing && this.#input.value !== this.#query) this.#input.value = this.#query;
      this.#trigger.setAttribute("aria-label", `Show options for ${label}`);
    }
    target.removeAttribute("aria-labelledby");
    target.setAttribute("aria-label", label);
    target.setAttribute("aria-description", referencedText(this, "aria-describedby"));
    target.setAttribute("aria-invalid", String(visiblyInvalid(this)));
    target.setAttribute("aria-required", String(this.required));
    target.setAttribute("aria-readonly", String(this.readOnly));
    this.#content.removeAttribute("aria-labelledby");
    this.#content.setAttribute("aria-label", `${label} options`);
    if (this.#valueText) this.#valueText.textContent = this.#selectedOption?.label ?? this.placeholder;
    this.#clear.hidden = !this.value && !this.#query;
    this.#clear.disabled = this.#disabled || this.readOnly;
    this.#clear.setAttribute("aria-label", `Clear ${label}`);
    const visibleOptions = this.#visibleOptions;
    const visible = new Set(visibleOptions);
    const optionId = (value: string) => `${nav.id}-option-${encodeURIComponent(value)}`;
    const selected = this.value;
    const highlighted = nav.get().highlighted;
    this[renderChoiceRows]?.(
      this.#options.map((option) => ({
        ...option,
        id: optionId(option.value),
        visible: visible.has(option),
        highlighted: highlighted === option.value,
        selected: selected === option.value,
      })),
    );
    this.#empty.hidden = visible.size > 0;
    const active = nav.get().highlighted;
    if (active && enabledChoice(visibleOptions, active)) target.setAttribute("aria-activedescendant", optionId(active));
    else target.removeAttribute("aria-activedescendant");
    if (this.#announcement) {
      this.#announcement.hidden = !this.#open;
      const count = this.#open && this.#filtering ? visible.size : 0;
      const message = count ? count + (count === 1 ? " option" : " options") : "";
      if (this.#announcement.textContent !== message) this.#announcement.textContent = message;
    }
    if (this.#open && !this.#disabled && !this.readOnly && this.isConnected) {
      this.#positioner.hidden = false;
      if (!this.#positioner.matches(":popover-open")) this.#positioner.showPopover();
      this.#internals.states.add("open");
    } else {
      this.#hidePopup();
      this.#internals.states.delete("open");
    }
  }
}
