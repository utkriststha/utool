import test from "node:test";
import assert from "node:assert/strict";
import { calculatorReducer, initialState } from "../src/lib/calculator.js";
import { calculateBmi, changeCount, convertAmount } from "../src/lib/tools.js";
import { fetchJson, readJoke, readRates } from "../src/lib/api.js";

function calculate(sequence) {
  return sequence.reduce(
    (state, key) =>
      calculatorReducer(
        state,
        /[0-9.]/.test(key)
          ? { type: "digit", value: key }
          : "+-*/".includes(key)
            ? { type: "operator", value: key }
            : { type: key === "=" ? "equals" : key },
      ),
    initialState,
  );
}

test("calculator supports all four operations and sequential chaining", () => {
  for (const [input, expected] of [
    ["8+2=", "10"],
    ["8-2=", "6"],
    ["8*2=", "16"],
    ["8/2=", "4"],
    ["2+3*4=", "20"],
  ])
    assert.equal(calculate([...input]).current, expected);
});
test("deleting a digit preserves the pending operator and left operand", () =>
  assert.equal(
    calculate(["1", "2", "+", "3", "4", "delete", "="]).current,
    "15",
  ));
test("incomplete and repeated equals preserve the display", () => {
  for (const input of ["=", "2=", "2+=", "2+3=="])
    assert.equal(
      calculate([...input]).current,
      input === "=" ? "0" : input === "2+3==" ? "5" : "2",
    );
});
test("decimal entry, duplicate decimals, and decimal after a result work", () => {
  assert.equal(calculate([...".2+.1="]).current, "0.3");
  assert.equal(calculate([...".2.3"]).current, "0.23");
  assert.equal(calculate([..."1+2=."]).current, "0.");
});
test("replacing an operator and continuing a result work", () => {
  assert.equal(calculate([..."5+-2="]).current, "3");
  assert.equal(calculate([..."5+2=*3="]).current, "21");
});
test("division by zero is recoverable and does not produce Infinity", () => {
  assert.equal(calculate([..."8/0="]).current, "Error");
  assert.equal(calculate([..."8/0=2"]).current, "2");
  assert.deepEqual(calculate([..."8/0=", "clear"]), initialState);
});
test("sign changes are supported", () =>
  assert.equal(calculate(["5", "sign", "+", "2", "="]).current, "-3"));

test("BMI computes metric and imperial directly from entered values", () => {
  assert.deepEqual(
    calculateBmi({ unit: "metric", weight: "70", height: "175" }),
    { value: "22.9", category: "Healthy range" },
  );
  assert.equal(
    calculateBmi({
      unit: "imperial",
      weight: "154.323584",
      height: "5",
      inches: "8.897638",
    }).value,
    "22.9",
  );
});
test("BMI categories use adult 18.5, 25, and 30 boundaries", () => {
  for (const [weight, category] of [
    [73.6, "Underweight"],
    [74, "Healthy range"],
    [100, "Overweight"],
    [120, "Obesity range"],
  ])
    assert.equal(
      calculateBmi({ unit: "metric", weight, height: 200 }).category,
      category,
    );
});
test("BMI rejects empty, nonfinite, out of range, and invalid imperial values", () => {
  for (const values of [
    { weight: "" },
    { weight: 0 },
    { weight: -2 },
    { weight: 301 },
    { weight: Infinity },
    { height: 0 },
    { height: "bad" },
    { unit: "imperial", height: 5, inches: 12 },
    { unit: "imperial", height: 5.5 },
  ])
    assert.throws(() =>
      calculateBmi({ unit: "metric", weight: 70, height: 175, ...values }),
    );
});
test("counter accepts untouched default step and supports negative totals", () => {
  assert.equal(changeCount(0, "5", 1), 5);
  assert.equal(changeCount(0, "5", -1), -5);
});
test("counter rejects fractional, empty, nonpositive, and unsafe steps or totals", () => {
  for (const value of [
    "",
    0,
    -1,
    1.2,
    "abc",
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ])
    assert.throws(() => changeCount(0, value, 1));
  assert.throws(() => changeCount(Number.MAX_SAFE_INTEGER, 1, 1));
});
test("currency handles zero and rejects bad amounts or unavailable rates", () => {
  assert.equal(convertAmount("0", 1.5), 0);
  assert.equal(convertAmount("10", 1.5), 15);
  for (const [amount, rate] of [
    ["", 1],
    [-1, 1],
    ["bad", 1],
    [10, undefined],
    [10, 0],
    [10, -1],
    [10, Infinity],
    [1e308, 100],
  ])
    assert.throws(() => convertAmount(amount, rate));
});
test("currency response validation rejects errors and a mismatched base", () => {
  const data = {
    result: "success",
    base_code: "AUD",
    rates: { NPR: 90 },
    time_last_update_utc: "Thu, 24 Dec 2026 00:00:00 +0000",
  };
  assert.equal(readRates(data, "AUD").rates.NPR, 90);
  assert.throws(() => readRates(data, "USD"));
  assert.throws(() => readRates({ result: "error" }, "AUD"));
});
test("joke responses support single and two-part jokes and reject malformed results", () => {
  assert.equal(readJoke({ joke: "A dad joke" }, "dad"), "A dad joke");
  assert.equal(
    readJoke(
      { type: "twopart", setup: "Setup", delivery: "Punchline" },
      "geek",
    ),
    "Setup\n\nPunchline",
  );
  assert.equal(
    readJoke({ type: "single", joke: "A geek joke" }, "geek"),
    "A geek joke",
  );
  for (const data of [
    {},
    { joke: "" },
    { error: true, joke: "Error" },
    { type: "twopart", setup: "Incomplete" },
  ])
    assert.throws(() => readJoke(data, "geek"));
});
test("HTTP helper checks status and passes a cancellable signal", async (t) => {
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.ok(options.signal instanceof AbortSignal);
    return { ok: true, json: async () => ({ joke: "Hello" }) };
  });
  assert.deepEqual(await fetchJson("https://example.test"), { joke: "Hello" });
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: false }));
  await assert.rejects(fetchJson("https://example.test"), /unavailable/);
});
