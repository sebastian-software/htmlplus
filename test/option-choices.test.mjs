import test from "node:test";
import assert from "node:assert/strict";
import { readOptionItems } from "../dist/src/option-choices.js";

test("items follow the defaults of option elements and keep the caller's object", () => {
  const first = { value: "a", label: "Apple", description: "Crisp", team: "red" };
  const options = readOptionItems([
    first,
    { value: "b" },
    { value: "a", label: "Duplicate" },
    { value: "", label: "No identifier" },
    { label: "No identifier either" },
    { value: 7, label: "Seven", disabled: true },
  ]);
  assert.deepEqual(
    options.map(({ value, label, description, disabled }) => [value, label, description, disabled]),
    [
      ["a", "Apple", "Crisp", false],
      ["b", "b", "", false],
      ["7", "Seven", "", true],
    ],
  );
  assert.equal(options[0].item, first);
});
