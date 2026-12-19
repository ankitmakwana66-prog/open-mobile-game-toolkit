# Open Mobile Game Toolkit

A small, dependency-free JavaScript starter kit for people learning to make mobile-friendly games on a limited budget.

This project brings common game mechanics, a working example, plain-English documentation and reproducible tests into one place. It is designed for learning and prototyping, not as a replacement for a full game engine.

## Try it locally

1. Install Node.js 20 or newer.
2. Download this repository as ZIP and unzip it, or clone it with Git.
3. Open the project folder in a terminal.
4. Run:

```sh
npm test
npm start
```

Open http://127.0.0.1:4173 in your browser. No npm install, paid service, API key, or external dependency is needed. Stop the server with Ctrl+C.

The included **Orbit Tap** demo illustrates a 20-second tap-target game with pause/resume, keyboard controls, a responsive grid and locally stored high scores.

## Reusable modules

Import from `src/index.js` in your own JavaScript module.

| Export | Purpose |
| --- | --- |
| `clamp` | Keep a value between two limits |
| `seededRandom` | Reproduce randomized layouts for testing |
| `shuffle` | Shuffle a deck, board or rewards without changing the original array |
| `overlaps` | Detect overlapping axis-aligned rectangles |
| `createCountdown` | Track time, pause and resume using a monotonic clock |
| `createHighScore` | Store scores locally with safe in-memory fallback |
| `createTapGame` | Handle a small target game's score and state |

```js
import { shuffle, seededRandom } from './src/index.js';
const deck = shuffle(['red', 'blue', 'green', 'yellow'], seededRandom(42));
console.log(deck);
```

Read [the API guide](docs/API.md), [beginner workflow](docs/BEGINNER.md), and [contribution guide](CONTRIBUTING.md).

## Status and intended impact

Version 0.1.0 is an initial, AI-assisted project created for independent beginners. Its intended gap is the step between learning basic JavaScript and building a small game without a heavy engine. It is early-stage; adoption, downloads, external contributors and downstream usage have not been established.

This is a browser-based toolkit, not a native Android or iOS SDK. Native builds, store publishing, monetization SDKs, real-device compatibility and screen-reader gameplay have not been validated. The demo sends no analytics or network requests outside its own local files and stores only its best score on the device.

## License

MIT. You may use or adapt the code, including in commercial projects, provided the required copyright and license notice is retained.
