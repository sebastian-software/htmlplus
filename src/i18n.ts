/** The language context of an element: itself, then its slots, parents, and shadow hosts. */
export function ancestors(element: HTMLElement): HTMLElement[] {
  const result: HTMLElement[] = [];
  let current: HTMLElement | null = element;
  while (current) {
    result.push(current);
    const root = current.getRootNode();
    current =
      current.assignedSlot ?? current.parentElement ?? (root instanceof ShadowRoot ? (root.host as HTMLElement) : null);
  }
  return result;
}

function usable(language: string | null | undefined): language is string {
  if (!language) return false;
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([language]).length > 0;
  } catch {
    return false;
  }
}

/** The nearest usable `lang`, across slots and shadow roots, then the browser's language, then US English. */
export function hostLocale(element: HTMLElement): string {
  for (const node of ancestors(element)) {
    const language = node.getAttribute("lang")?.trim();
    if (usable(language)) return language;
  }
  const fallbacks = [element.ownerDocument.documentElement.lang, element.ownerDocument.defaultView?.navigator.language];
  return fallbacks.find(usable) ?? "en-US";
}

/** Fills the placeholder of a template such as `"Remove {tag}"`. `$` patterns in the value stay literal. */
export function fillText(template: string, value: string | number): string {
  return template.replace(/\{\w+\}/, () => String(value));
}

/** Fills several placeholders by name, for a template such as `"{file} is larger than {size}."`. */
export function fillNamed(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  );
}

/** One template per plural category of the element's language. `other` covers every category left out. */
export type PluralText = { readonly other: string } & { readonly [Category in Intl.LDMLPluralRule]?: string };

/** What an element's `i18n` property accepts: any subset of its built-in strings. */
export type I18nOverrides<Text extends object> = { readonly [Key in keyof Text]?: Text[Key] | null | undefined };

/** Reads one built-in string. A missing, null, or empty override keeps the English default. */
export function i18nText<Text extends object, Key extends keyof Text>(
  defaults: Text,
  overrides: I18nOverrides<Text> | null | undefined,
  key: Key,
): Text[Key] {
  return (overrides?.[key] || defaults[key]) as Text[Key];
}

/** Picks the template for `count` in `locale`. */
export function pluralForm(forms: PluralText, count: number, locale: string): string {
  return forms[new Intl.PluralRules(locale).select(count)] ?? forms.other;
}

/** Picks the plural form for `count` in `locale` and fills in the number. */
export function pluralText(forms: PluralText, count: number, locale: string): string {
  return fillText(pluralForm(forms, count, locale), count);
}
