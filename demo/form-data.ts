import { formatFileSize } from "../src/file-selection.js";

/** What both demo pages show for a File entry. FormData holds the actual File. */
export interface FileEntry {
  readonly name: string;
  readonly size: number;
  readonly type: string;
}
export type Entry = [name: string, value: string | FileEntry];

export function formEntries(form: HTMLFormElement, submitter?: HTMLElement | null): Entry[] {
  return Array.from(new FormData(form, submitter), ([name, value]) => [
    name,
    typeof value === "string" ? value : { name: value.name, size: value.size, type: value.type },
  ]);
}

export function entryText(value: string | FileEntry): string {
  return typeof value === "string"
    ? value
    : `${value.name} (${formatFileSize(value.size, "en-US")}, ${value.type || "unknown type"})`;
}
