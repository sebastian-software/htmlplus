import { setAttribute } from "./dom.js";
import { referencedText } from "./field-label.js";
import type { I18nOverrides } from "./i18n.js";
import { direction } from "./interaction.js";
import { chooseOption, presentField, type OptionFieldText } from "./option-controller.js";
import { controller, OptionField } from "./option-field.js";

/** Built-in strings of Listbox. */
export interface ListboxText extends OptionFieldText {}
export type ListboxI18n = I18nOverrides<ListboxText>;

const listboxText: ListboxText = {
  label: "Options",
  required: "Choose an option.",
  empty: "No options found.",
  loading: "Loading options…",
};

/** An option field that is always visible. Focus stays on the list, which points to the highlighted option. */
export class HPlusListbox extends OptionField<ListboxText> {
  static override observedAttributes = [...OptionField.observedAttributes, "orientation"];
  #revealed = false;

  constructor() {
    super(listboxText);
    const field = this[controller];
    const { content, shadow, empty, announcement } = field;
    shadow.querySelector("[part=root]")!.replaceChildren(content);
    shadow.querySelector("[part=positioner]")!.remove();
    // A listbox may only own options, and this one has focus itself: the live region reports an empty list.
    empty.removeAttribute("role");
    empty.setAttribute("aria-hidden", "true");
    // Announces like a status, but this list is always there and should not add a status to the page.
    announcement.removeAttribute("role");
    announcement.setAttribute("aria-live", "polite");
    announcement.setAttribute("aria-atomic", "true");
    content.addEventListener("keydown", (event) => this.#key(event));
    // A press highlights its option before the list gets focus, which would otherwise highlight the selected one.
    content.addEventListener("pointerdown", (event) => {
      const value = field.valueFrom(event);
      if (value && !field.disabled && field.available(value)) field.highlight(value);
    });
    content.addEventListener("focus", () => {
      if (field.highlighted === null) this.#highlightStart();
      // Scrolling under a pressed pointer would move the option away from it.
      else if (content.matches(":focus-visible")) field.highlight(field.highlighted, true);
    });
  }
  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "horizontal" ? "horizontal" : "vertical";
  }
  set orientation(value: "horizontal" | "vertical") {
    this.setAttribute("orientation", value);
  }
  override focus(options?: FocusOptions): void {
    if (!this[controller].disabled) super.focus(options);
  }

  override [chooseOption](value: string): void {
    if (this[controller].disabled) return;
    this[controller].choose(value);
    this[controller].highlight(value);
  }
  #highlightStart(): void {
    const field = this[controller];
    const start = this.value || field.options.find((option) => !option.disabled)?.value;
    if (start) field.highlight(start, field.content.matches(":focus-visible"));
  }
  #key(event: KeyboardEvent): void {
    const field = this[controller];
    if (event.defaultPrevented || event.isComposing || field.disabled) return;
    const { key } = event;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const horizontal = this.orientation === "horizontal";
    const [back, forward] = !horizontal
      ? ["ArrowUp", "ArrowDown"]
      : direction(this) === "rtl"
        ? ["ArrowRight", "ArrowLeft"]
        : ["ArrowLeft", "ArrowRight"];
    if (key === back || key === forward) field.move(key === forward ? 1 : -1, event);
    else if (key === "Home" || key === "End") field.move(key === "Home" ? "first" : "last", event);
    else if (key === "PageUp" || key === "PageDown") field.navigate(event);
    else if (key === "Enter" || (key === " " && !field.typing)) {
      if (field.highlighted !== null && field.available(field.highlighted)) this[chooseOption](field.highlighted);
    } else {
      const value = field.typeahead(event);
      if (!value) return;
      field.highlight(value, true);
    }
    event.preventDefault();
  }
  [presentField](): void {
    const field = this[controller];
    if (!field.connected) return;
    const { content, disabled } = field;
    field.horizontal = this.orientation === "horizontal";
    content.tabIndex = disabled ? -1 : 0;
    setAttribute(content, "aria-label", field.label());
    setAttribute(content, "aria-description", referencedText(this, "aria-describedby") || null);
    setAttribute(content, "aria-orientation", this.orientation);
    setAttribute(content, "aria-required", String(this.required));
    setAttribute(content, "aria-disabled", disabled ? "true" : null);
    content.toggleAttribute("data-disabled", disabled);
    field.present(true, field.options.length ? "" : field.text("empty"));
    // Like a native list, start where the selection is.
    if (!this.#revealed && this.value) this.#revealed = field.reveal(this.value);
  }
}
