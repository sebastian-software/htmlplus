import test from "node:test";
import assert from "node:assert/strict";
import { acceptsFile, addFiles, fileProblem, formatFileSize } from "../dist/src/file-selection.js";

const file = (name, size = 1, type = "", lastModified = 0) => ({ name, size, type, lastModified });
const open = { accept: "", maxFiles: Infinity, maxFileSize: null, minFileSize: null };
const outcome = ({ files, rejections }) => [
  files.map(({ name }) => name),
  rejections.map(({ file, reason }) => [file.name, reason]),
];

test("file sizes use decimal units, one fraction digit, and the locale", () => {
  assert.deepEqual(
    [0, 1, 999, 1000, 1500, 999_949, 999_950, 2_000_000, 1.5e9, 3e12, 5e15].map((size) =>
      formatFileSize(size, "en-US"),
    ),
    ["0 bytes", "1 byte", "999 bytes", "1 kB", "1.5 kB", "999.9 kB", "1 MB", "2 MB", "1.5 GB", "3 TB", "5,000 TB"],
  );
  assert.equal(formatFileSize(1_500_000, "de-DE").replace(/\s/g, " "), "1,5 MB");
  assert.equal(formatFileSize(-1, "en-US"), "0 bytes");
  assert.equal(typeof formatFileSize(1), "string");
});

test("accept matches extensions, MIME types, and wildcards without case", () => {
  const photo = file("Photo.JPG", 1, "image/jpeg");
  for (const accept of ["", "  ", ".jpg", ".png, .JPG", "image/jpeg", "IMAGE/*", "*/*", ".pdf,image/*"])
    assert.equal(acceptsFile(photo, accept), true, accept);
  for (const accept of [".png", "image/png", "audio/*", "application/jpeg"])
    assert.equal(acceptsFile(photo, accept), false, accept);
  assert.equal(acceptsFile(file("archive.tar.gz"), ".tar.gz"), true);
  assert.equal(acceptsFile(file("notes.txt", 1, "text/plain;charset=utf-8"), "text/plain"), true);
  // Without a type from the browser, only an extension can match.
  assert.equal(acceptsFile(file("photo.heic"), "image/*"), false);
  assert.equal(acceptsFile(file("photo.heic"), "image/*,.heic"), true);
  // Invalid tokens are no constraint, as in HTML.
  assert.equal(acceptsFile(photo, "jpeg, *, /"), true);
});

test("size bounds are inclusive", () => {
  const rules = { ...open, minFileSize: 10, maxFileSize: 20 };
  assert.deepEqual(
    [9, 10, 20, 21].map((size) => fileProblem(file("a", size), rules)),
    ["too-small", null, null, "too-large"],
  );
  assert.equal(fileProblem(file("empty", 0), open), null);
  assert.equal(fileProblem(file("a.exe", 99), { ...rules, accept: ".txt" }), "type");
});

test("a multiple field appends in order, skips duplicates, and rejects what does not fit", () => {
  const current = [file("a.txt")];
  const rules = { ...open, accept: ".txt", maxFiles: 3 };
  const incoming = ["b.exe", "a.txt", "b.txt", "c.txt", "d.txt"].map((name) => file(name));
  assert.deepEqual(outcome(addFiles(current, incoming, rules)), [
    ["a.txt", "b.txt", "c.txt"],
    [
      ["b.exe", "type"],
      ["a.txt", "duplicate"],
      ["d.txt", "too-many"],
    ],
  ]);
  assert.deepEqual(
    current.map(({ name }) => name),
    ["a.txt"],
  );
  // A newer version of a selected file is a different file.
  assert.deepEqual(outcome(addFiles(current, [file("a.txt", 1, "", 5)], rules)), [["a.txt", "a.txt"], []]);
});

test("a single field is replaced only by an acceptable file", () => {
  const current = [file("a.txt")];
  const rules = { ...open, accept: ".txt", maxFiles: 1 };
  assert.deepEqual(outcome(addFiles(current, [file("b.exe")], rules)), [["a.txt"], [["b.exe", "type"]]]);
  assert.deepEqual(outcome(addFiles(current, [file("b.exe"), file("b.txt"), file("c.txt")], rules)), [
    ["b.txt"],
    [
      ["b.exe", "type"],
      ["c.txt", "too-many"],
    ],
  ]);
});

test("folders are rejected before every other rule", () => {
  const folder = file("photos", 96);
  assert.deepEqual(outcome(addFiles([], [folder, file("a.txt")], { ...open, accept: ".txt" }, new Set([folder]))), [
    ["a.txt"],
    [["photos", "folder"]],
  ]);
});
