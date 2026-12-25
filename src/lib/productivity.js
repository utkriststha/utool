export function formatDuration(ms, fractions = false) {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  const value = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((n) => String(n).padStart(2, '0')).join(':');
  return fractions ? `${value}.${String(Math.floor(Math.max(0, ms) % 1000 / 10)).padStart(2, '0')}` : value;
}
export function randomInteger(min, max, random = Math.random) {
  if (String(min).trim() === '' || String(max).trim() === '') throw new Error('Enter both bounds.');
  min = Number(min); max = Number(max);
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max || !Number.isSafeInteger(max - min + 1)) throw new Error('Use safe whole-number bounds with minimum ≤ maximum.');
  return min + Math.floor(random() * (max - min + 1));
}
export const breathingPatterns = {
  box: [['Inhale', 4], ['Hold', 4], ['Exhale', 4], ['Hold', 4]],
  '478': [['Inhale', 4], ['Hold', 7], ['Exhale', 8]],
};
export function breathingPhase(seconds, pattern) {
  const phases = breathingPatterns[pattern];
  const cycle = phases.reduce((sum, [, duration]) => sum + duration, 0);
  let position = Math.floor(seconds) % cycle;
  for (const [name, duration] of phases) {
    if (position < duration) return { name, remaining: duration - position, cycle: Math.floor(seconds / cycle) + 1 };
    position -= duration;
  }
}
export function typingStats(input, target, elapsedMs) {
  const correct = [...input].filter((char, index) => char === target[index]).length;
  return { wpm: elapsedMs > 0 ? Math.round(correct / 5 / (elapsedMs / 60000)) : 0, accuracy: input.length ? Math.round(correct / input.length * 100) : 100 };
}
