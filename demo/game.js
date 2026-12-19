import { createCountdown, createHighScore, createTapGame } from '../src/index.js';
const $ = id => document.getElementById(id);
const game = createTapGame();
const clock = createCountdown(20_000);
let storage;
try { storage = window.localStorage; } catch { /* storage unavailable */ }
const best = createHighScore(storage, 'omgt.orbit-tap.best');
const board = $('grid'), status = $('status'), start = $('start'), pause = $('pause');
let phase = 'ready';
const cells = Array.from({ length: 9 }, (_, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'cell';
  button.textContent = index + 1;
  button.addEventListener('click', () => hit(index));
  board.append(button);
  return button;
});
function render() {
  const state = game.state();
  $('score').textContent = state.score;
  $('time').textContent = Math.ceil(clock.remaining() / 1000) + 's';
  $('best').textContent = best.get();
  for (const [index, button] of cells.entries()) {
    const active = phase === 'playing' && index === state.target;
    button.classList.toggle('active', active);
    button.setAttribute('aria-label', 'Cell ' + (index + 1) + (active ? ', target' : ''));
    button.disabled = phase !== 'playing';
  }
  start.textContent = phase === 'ready' ? 'Start game' : 'Restart';
  pause.textContent = phase === 'paused' ? 'Resume' : 'Pause';
  pause.disabled = phase !== 'playing' && phase !== 'paused';
}
function finish() {
  if (phase !== 'playing') return;
  const { score } = game.end();
  clock.pause();
  phase = 'finished';
  best.record(score);
  status.textContent = 'Time’s up! You caught ' + score + ' targets.';
}
function hit(index) {
  if (phase !== 'playing') return;
  if (clock.remaining() <= 0) finish();
  else {
    const previous = game.state().score;
    const { score } = game.tap(index);
    if (score > previous) best.record(score);
  }
  render();
}
start.addEventListener('click', () => {
  clock.reset(); game.start(); clock.start(); phase = 'playing';
  status.textContent = 'Catch the bright target!';
  render();
});
function suspend() {
  if (phase !== 'playing') return;
  if (clock.remaining() <= 0) finish();
  else { clock.pause(); phase = 'paused'; status.textContent = 'Paused. Resume when ready.'; }
  render();
}
pause.addEventListener('click', () => {
  if (phase === 'playing') suspend();
  else if (phase === 'paused') { clock.start(); phase = 'playing'; status.textContent = 'Catch the bright target!'; render(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
document.addEventListener('keydown', event => {
  if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && /^[1-9]$/.test(event.key)) hit(Number(event.key)-1);
});
function frame() {
  if (phase === 'playing') {
    if (clock.remaining() <= 0) finish();
    render();
  }
  requestAnimationFrame(frame);
}
render();
requestAnimationFrame(frame);
