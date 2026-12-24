import { presentValidity } from "./naos-form.js";
import { effect, For, formControl, host } from "@naos-ui/core";
import {
  addRemoveIcons,
  commitDraft,
  handleTagKey,
  parseTags,
  removeTag,
  resetTags,
  tagEntries,
  tagField,
  tagsText,
  validateTags,
  type TagsI18n,
} from "./tags-behavior.js";
import { tagsStyle } from "./tags-style.js";
import { fillText, i18nText } from "./i18n.js";

// Form lookups, page CSS, and frameworks read these attributes. HPlusTags reflects `readonly` itself.
export const options = {
  define: false,
  delegatesFocus: true,
  reflect: ["name", "disabled", "required"],
  styles: [tagsStyle],
};

type TagsProps = {
  value?: readonly string[];
  name?: string;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  i18n?: TagsI18n;
};

export function Tags({
  value = [],
  name = "",
  disabled = false,
  required = false,
  readOnly = false,
  i18n = {},
}: TagsProps = {}) {
  const form = formControl({
    value: () => tagEntries(name, value),
    state: () => JSON.stringify(value),
    validate: (internals) => tagField(host().element)[validateTags](internals, required, disabled),
    afterValidate: () => tagField(host().element)[presentValidity](),
    reset: () => {
      tagField(host().element)[resetTags]();
    },
    restore: (state, _mode) => {
      const restored = typeof state === "string" ? parseTags(state) : null;
      if (restored) tagField(host().element).value = restored;
    },
    disabled,
  });
  void form;
  effect(() => {
    void value;
    addRemoveIcons(host().root);
  });
  return (
    <div part="control">
      <div part="tokens">
        <For each={value}>
          {(tag, index) => (
            <span key={tag} part="tag">
              <span part="tag-label">{tag}</span>
              <button
                type="button"
                part="remove-button"
                data-index={index}
                aria-label={fillText(i18nText(tagsText, i18n, "remove"), tag)}
                disabled={disabled || readOnly}
                onClick={() => {
                  removeTag(tagField(host().element), tag);
                }}
              />
            </span>
          )}
        </For>
      </div>
      <input
        part="input"
        type="text"
        autocomplete="off"
        placeholder="Add a tag…"
        disabled={disabled}
        readonly={readOnly}
        onKeyDown={(event) => {
          handleTagKey(tagField(host().element), event);
        }}
        onBlur={(event) => {
          commitDraft(tagField(host().element), event.currentTarget as HTMLInputElement);
        }}
        onInput={(event) => {
          event.stopPropagation();
        }}
        onChange={(event) => {
          event.stopPropagation();
        }}
      />
    </div>
  );
}
