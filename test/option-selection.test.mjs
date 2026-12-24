import test from "node:test";
import assert from "node:assert/strict";
import { parseSelection, uniqueIds } from "../dist/src/option-controller.js";

test("a single field takes its value literally", () => {
  assert.deepEqual(parseSelection("a", false), ["a"]);
  assert.deepEqual(parseSelection('["a","b"]', false), ['["a","b"]']);
  assert.deepEqual(parseSelection("", false), []);
});

test("a multiple field takes a JSON array or one identifier", () => {
  assert.deepEqual(parseSelection('["b","a","b",""]', true), ["b", "a"]);
  assert.deepEqual(parseSelection('["a",1,null,{}]', true), ["a"]);
  assert.deepEqual(parseSelection("[]", true), []);
  assert.deepEqual(parseSelection("a", true), ["a"]);
  // Not an array, so it has to be an identifier.
  assert.deepEqual(parseSelection("[draft", true), ["[draft"]);
  assert.deepEqual(parseSelection("7", true), ["7"]);
});

test("identifiers are unique strings without blanks", () => {
  assert.deepEqual(uniqueIds(["a", "a", "", null, undefined, 3]), ["a", "3"]);
});
