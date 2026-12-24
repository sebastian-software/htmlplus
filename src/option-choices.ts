export interface OptionChoice {
  value: string;
  label: string;
  description: string;
  disabled: boolean;
}

/** One option supplied through an element's `items` property. Further fields of your own are kept for `renderItem`. */
export interface OptionItem {
  /** The submitted identifier. Items without one, and later duplicates, are skipped. */
  readonly value: string;
  /** Defaults to the value. Typeahead and search match it, and it names an option whose custom content has no text. */
  readonly label?: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

/** Method parameters are bivariant, so a callback may name its own, wider item type. */
type ItemRenderer = { render(item: OptionItem): Node | string };

/** Draws an option's content. A string stays text; only a node can add markup. */
export type RenderItem = ItemRenderer["render"];

export interface ListOption extends OptionChoice {
  /** What `renderItem` receives: the caller's own object, or the values read from an `<option>`. */
  item: OptionItem;
}

/** Item data follows the same defaults as `<option>` children. */
export function readOptionItems(items: readonly OptionItem[]): ListOption[] {
  const seen = new Set<string>();
  const options: ListOption[] = [];
  for (const item of items) {
    const value = String(item.value ?? "");
    if (!value || seen.has(value)) continue;
    seen.add(value);
    options.push({
      value,
      label: item.label ? String(item.label) : value,
      description: item.description ?? "",
      disabled: Boolean(item.disabled),
      item,
    });
  }
  return options;
}

/** Direct child options follow native <option> defaults; the first duplicate identifier wins. */
export function readOptionChoices(host: Element): OptionChoice[] {
  const seen = new Set<string>();
  return Array.from(host.children).flatMap((option) => {
    if (!(option instanceof HTMLOptionElement) || !option.value || seen.has(option.value)) return [];
    seen.add(option.value);
    return [
      {
        value: option.value,
        label: option.label || option.value,
        description: option.dataset.description ?? "",
        disabled: option.disabled,
      },
    ];
  });
}

/** A stored selection only counts while its option is present and enabled, and returns with it. */
export function enabledChoice<Choice extends OptionChoice>(
  choices: readonly Choice[],
  value: string,
): Choice | undefined {
  return choices.find((choice) => choice.value === value && !choice.disabled);
}
