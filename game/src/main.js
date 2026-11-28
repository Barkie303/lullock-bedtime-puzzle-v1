// Lullock's loop: one slow session from title to breath, with the dial
// turning only as fast as the player turns it. The canvas fills the
// window; every word the player reads is drawn on it, so a screenshot
// of the canvas is a screenshot of the game.
import { initAudio, createAudio, playChime, resumeAudio, setAudioVolume, toggleAudio } from './audio.js';
import { BREATH_TOTAL, DEFAULT_SEED } from './config.js';
import { createBreath, updateBreath } from './breath.js';
import { createDusk, duskTarget, duskVolume, updateDusk } from './dusk.js';
import {
  createInput,
  dragTurn,
  endDrag,
  keyTurn,
  pointerAngle,
  startDrag,
} from './input.js';
import {
  dialCenter,
  dialScale,
  hitButton,
  makeStars,
  render,
  ringAtPoint,
} from './render.js';
import { allLocked, createRings, lockedCount, turnRing, updateRing } from './rings.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || DEFAULT_SEED) || DEFAULT_SEED;

const game = {
  phase: 'title',
  rings: createRings(),
  dusk: createDusk(),
  audio: createAudio(),
  breath: createBreath(),
  seed,
  stars: [],
  selected: 0,
  time: 0,
};

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  game.stars = makeStars(game.seed, window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);
resize();

const input = createInput(canvas);

function beginSession() {
  initAudio(game.audio);
  resumeAudio(game.audio);
  game.phase = 'play';
}

function restartSession() {
  game.rings = createRings();
  game.breath = createBreath();
  game.dusk = createDusk();
  game.selected = 0;
  game.phase = 'play';
}

function handleClicks() {
  for (const click of input.clicks.splice(0)) {
    if (!click.down) {
      endDrag(input);
      continue;
    }
    initAudio(game.audio);
    resumeAudio(game.audio);
    const button = hitButton(game, window.innerWidth, window.innerHeight, click.x, click.y);
    if (button === 'sound') {
      toggleAudio(game.audio);
      continue;
    }
    if (button === 'begin') {
      beginSession();
      continue;
    }
    if (button === 'again') {
      restartSession();
      continue;
    }
    if (game.phase !== 'play') continue;
    const { x: cx, y: cy } = dialCenter(window.innerWidth, window.innerHeight);
    const scale = dialScale(window.innerWidth, window.innerHeight);
    const picked = ringAtPoint(game.rings, cx, cy, scale, click.x, click.y);
    if (picked >= 0) {
      game.selected = picked;
      startDrag(input, picked, pointerAngle(cx, cy, click.x, click.y));
    }
  }
}

function handleKeys() {
  for (const key of input.keys.splice(0)) {
    if (key === 'Enter' || key === ' ') {
      initAudio(game.audio);
      resumeAudio(game.audio);
      if (game.phase === 'title') beginSession();
      else if (game.phase === 'done') restartSession();
    }
    if (key === 'm' || key === 'M') toggleAudio(game.audio);
    if (key === '1' || key === '2' || key === '3') game.selected = Number(key) - 1;
  }
}

function update(dt) {
  handleClicks();
  handleKeys();
  if (game.phase !== 'play') return;
  const { x: cx, y: cy } = dialCenter(window.innerWidth, window.innerHeight);
  const dragged = dragTurn(input, cx, cy, dt);
  if (dragged !== 0 && input.dragRing >= 0) {
    turnRing(game.rings[input.dragRing], dragged);
  }
  const keyed = keyTurn(input, dt);
  if (keyed !== 0) turnRing(game.rings[game.selected], keyed);
  let newlyLocked = 0;
  for (const ring of game.rings) {
    if (updateRing(ring, dt)) newlyLocked += 1;
  }
  if (newlyLocked > 0) {
    const locks = lockedCount(game.rings);
    duskTarget(game.dusk, locks);
    playChime(game.audio, locks - 1);
  }
  updateDusk(game.dusk, dt);
  setAudioVolume(game.audio, duskVolume(game.dusk));
  if (allLocked(game.rings)) {
    game.phase = 'breath';
    game.breath.elapsed = 0;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  game.time += dt;
  if (game.phase === 'breath') {
    updateBreath(game.breath, dt);
    updateDusk(game.dusk, dt);
    setAudioVolume(game.audio, duskVolume(game.dusk));
    if (game.breath.elapsed >= BREATH_TOTAL) game.phase = 'done';
  } else {
    update(dt);
  }
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  render(ctx, game, window.innerWidth, window.innerHeight, game.time);
  requestAnimationFrame(frame);
}

const shot = params.get('shot');
if (shot) stageShot(shot, game);
// A read handle for the browser console and for playtesting; it only
// exposes the same state the canvas already shows.
window.__lullock = game;
requestAnimationFrame(frame);
