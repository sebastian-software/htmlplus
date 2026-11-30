import { HPlusChoice } from "./choice.js";

export class HPlusCombobox extends HPlusChoice {
  constructor() {
    super(true);
  }
  protected override get upgradedProperties(): readonly string[] {
    return ["value", "query"];
  }
  get query(): string {
    return this.queryText;
  }
  set query(value: string) {
    this.queryText = value;
  }
}
