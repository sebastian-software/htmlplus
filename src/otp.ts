import OtpEditor from "./otp.generated.js";
import { textField } from "./text-field-base.js";
import { OtpPresentation } from "./otp-presentation.js";
import { NativeTextFormat } from "./native-format.js";
import type { FieldValidation } from "./validation.js";

export class HPlusOtp extends textField(OtpEditor) {
  static override observedAttributes = [...super.observedAttributes, "length"];
  #presentation = new OtpPresentation(this.input);
  #format = new NativeTextFormat(this.input, (value, caret) => ({
    value: value.replace(/\s/g, "").slice(0, this.length),
    caret: Math.min(value.slice(0, caret).replace(/\s/g, "").length, this.length),
  }));
  get length(): number {
    const length = Number(this.getAttribute("length") ?? 6);
    return Number.isInteger(length) && length >= 1 && length <= 12 ? length : 6;
  }
  set length(value: number) {
    this.setAttribute("length", String(value));
  }
  protected override get defaultDisplayValue(): string {
    return this.normalizeValue(this.defaultValue);
  }
  override connectedCallback(): void {
    this.#presentation.connect();
    this.#format.connect();
    super.connectedCallback();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#presentation.disconnect();
    this.#format.disconnect();
  }
  override refresh(): void {
    super.refresh();
    if (!this.hasAttribute("maxlength")) this.input.maxLength = this.length;
    this.#presentation?.sync(this.length);
  }
  override get defaultPattern(): string {
    return `[0-9]{${this.length}}`;
  }
  override get defaultInputMode(): string {
    return "numeric";
  }
  override get defaultAutocomplete(): AutoFill {
    return "one-time-code";
  }
  override normalizeValue(value: string): string {
    return value.replace(/\s/g, "");
  }
  override validateValue(_value: string): FieldValidation {
    return { message: "", detail: `${this.length} visual slots, one text input. Leading zeros stay intact.` };
  }
}
