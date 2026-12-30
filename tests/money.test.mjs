import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAmount, roundMoney } from "../src/utils/money.ts";

test("parses supported formats", () => {
  for (const [input, expected] of [
    ["1,000", 1000], ["1,000,000.50", 1000000.5], ["2,50", 2.5],
    ["2.5", 2.5], ["١٥٠٠", 1500],
  ]) assert.equal(parseAmount(input), expected, input);
});

test("rejects invalid or ambiguous input", () => {
  for (const input of ["", "0", "-5", "50.000", "12abc", "1,00,000"])
    assert.equal(parseAmount(input), null, input);
});

test("settled balance is exactly zero", () => {
  assert.equal(roundMoney(0.1 + 0.2 - 0.3), 0);
});
