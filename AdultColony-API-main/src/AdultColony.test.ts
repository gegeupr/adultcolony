import { test } from "node:test";
import assert from "node:assert/strict";
import AdultColony from "./AdultColony";

const adultcolony = new AdultColony();

test("removeHtmlTag strips newlines and all whitespace", () => {
  assert.equal(adultcolony.removeHtmlTag("  hello\n world  "), "helloworld");
});

test("removeHtmlTagWithoutSpace collapses whitespace but keeps single spaces", () => {
  assert.equal(
    adultcolony.removeHtmlTagWithoutSpace("  hello\n\t world  "),
    "hello world"
  );
});

test("removeAllSingleQuoteOnArray strips single quotes from every entry", () => {
  assert.deepEqual(
    adultcolony.removeAllSingleQuoteOnArray(["it's", "fine", "can't stop"]),
    ["its", "fine", "cant stop"]
  );
});

test("secondToMinute formats whole minutes and remainder seconds", () => {
  assert.equal(adultcolony.secondToMinute(90), "1min, 30sec");
  assert.equal(adultcolony.secondToMinute(59), "0min, 59sec");
  assert.equal(adultcolony.secondToMinute(0), "0min, 0sec");
});
