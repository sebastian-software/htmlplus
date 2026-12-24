import { createIcon } from "./icons.js";
import type { HPlusTags } from "./tags.js";
import type { I18nOverrides } from "./i18n.js";

/** Built-in strings of Tags. `{tag}` stands for the tag's text. */
export interface TagsText {
  /** Name of a field without a label. */
  label: string;
  /** Used without a `placeholder` attribute. */
  placeholder: string;
  /** Validation message of a required field without tags. */
  required: string;
  /** Name of a tag's remove button. */
  remove: string;
}
export type TagsI18n = I18nOverrides<TagsText>;

export const tagsText: TagsText = {
  label: "Tags",
  placeholder: "Add a tag…",
  required: "Add at least one tag.",
  remove: "Remove {tag}",
};

export const resetTags = Symbol("resetTags");
export const validateTags = Symbol("validateTags");

export function tagField(host: HTMLElement): HPlusTags {
  return host as HPlusTags;
}

export function parseTags(source: string | null): string[] | null {
  if (source === null) return null;
  try {
    const values: unknown = JSON.parse(source);
    if (Array.isArray(values) && values.every((value) => typeof value === "string")) return values;
  } catch {
    // Invalid defaults and incompatible browser restoration data are ignored.
  }
  return null;
}

export function tagEntries(name: string, values: readonly string[]): FormData | null {
  if (!name) return null;
  const data = new FormData();
  for (const value of values) data.append(name, value);
  return data;
}

function change(field: HPlusTags, values: string[]): void {
  field.value = values;
  field.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  field.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
}

export function commitDraft(field: HPlusTags, input: HTMLInputElement): void {
  if (input.disabled || field.readOnly) return;
  const next = input.value.trim();
  if (!next) return;
  input.value = "";
  const values = field.value;
  if (!values.includes(next)) change(field, [...values, next]);
}

export function handleTagKey(field: HPlusTags, event: KeyboardEvent): void {
  const input = event.currentTarget as HTMLInputElement;
  if (event.isComposing || input.disabled || field.readOnly) return;
  if (event.key === "Enter" || event.key === ",") {
    event.preventDefault();
    commitDraft(field, input);
  } else if (event.key === "Backspace" && !input.value) {
    event.preventDefault();
    field.shadowRoot?.querySelector<HTMLButtonElement>("[part=tag]:last-child button")?.focus();
  }
}

export function removeTag(field: HPlusTags, value: string): void {
  if (field.matches(":disabled") || field.readOnly) return;
  change(
    field,
    field.value.filter((tag) => tag !== value),
  );
  field.focus();
}

export function addRemoveIcons(root: ParentNode): void {
  for (const button of root.querySelectorAll("button:empty")) {
    const icon = createIcon("close");
    icon.part.add("remove-icon");
    button.append(icon);
  }
}
