// Utilities are independent of any game engine or browser APIs.
export function clamp(value, min, max) {
  if (![value, min, max].every(Number.isFinite) || min > max)
    throw new RangeError('Expected finite numbers and min <= max');
  return Math.min(max, Math.max(min, value));
}

// Deterministic PRNG for repeatable testing and daily puzzle layouts.
// Not cryptographically secure.
export function seededRandom(seed) {
  if (!Number.isInteger(seed)) throw new TypeError('Expected integer seed');
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Fisher–Yates shuffle; returns a copy rather than mutating the input.
export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1)
      throw new RangeError('Random function must return a number in [0, 1)');
    const j = Math.floor(value * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Axis-aligned rectangles; touching edges alone are not collisions.
export function overlaps(a, b) {
  for (const r of [a, b]) {
    if (!r || ![r.x, r.y, r.width, r.height].every(Number.isFinite) ||
        r.width < 0 || r.height < 0) throw new RangeError('Invalid rectangle');
  }
  return a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0 &&
    a.x < b.x + b.width && a.x + a.width > b.x &&
    a.y < b.y + b.height && a.y + a.height > b.y;
}

// Frame-rate-independent countdown using an injected monotonic clock.
export function createCountdown(durationMs, now = () => performance.now()) {
  if (!Number.isFinite(durationMs) || durationMs <= 0)
    throw new RangeError('Duration must be positive milliseconds');
  let remaining = durationMs, started = null;
  const left = () => started === null ? remaining :
    Math.max(0, remaining - Math.max(0, now() - started));
  return {
    remaining: left,
    running: () => started !== null && left() > 0,
    start() { if (started === null && remaining > 0) started = now(); },
    pause() { remaining = left(); started = null; },
    reset() { remaining = durationMs; started = null; }
  };
}

// Pass localStorage (or a test double). Storage failure never stops a game.
export function createHighScore(storage, key = 'omgt.best') {
  let best = 0;
  try {
    const raw = storage?.getItem(key);
    if (raw !== null && raw !== undefined) {
      const saved = JSON.parse(raw);
      if (Number.isSafeInteger(saved) && saved >= 0) best = saved;
    }
  } catch { /* restricted or corrupted storage */ }
  return {
    get: () => best,
    record(score) {
      if (!Number.isSafeInteger(score) || score < 0)
        throw new RangeError('Expected a non-negative integer score');
      if (score > best) {
        best = score;
        try { storage?.setItem(key, JSON.stringify(best)); } catch { /* memory fallback */ }
      }
      return best;
    }
  };
}

// A tiny reusable state model for a tap-target game.
export function createTapGame({ cells = 9, random = Math.random } = {}) {
  if (!Number.isInteger(cells) || cells < 2) throw new RangeError('Need at least two cells');
  let score = 0, target = -1, active = false;
  function move() {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1)
      throw new RangeError('Random function must return a number in [0, 1)');
    const next = Math.floor(value * (target === -1 ? cells : cells - 1));
    target = target !== -1 && next >= target ? next + 1 : next;
  }
  const state = () => ({ score, target, active });
  return {
    state,
    start() { score = 0; target = -1; move(); active = true; return state(); },
    tap(index) {
      if (active && Number.isInteger(index) && index === target) { score++; move(); }
      return state();
    },
    end() { active = false; target = -1; return state(); }
  };
}
