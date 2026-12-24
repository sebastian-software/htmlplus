/** Why a chosen or dropped file was not added. */
export type FileRejectionReason = "type" | "too-large" | "too-small" | "too-many" | "duplicate" | "folder";
export interface FileRejection {
  readonly file: File;
  readonly reason: FileRejectionReason;
}

export interface FileConstraints {
  readonly accept: string;
  /** The effective limit. A field without `multiple` holds one file. */
  readonly maxFiles: number;
  readonly maxFileSize: number | null;
  readonly minFileSize: number | null;
}
/** The parts of a File the rules need. */
type FileFacts = Pick<File, "name" | "size" | "type" | "lastModified">;

const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

/** A localized size in decimal units, such as `1.5 MB`. The locale defaults to the browser's language. */
export function formatFileSize(size: number, locale?: string): string {
  let value = Math.max(0, size),
    unit = 0;
  // Compare the rounded value, so 999,999 bytes read as 1 MB rather than 1,000 kB.
  while (unit < units.length - 1 && Math.round(value * 10) / 10 >= 1000) {
    value /= 1000;
    unit++;
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: units[unit],
    unitDisplay: unit ? "short" : "long",
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Applies an `accept` list, which is only a hint to the native picker and unknown to a drop.
 * Tokens other than extensions, MIME types, and MIME wildcards are ignored, as in HTML.
 */
export function acceptsFile(file: Pick<File, "name" | "type">, accept: string): boolean {
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter((token) => /^\.[^/]+$|^[^/]+\/[^/]+$/.test(token));
  if (!tokens.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.split(";")[0]!.trim().toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token);
    if (token === "*/*") return true;
    return token.endsWith("/*") ? type.startsWith(token.slice(0, -1)) : type === token;
  });
}

/** The first rule a file breaks on its own, independently of the rest of the selection. */
export function fileProblem(
  file: FileFacts,
  { accept, maxFileSize, minFileSize }: FileConstraints,
): "type" | "too-large" | "too-small" | null {
  if (!acceptsFile(file, accept)) return "type";
  if (maxFileSize !== null && file.size > maxFileSize) return "too-large";
  if (minFileSize !== null && file.size < minFileSize) return "too-small";
  return null;
}

function sameFile(a: FileFacts, b: FileFacts): boolean {
  return a.name === b.name && a.size === b.size && a.type === b.type && a.lastModified === b.lastModified;
}

/**
 * Adds files a person chose to the current selection. Rejected files never displace selected ones:
 * a single-file field is only replaced by an acceptable file, and a multiple field fills up in order.
 */
export function addFiles(
  current: readonly File[],
  incoming: readonly File[],
  constraints: FileConstraints,
  folders: ReadonlySet<File> = new Set(),
): { files: File[]; rejections: FileRejection[] } {
  const replace = constraints.maxFiles === 1;
  const files = replace ? [] : [...current];
  const rejections: FileRejection[] = [];
  for (const file of incoming) {
    const reason: FileRejectionReason | null = folders.has(file)
      ? "folder"
      : (fileProblem(file, constraints) ??
        (files.some((selected) => sameFile(selected, file))
          ? "duplicate"
          : files.length >= constraints.maxFiles
            ? "too-many"
            : null));
    if (reason) rejections.push({ file, reason });
    else files.push(file);
  }
  return { files: files.length ? files : [...current], rejections };
}
