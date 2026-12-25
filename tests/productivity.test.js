import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDuration, randomInteger, breathingPhase, typingStats } from '../src/lib/productivity.js';

test('timer display handles hours, fractions and completion', () => {
  assert.equal(formatDuration(3661234), '01:01:01');
  assert.equal(formatDuration(3661234, true), '01:01:01.23');
  assert.equal(formatDuration(-1), '00:00:00');
});
test('random numbers include each bound and reject invalid ranges', () => {
  assert.equal(randomInteger(-3, 3, () => 0), -3);
  assert.equal(randomInteger(-3, 3, () => 0.99999), 3);
  assert.equal(randomInteger(5, 5), 5);
  for (const [min, max] of [['', 2], [3, 2], [1.5, 3], [0, Infinity], [-Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]]) assert.throws(() => randomInteger(min, max));
});
test('breathing phases transition and wrap correctly', () => {
  assert.deepEqual(breathingPhase(0, 'box'), { name: 'Inhale', remaining: 4, cycle: 1 });
  assert.deepEqual(breathingPhase(4, 'box'), { name: 'Hold', remaining: 4, cycle: 1 });
  assert.deepEqual(breathingPhase(16, 'box'), { name: 'Inhale', remaining: 4, cycle: 2 });
  assert.deepEqual(breathingPhase(11, '478'), { name: 'Exhale', remaining: 8, cycle: 1 });
  assert.deepEqual(breathingPhase(19, '478'), { name: 'Inhale', remaining: 4, cycle: 2 });
});
test('typing score uses correct characters and elapsed time', () => {
  assert.deepEqual(typingStats('', 'hello', 0), { wpm: 0, accuracy: 100 });
  assert.deepEqual(typingStats('hello', 'hello', 60000), { wpm: 1, accuracy: 100 });
  assert.deepEqual(typingStats('hxllo', 'hello', 30000), { wpm: 2, accuracy: 80 });
});
