import test from 'node:test';
import assert from 'node:assert/strict';
import { units, convertUnit, percentage, dateCalculation, loan, investment, nutrition, aspect, toRoman, fromRoman, baseConversion, zonedInstant } from '../src/lib/converters.js';
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≠ ${expected}`);
const numeric = (rows, index = 0) => Number(rows[index][1].replaceAll(',', ''));

test('all seven measurement categories support round trips', () => {
  assert.equal(Object.keys(units).length, 7);
  for (const [category, options] of Object.entries(units)) {
    const first = Object.keys(options)[0];
    for (const unit of Object.keys(options)) close(convertUnit(category, convertUnit(category, 42, first, unit), unit, first), 42);
  }
});
test('known conversions distinguish decimal/binary storage and US/imperial volume', () => {
  close(convertUnit('length', 1, 'mile', 'metre'), 1609.344);
  close(convertUnit('weight', 1, 'pound', 'kilogram'), 0.45359237);
  close(convertUnit('temperature', 32, 'Fahrenheit', 'Celsius'), 0);
  close(convertUnit('temperature', 0, 'Kelvin', 'Celsius'), -273.15);
  close(convertUnit('speed', 36, 'kilometres/hour', 'metres/second'), 10);
  close(convertUnit('area', 1, 'hectare', 'square metre'), 10000);
  close(convertUnit('volume', 1, 'US gallon', 'litre'), 3.785411784);
  close(convertUnit('volume', 1, 'imperial gallon', 'litre'), 4.54609);
  assert.equal(convertUnit('data storage', 1, 'KiB', 'byte'), 1024);
  assert.equal(convertUnit('data storage', 1, 'KB', 'bit'), 8000);
  for (const value of ['', 'abc', Infinity]) assert.throws(() => convertUnit('length', value, 'metre', 'foot'));
  assert.throws(() => convertUnit('temperature', -1, 'Kelvin', 'Celsius'));
});
test('percentages cover percent-of, negative change, tips, splits and discounts', () => {
  assert.equal(numeric(percentage({ mode: 'of', value: 200, percent: 15 })), 30);
  assert.equal(percentage({ mode: 'change', value: 100, next: 80 })[0][1], '-20%');
  assert.equal(percentage({ mode: 'change', value: -100, next: -80 })[0][1], '20%');
  assert.deepEqual(percentage({ mode: 'tip', value: 100, percent: 20, people: 3 }), [['Tip', '20'], ['Total', '120'], ['Per person', '40']]);
  assert.equal(numeric(percentage({ mode: 'discount', value: 80, percent: 25 }), 1), 60);
  assert.throws(() => percentage({ mode: 'change', value: 0, next: 1 }));
  assert.throws(() => percentage({ mode: 'tip', value: 100, percent: 20, people: 0 }));
  assert.throws(() => percentage({ mode: 'tip', value: 100, percent: 20, people: 1.5 }));
  assert.throws(() => percentage({ mode: 'discount', value: 100, percent: 101 }));
});
test('calendar differences and offsets handle leap days and reverse ranges', () => {
  assert.equal(numeric(dateCalculation({ mode: 'between', start: '2024-02-28', end: '2024-03-01' })), 2);
  assert.equal(numeric(dateCalculation({ mode: 'between', start: '2024-03-01', end: '2024-02-28' })), -2);
  assert.equal(dateCalculation({ mode: 'add', start: '2024-03-01', days: -1 })[0][1], '2024-02-29');
  assert.equal(numeric(dateCalculation({ mode: 'age', start: '2000-02-29', end: '2025-02-28' })), 24);
  assert.equal(numeric(dateCalculation({ mode: 'age', start: '2000-02-29', end: '2025-03-01' })), 25);
  assert.throws(() => dateCalculation({ mode: 'between', start: '2023-02-29', end: '2024-01-01' }));
  assert.throws(() => dateCalculation({ mode: 'age', start: '2025-01-01', end: '2024-01-01' }));
  assert.throws(() => dateCalculation({ mode: 'add', start: '2024-01-01', days: 0.5 }));
});
test('mortgage calculations handle zero interest and standard amortisation', () => {
  assert.equal(numeric(loan({ principal: 12000, rate: 0, years: 1 })), 1000);
  assert.equal(numeric(loan({ principal: 12000, rate: 0, years: 1 }), 2), 0);
  assert.ok(Math.abs(numeric(loan({ principal: 300000, rate: 6, years: 30 })) - 1798.651575) < 0.000001);
  assert.throws(() => loan({ principal: 100, rate: 1, years: 0 }));
  assert.throws(() => loan({ principal: -100, rate: 1, years: 1 }));
});
test('compound growth handles contributions, zero/negative returns, and undefined ROI', () => {
  assert.equal(numeric(investment({ principal: 1000, contribution: 0, rate: 10, years: 2, frequency: 1 })), 1210);
  assert.equal(numeric(investment({ principal: 1000, contribution: 100, rate: 0, years: 1, frequency: 12 })), 2200);
  assert.equal(numeric(investment({ principal: 1000, contribution: 100, rate: 10, years: 2, frequency: 1 })), 1420);
  assert.equal(numeric(investment({ principal: 1000, contribution: 0, rate: -10, years: 1, frequency: 1 })), 900);
  assert.match(investment({ principal: 0, contribution: 0, rate: 0, years: 1, frequency: 1 })[3][1], /Undefined/);
  assert.throws(() => investment({ principal: 1, contribution: 1, rate: 7, years: 0.1, frequency: 1 }));
});
test('adult calorie and macro estimates follow the documented formulas', () => {
  const result = nutrition({ weight: 70, height: 175, age: 30, sex: 'male', activity: 1.2, goal: 0 });
  assert.equal(result[0][1], '1,649 kcal/day');
  assert.equal(result[2][1], '1,979 kcal');
  assert.equal(result[3][1], '148 g');
  assert.equal(result[4][1], '198 g');
  assert.equal(result[5][1], '66 g');
  assert.throws(() => nutrition({ weight: 70, height: 175, age: 12, sex: 'male', activity: 1.2, goal: 0 }));
});
test('resolution calculator simplifies ratios and resizes both dimensions', () => {
  assert.deepEqual(aspect({ width: 1920, height: 1080, target: 1280, axis: 'width' }).slice(0, 2), [['Aspect ratio', '16:9'], ['Resized resolution', '1280 × 720 px']]);
  assert.equal(aspect({ width: 1920, height: 1080, target: 720, axis: 'height' })[1][1], '1280 × 720 px');
  assert.throws(() => aspect({ width: 0, height: 1080, target: 720 }));
});
test('Roman numeral round trips cover the full supported range', () => {
  for (let n = 1; n <= 3999; n++) assert.equal(fromRoman(toRoman(n)), n);
  assert.equal(fromRoman(' mmxxvi '), 2026);
  for (const value of ['', 'IIII', 'IC', 'MMMM', 'VX']) assert.throws(() => fromRoman(value));
  for (const value of [0, -1, 4000, 2.5, '']) assert.throws(() => toRoman(value));
});
test('base conversion supports signed values and integers beyond Number precision', () => {
  assert.deepEqual(baseConversion({ value: '255', base: 10 }), [['Binary', '11111111'], ['Octal', '377'], ['Decimal', '255'], ['Hexadecimal', 'FF']]);
  assert.equal(baseConversion({ value: '-ff', base: 16 })[2][1], '-255');
  assert.equal(baseConversion({ value: '20000000000001', base: 16 })[2][1], '9007199254740993');
  assert.equal(baseConversion({ value: '000', base: 10 })[2][1], '0');
  for (const [value, base] of [['2', 2], ['8', 8], ['1.5', 10], ['0xff', 16], ['', 10]]) assert.throws(() => baseConversion({ value, base }));
});
test('time zones handle date rollover and fractional hour offsets', () => {
  assert.equal(zonedInstant('2026-12-25T00:00', 'Australia/Sydney').date.toISOString(), '2026-12-24T13:00:00.000Z');
  assert.equal(zonedInstant('2026-12-25T12:00', 'Asia/Kathmandu').date.toISOString(), '2026-12-25T06:15:00.000Z');
  assert.equal(zonedInstant('2026-12-25T00:00', 'UTC').date.toISOString(), '2026-12-25T00:00:00.000Z');
});
test('time zones reject skipped times and distinguish repeated times', () => {
  assert.throws(() => zonedInstant('2026-03-08T02:30', 'America/New_York'), /does not exist/);
  const early = zonedInstant('2026-11-01T01:30', 'America/New_York');
  const late = zonedInstant('2026-11-01T01:30', 'America/New_York', 'later');
  assert.equal(early.ambiguous, true);
  assert.equal(late.date - early.date, 3600000);
  assert.throws(() => zonedInstant('2026-02-30T12:00', 'UTC'));
  assert.throws(() => zonedInstant('2026-01-01T24:00', 'UTC'));
});
