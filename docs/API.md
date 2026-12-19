# API guide

All exports are ECMAScript modules in `src/index.js`. Time values are milliseconds.

- **clamp(value, min, max)** returns a finite number limited to the inclusive interval. Invalid numbers or reversed bounds throw.
- **seededRandom(seed)** returns a deterministic function producing values from 0 (inclusive) to 1 (exclusive). Integer seed values wrap to 32 bits. Suitable for games and tests, not security.
- **shuffle(items, random?)** returns a shallow, shuffled copy of an iterable. The optional random function returns a number in [0,1).
- **overlaps(a, b)** returns true if two non-empty axis-aligned rectangles intersect with positive area. Each object contains finite x, y, width and height; sizes cannot be negative. Edge contact returns false.
- **createCountdown(durationMs, now?)** returns start(), pause(), reset(), remaining() and running(). Time defaults to performance.now(); a fake monotonic clock can be injected for tests. reset() stops the clock. A caller is responsible for reacting when remaining() reaches zero.
- **createHighScore(storage?, key?)** returns get() and record(score). Accepts non-negative safe integer scores; no storage or storage errors fall back to memory. Scores persist when a usable Storage object is passed. Pass a distinct key for each game. Do not store secrets.
- **createTapGame({cells?, random?})** returns state(), start(), tap(index), end(). Default cells: 9. Targets use zero-based indices and change after a successful tap. A wrong tap does not reduce the score. Timer handling is independent.

## Example: timer

```js
import { createCountdown } from './src/index.js';
const timer = createCountdown(30_000);
timer.start();
console.log(timer.remaining());
timer.pause();
```

To test deterministic logic, inject a custom clock or random generator rather than copying game UI code.
