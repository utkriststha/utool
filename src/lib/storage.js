// Validate stored data before it reaches controlled inputs or tool calculations.
export function matchesShape(value, fallback) {
  if (fallback === null) return value === null;
  if (Array.isArray(fallback)) {
    return (
      Array.isArray(value) &&
      value.every((item) =>
        fallback.length
          ? matchesShape(item, fallback[0])
          : typeof item === "string",
      )
    );
  }
  if (typeof fallback === "object") {
    return (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.entries(fallback).every(([key, sample]) =>
        matchesShape(value[key], sample),
      )
    );
  }
  return (
    typeof value === typeof fallback &&
    (typeof value !== "number" || Number.isFinite(value))
  );
}

export function readStored(
  key,
  fallback,
  validate = (value) => matchesShape(value, fallback),
) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    return validate(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return "Saved in this browser.";
  } catch {
    return "Could not save in this browser. Keep a copy before closing this page.";
  }
}
