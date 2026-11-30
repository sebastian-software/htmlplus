import type { OptionChoice } from "./option-choices.js";

export interface InteractiveOption extends OptionChoice {
  bind(node: HTMLElement): (() => void) | undefined;
  highlight(): void;
  choose(): void;
}

export interface ChoiceRow extends InteractiveOption {
  id: string;
  visible: boolean;
  highlighted: boolean;
  selected: boolean;
}

/** Synchronous view update shared by the compiled list and its HTML+ controller. */
export const renderChoiceRows = Symbol("renderChoiceRows");
