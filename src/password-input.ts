import { passwordInput } from "@ui-sdk/core/password-input";
import { label } from "./compound-input.js";
import PasswordEditor from "./password-input.generated.js";
import { textField } from "./text-field-base.js";
import { interactionId } from "./interaction.js";

export class HPlusPasswordInput extends textField(PasswordEditor) {
  static override observedAttributes = [...super.observedAttributes, "show-label", "hide-label"];
  #id = interactionId("password");
  #behavior?: ReturnType<typeof passwordInput>;

  #control: HTMLElement;
  #trigger: HTMLButtonElement;
  #visible = false;
  #form?: HTMLFormElement | null;
  constructor() {
    super();
    this.#control = this.shadowRoot!.querySelector<HTMLElement>('[part="control"]')!;
    this.#trigger = this.#control.querySelector("button")!;
    this.#trigger.addEventListener("click", () => {
      if (this.input.disabled) return;
      const start = this.input.selectionStart,
        end = this.input.selectionEnd;
      this.#behavior?.api.toggleVisible();
      this.input.focus({ preventScroll: true });
      if (start !== null && end !== null) this.input.setSelectionRange(start, end);
    });
  }
  override get defaultAutocomplete(): AutoFill {
    return "current-password";
  }
  protected override get upgradedProperties(): readonly string[] {
    return ["value", "visible"];
  }
  // Passwords are submitted but must stay out of session-history restoration data.
  protected override get restorationState(): string | null {
    return null;
  }
  override formStateRestoreCallback(state: string): void {
    this.#visible = false;
    super.formStateRestoreCallback(state);
  }
  get visible(): boolean {
    return this.#visible;
  }
  set visible(value: boolean) {
    this.#visible = Boolean(value);
    this.refresh();
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.#behavior = passwordInput(this.#options());
    this.refresh();
    this.formAssociatedCallback(this.form);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#behavior?.destroy();
    this.#behavior = undefined;

    this.#form?.removeEventListener("submit", this.#hide);
    this.#form = null;
  }
  formAssociatedCallback(form: HTMLFormElement | null): void {
    this.#form?.removeEventListener("submit", this.#hide);
    this.#form = form;
    form?.addEventListener("submit", this.#hide);
  }
  #hide = (): void => {
    this.visible = false;
  };
  override formResetCallback(): void {
    this.#visible = false;
    super.formResetCallback();
  }
  override refresh(): void {
    super.refresh();
    this.#behavior?.setOptions(this.#options());
    if (!this.#trigger) return;
    this.input.type = this.#visible ? "text" : "password";
    this.#trigger.disabled = this.input.disabled;
    this.#trigger.setAttribute(
      "aria-label",
      this.getAttribute(this.#visible ? "hide-label" : "show-label") ||
        (this.#visible ? "Hide password" : "Show password"),
    );
    this.#trigger.setAttribute("aria-pressed", String(this.#visible));
    if (!this.input.id) this.input.id = `${this.#id}-editor`;
    this.#trigger.setAttribute("aria-controls", this.input.id);
    this.#trigger.tabIndex = this.input.disabled ? -1 : 0;
    this.#trigger.removeAttribute("aria-expanded");
    this.#trigger.querySelector<SVGElement>("[data-slash]")!.style.display = this.#visible ? "none" : "";
    label(this);
  }
  #options() {
    return {
      id: this.#id,
      visible: this.#visible,
      disabled: this.input.disabled,
      onVisibleChange: (visible: boolean) => {
        this.#visible = visible;
        this.refresh();
        this.dispatchEvent(new CustomEvent("visibilitychange", { detail: { visible } }));
      },
    };
  }
}
