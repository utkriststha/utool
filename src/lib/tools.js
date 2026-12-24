export function calculateBmi({ unit, weight, height, inches = "0" }) {
  if (String(weight).trim() === "" || String(height).trim() === "")
    throw new Error("Enter your weight and height.");
  const kg = Number(weight) * (unit === "imperial" ? 0.45359237 : 1);
  const cm =
    unit === "imperial"
      ? Number(height) * 30.48 + Number(inches) * 2.54
      : Number(height);
  if (
    unit === "imperial" &&
    (!Number.isInteger(Number(height)) ||
      !Number.isFinite(Number(inches)) ||
      Number(inches) < 0 ||
      Number(inches) >= 12)
  ) {
    throw new Error("Use whole feet and inches from 0 to less than 12.");
  }
  if (!Number.isFinite(kg) || kg < 30 || kg > 300)
    throw new Error("Enter a weight between 30 and 300 kg (66.14–661.39 lb).");
  if (!Number.isFinite(cm) || cm < 91 || cm > 272)
    throw new Error(
      "Enter a height between 91 and 272 cm (about 3–8 ft 11 in).",
    );
  const value = kg / (cm / 100) ** 2;
  return {
    value: value.toFixed(1),
    category:
      value < 18.5
        ? "Underweight"
        : value < 25
          ? "Healthy range"
          : value < 30
            ? "Overweight"
            : "Obesity range",
  };
}

export function changeCount(count, amount, direction) {
  const step = Number(amount);
  if (!Number.isSafeInteger(step) || step <= 0)
    throw new Error("Enter a positive whole number for the step.");
  const next = count + step * direction;
  if (!Number.isSafeInteger(next))
    throw new Error("The count is outside the supported number range.");
  return next;
}

export function convertAmount(amount, rate) {
  if (
    String(amount).trim() === "" ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) < 0
  )
    throw new Error("Enter an amount of zero or more.");
  if (!Number.isFinite(rate) || rate <= 0)
    throw new Error("This currency is unavailable from the rate provider.");
  const result = Number(amount) * rate;
  if (!Number.isFinite(result))
    throw new Error("This amount is too large to convert.");
  return result;
}
