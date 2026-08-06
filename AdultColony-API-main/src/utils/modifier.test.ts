import { test } from "node:test";
import assert from "node:assert/strict";
import { spacer, maybeError, isNumeric } from "./modifier";

test("spacer replaces spaces with +", () => {
  assert.equal(spacer("gay muscle"), "gay+muscle");
  assert.equal(spacer("no-spaces"), "no-spaces");
  assert.equal(spacer(""), "");
});

test("maybeError returns a plain success/message object", () => {
  assert.deepEqual(maybeError(false, "boom"), { success: false, message: "boom" });
  assert.deepEqual(maybeError(true, "ok"), { success: true, message: "ok" });
});

test("isNumeric distinguishes numeric strings from non-numeric ones", () => {
  assert.equal(isNumeric("123"), true);
  assert.equal(isNumeric("12.5"), true);
  assert.equal(isNumeric("abc"), false);
  // Empty string coerces to 0 via Number("") — documenting the current
  // (slightly surprising) behavior rather than assuming otherwise.
  assert.equal(isNumeric(""), true);
});
