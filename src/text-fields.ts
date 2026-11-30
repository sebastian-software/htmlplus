import { normalizeIdentifier, validateBic, validateIban } from "./validation.js";
import type { FieldValidation } from "./validation.js";
import { NativeTextFormat, groupedIban, ibanFormat } from "./native-format.js";
import { textField } from "./text-field-base.js";
import TextEditor from "./text-editor.generated.js";

export class HPlusTextField extends textField(TextEditor) {}

export class HPlusIban extends HPlusTextField {
  #format = new NativeTextFormat(this.input, ibanFormat);
  protected override get defaultDisplayValue(): string {
    return groupedIban(this.defaultValue);
  }
  protected override presentValue(value: string): string {
    return groupedIban(value);
  }
  // Grouping separators are generated, so a limit on the canonical value allows for them.
  protected override editorLength(length: string): string {
    const count = Number(length);
    return Number.isInteger(count) && count > 0 ? String(count + Math.floor((count - 1) / 4)) : length;
  }
  override connectedCallback(): void {
    this.#format.connect();
    super.connectedCallback();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#format.disconnect();
  }
  override normalizeValue(value: string): string {
    return normalizeIdentifier(value);
  }
  override validateValue(value: string): FieldValidation {
    return validateIban(value);
  }
}
export class HPlusBic extends HPlusTextField {
  override normalizeValue(value: string): string {
    return normalizeIdentifier(value);
  }
  override validateValue(value: string): FieldValidation {
    return validateBic(value);
  }
}
