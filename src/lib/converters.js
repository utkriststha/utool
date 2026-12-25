export function number(value, label = "Value", min = -Infinity, max = Infinity) {
  const result = Number(value);
  if (String(value).trim() === "" || !Number.isFinite(result) || result < min || result > max)
    throw new Error(`${label} must be a number between ${min === -Infinity ? '−∞' : min} and ${max === Infinity ? '∞' : max}.`);
  return result;
}
export const format = (value) => {
  if (!Number.isFinite(value)) throw new Error("The result is outside the supported number range.");
  return new Intl.NumberFormat("en", { maximumSignificantDigits: 12 }).format(value);
};
export const units = {
  length: { metre: 1, kilometre: 1000, centimetre: 0.01, millimetre: 0.001, inch: 0.0254, foot: 0.3048, yard: 0.9144, mile: 1609.344 },
  weight: { kilogram: 1, gram: 0.001, milligram: 0.000001, tonne: 1000, pound: 0.45359237, ounce: 0.028349523125 },
  temperature: { Celsius: 1, Fahrenheit: 1, Kelvin: 1 },
  volume: { litre: 1, millilitre: 0.001, 'cubic metre': 1000, 'US gallon': 3.785411784, 'US fluid ounce': 0.0295735295625, 'US cup': 0.2365882365, 'imperial gallon': 4.54609 },
  speed: { 'metres/second': 1, 'kilometres/hour': 1 / 3.6, 'miles/hour': 0.44704, knot: 0.5144444444444445, 'feet/second': 0.3048 },
  area: { 'square metre': 1, 'square kilometre': 1e6, 'square foot': 0.09290304, 'square mile': 2589988.110336, acre: 4046.8564224, hectare: 10000 },
  'data storage': { bit: 0.125, byte: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3, TiB: 1024 ** 4 },
};
export function convertUnit(category, input, from, to) {
  const value = number(input);
  if (!units[category]?.[from] || !units[category]?.[to]) throw new Error("Choose valid units.");
  let result;
  if (category === 'temperature') {
    const c = from === 'Fahrenheit' ? (value - 32) * 5 / 9 : from === 'Kelvin' ? value - 273.15 : value;
    if (c < -273.15) throw new Error("Temperature cannot be below absolute zero.");
    result = to === 'Fahrenheit' ? c * 9 / 5 + 32 : to === 'Kelvin' ? c + 273.15 : c;
  } else result = value * units[category][from] / units[category][to];
  if (!Number.isFinite(result)) throw new Error("The result is too large.");
  return result;
}
export function percentage({ mode, value, percent, next, people }) {
  const x = number(value, mode === 'change' ? 'Original value' : 'Amount');
  if (mode === 'change') {
    if (x === 0) throw new Error("Percentage change is undefined when the original value is zero.");
    return [['Percentage change', `${format((number(next, 'New value') - x) / Math.abs(x) * 100)}%`]];
  }
  const p = number(percent, 'Percentage', mode === 'of' ? -Infinity : 0, mode === 'discount' ? 100 : Infinity);
  const amount = x * p / 100;
  if (mode === 'of') return [['Result', format(amount)]];
  if (x < 0) throw new Error("Enter a non-negative amount.");
  if (mode === 'discount') return [['You save', format(amount)], ['Final price', format(x - amount)]];
  const count = number(people, 'People', 1, 10000);
  if (!Number.isInteger(count)) throw new Error('People must be a whole number.');
  return [['Tip', format(amount)], ['Total', format(x + amount)], ['Per person', format((x + amount) / count)]];
}
export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Enter a valid date.');
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error('Enter a valid date.');
  return date;
}
export function dateCalculation({ mode, start, end, days }) {
  const a = parseDate(start);
  if (mode === 'add') {
    const offset = number(days, 'Days', -3650000, 3650000);
    if (!Number.isInteger(offset)) throw new Error('Days must be a whole number.');
    a.setUTCDate(a.getUTCDate() + offset);
    if (a.getUTCFullYear() < 1 || a.getUTCFullYear() > 9999) throw new Error('Result must be in years 0001–9999.');
    return [['Resulting date', a.toISOString().slice(0, 10)]];
  }
  const b = parseDate(end);
  const difference = Math.round((b - a) / 86400000);
  if (mode === 'between') return [['Days between dates', format(difference)], ['Full weeks + days', `${Math.trunc(difference / 7)} weeks, ${difference % 7} days`]];
  if (difference < 0) throw new Error('The age reference date must be on or after the birth date.');
  let years = b.getUTCFullYear() - a.getUTCFullYear();
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) years--;
  return [['Age (completed years)', format(years)], ['Total days', format(difference)]];
}
export function loan({ principal, rate, years }) {
  const p = number(principal, 'Loan amount', 0);
  const r = number(rate, 'Annual interest rate', 0, 100) / 1200;
  const y = number(years, 'Years', 1 / 12, 100);
  const n = Math.round(y * 12);
  const payment = r === 0 ? p / n : p * r / -Math.expm1(-n * Math.log1p(r));
  return [['Monthly payment', format(payment)], ['Total repaid', format(payment * n)], ['Total interest', format(payment * n - p)], ['Monthly payments', String(n)]];
}
export function investment({ principal, contribution, rate, years, frequency }) {
  const p = number(principal, 'Initial investment', 0);
  const c = number(contribution, 'Contribution per compounding period', 0);
  const r = number(rate, 'Annual return', -99, 100) / 100;
  const y = number(years, 'Years', 0, 100);
  const f = number(frequency, 'Compounds per year', 1, 365);
  if (![1, 4, 12, 365].includes(f)) throw new Error('Choose a supported compounding frequency.');
  const periods = y * f;
  if (Math.abs(periods - Math.round(periods)) > 1e-8) throw new Error('Years must correspond to a whole number of compounding periods.');
  const growth = Math.expm1(Math.round(periods) * Math.log1p(r / f));
  const future = p * (1 + growth) + c * (r === 0 ? periods : growth / (r / f));
  const deposited = p + c * Math.round(periods);
  return [['Future value', format(future)], ['Total contributions', format(deposited)], ['Investment gain', format(future - deposited)], ['ROI on contributions', deposited ? `${format((future - deposited) / deposited * 100)}%` : 'Undefined (no contributions)']];
}
export function nutrition({ weight, height, age, sex, activity, goal }) {
  const w = number(weight, 'Weight (kg)', 30, 300);
  const h = number(height, 'Height (cm)', 91, 272);
  const a = number(age, 'Age', 18, 100);
  const multiplier = number(activity, 'Activity', 1.2, 1.9);
  const adjustment = number(goal, 'Goal adjustment', -500, 500);
  if (!['male', 'female'].includes(sex)) throw new Error('Select a formula.');
  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'male' ? 5 : -161);
  const maintenance = bmr * multiplier;
  const calories = maintenance + adjustment;
  return [['Resting energy (BMR)', `${format(Math.round(bmr))} kcal/day`], ['Maintenance estimate', `${format(Math.round(maintenance))} kcal/day`], ['Daily calorie target', `${format(Math.round(calories))} kcal`], ['Protein (30%)', `${format(Math.round(calories * 0.3 / 4))} g`], ['Carbohydrates (40%)', `${format(Math.round(calories * 0.4 / 4))} g`], ['Fat (30%)', `${format(Math.round(calories * 0.3 / 9))} g`]];
}
export function aspect({ width, height, target, axis }) {
  const w = number(width, 'Width', 1, 1e9), h = number(height, 'Height', 1, 1e9), t = number(target, 'Target dimension', 1, 1e9);
  if (![w, h, t].every(Number.isInteger)) throw new Error('Pixel dimensions must be whole numbers.');
  let a = w, b = h;
  while (b) [a, b] = [b, a % b];
  return [['Aspect ratio', `${w / a}:${h / a}`], ['Resized resolution', axis === 'width' ? `${t} × ${Math.max(1, Math.round(t * h / w))} px` : `${Math.max(1, Math.round(t * w / h))} × ${t} px`], ['Original megapixels', format(w * h / 1e6)]];
}
const romanDigits = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function toRoman(input) {
  let n = number(input, 'Number', 1, 3999);
  if (!Number.isInteger(n)) throw new Error('Enter a whole number from 1 to 3999.');
  let result = '';
  for (const [value, symbol] of romanDigits) while (n >= value) { result += symbol; n -= value; }
  return result;
}
export function fromRoman(input) {
  const roman = String(input).trim().toUpperCase();
  if (!roman || !/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(roman)) throw new Error('Enter a standard Roman numeral from I to MMMCMXCIX.');
  let remaining = roman, result = 0;
  for (const [value, symbol] of romanDigits) while (remaining.startsWith(symbol)) { result += value; remaining = remaining.slice(symbol.length); }
  return result;
}
export function baseConversion({ value, base }) {
  const radix = Number(base), input = value.trim();
  const patterns = { 2: /^[+-]?[01]+$/, 8: /^[+-]?[0-7]+$/, 10: /^[+-]?\d+$/, 16: /^[+-]?[\da-f]+$/i };
  if (!patterns[radix]?.test(input)) throw new Error('Enter valid integer digits for the selected base, without a prefix.');
  if (input.length > 1024) throw new Error('Use at most 1024 characters.');
  const unsigned = input.replace(/^[+-]/, '');
  const prefixes = { 2: '0b', 8: '0o', 10: '', 16: '0x' };
  const n = BigInt(prefixes[radix] + unsigned) * (input.startsWith('-') ? -1n : 1n);
  return [[2, 'Binary'], [8, 'Octal'], [10, 'Decimal'], [16, 'Hexadecimal']].map(([b, label]) => [label, n.toString(b).toUpperCase()]);
}

function wallTime(date, zone) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}
export function zonedInstant(local, zone, occurrence = 'earlier') {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) throw new Error('Enter a valid date and time.');
  parseDate(local.slice(0, 10));
  const naive = Date.parse(`${local}:00Z`);
  if (!Number.isFinite(naive) || new Date(naive).toISOString().slice(0, 16) !== local) throw new Error('Enter a valid time.');
  const offsets = new Set();
  for (let hour = -36; hour <= 36; hour += 6) {
    const probe = new Date(naive + hour * 3600000);
    offsets.add(Date.parse(`${wallTime(probe, zone)}Z`) - probe.getTime());
  }
  const matches = [...offsets].map((offset) => new Date(naive - offset)).filter((date) => wallTime(date, zone) === `${local}:00`).sort((a, b) => a - b);
  if (!matches.length) throw new Error('This local time does not exist due to a daylight-saving clock change. Choose another time.');
  return { date: occurrence === 'later' ? matches.at(-1) : matches[0], ambiguous: matches.length > 1 };
}
export function displayTime(date, zone) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: zone, weekday: 'short', year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short' }).format(date);
}
