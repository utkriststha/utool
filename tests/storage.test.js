import test from "node:test";
import assert from "node:assert/strict";
import { readStored, writeStored } from "../src/lib/storage.js";

test("settings survive reads, resets and empty or falsy values", () => {
  const entries = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, value),
    },
  });
  for (const [key, value, fallback] of [
    ["page", "timezone", "calculator"],
    ["picker", "", "Alex"],
    ["counter", 0, 10],
    ["navigation", false, true],
    ["clocks", [], ["UTC"]],
    ["form", { mode: "add", days: "-3" }, { mode: "between", days: "7" }],
  ]) {
    assert.match(writeStored(key, value), /Saved/);
    assert.deepEqual(readStored(key, fallback), value);
    writeStored(key, fallback);
    assert.deepEqual(readStored(key, fallback), fallback);
  }
});

test("invalid, missing and obsolete settings fall back safely", () => {
  for (const raw of [null, "{broken", "null", '"wrong type"', '{"days":3}']) {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: { getItem: () => raw },
    });
    assert.deepEqual(readStored("form", { days: "7" }), { days: "7" });
  }
  globalThis.localStorage.getItem = () => '"removed-tool"';
  assert.equal(
    readStored("page", "calculator", (value) =>
      ["calculator", "timezone"].includes(value),
    ),
    "calculator",
  );
});

test("blocked storage and quota failures do not throw", () => {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Blocked");
    },
  });
  assert.equal(readStored("key", "default"), "default");
  assert.match(writeStored("key", "new"), /Could not save/);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      setItem() {
        throw new Error("Quota");
      },
    },
  });
  assert.match(writeStored("key", "new"), /Could not save/);
  delete globalThis.localStorage;
});
