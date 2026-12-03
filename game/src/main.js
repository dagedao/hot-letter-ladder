// Boot: input is keyboard and mouse, the loop is just re-rendering after every
// move. ?seed=N fixes the deals. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createGame, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const app = document.getElementById('app');
const status = document.getElementById('status');
const api = createGame(createRandom(seed));
const renderer = createRenderer(app, status);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

api.game.best = readBest();

function draw() {
  renderer.draw(api.game, api);
}

function submitAndSave() {
  api.submit();
  if (api.game.screen === SCREEN_OVER) {
    api.game.best = Math.max(api.game.best, api.game.score);
    saveBest(api.game.best);
  }
  draw();
}

app.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.id === 'start-button' || target.id === 'again-button') {
    api.start();
    draw();
    return;
  }
  if (target.id === 'play-button') {
    submitAndSave();
    return;
  }
  if (target.id === 'clear-button') {
    api.clearCurrent();
    draw();
    return;
  }
  if (target.classList.contains('tile')) {
    api.typeLetter(target.textContent);
    draw();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const { game } = api;
  if (event.key === 'Enter') {
    if (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER) {
      api.start();
      draw();
    } else if (game.screen === SCREEN_PLAY) {
      submitAndSave();
    }
    return;
  }
  if (game.screen !== SCREEN_PLAY) return;
  if (event.key === 'Backspace') {
    api.backspace();
    draw();
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    api.typeLetter(event.key);
    draw();
  }
});

if (shot) {
  stageShot(shot, api);
  let painted = 0;
  const paint = () => {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  draw();
}
