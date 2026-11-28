// Pointer and keyboard input for the dial: drag a ring to turn it, or
// pick one with 1, 2, 3 and turn it with the arrow keys. Nothing here
// moves fast: every turn is capped, so the puzzle stays slow.
import { DRAG_SPEED, TURN_SPEED } from './config.js';

export function createInput(canvas) {
  const input = {
    pointer: { x: 0, y: 0, down: false },
    dragRing: -1,
    lastPointerAngle: 0,
    dragDelta: 0,
    held: new Set(),
    clicks: [],
    keys: [],
  };
  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = point(event);
    input.pointer.x = p.x;
    input.pointer.y = p.y;
    input.pointer.down = true;
    input.clicks.push({ x: p.x, y: p.y, down: true });
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = point(event);
    input.pointer.x = p.x;
    input.pointer.y = p.y;
  });
  canvas.addEventListener('pointerup', (event) => {
    const p = point(event);
    input.pointer.x = p.x;
    input.pointer.y = p.y;
    input.pointer.down = false;
    input.clicks.push({ x: p.x, y: p.y, down: false });
  });
  canvas.addEventListener('pointercancel', () => {
    input.pointer.down = false;
  });
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    if (!event.repeat) input.keys.push(event.key);
    input.held.add(event.key);
  });
  window.addEventListener('keyup', (event) => {
    input.held.delete(event.key);
  });
  return input;
}

/** The angle of a canvas point around the dial's centre. */
export function pointerAngle(cx, cy, x, y) {
  return Math.atan2(y - cy, x - cx);
}

/** Begin a drag on a ring: remember the pointer's angle around the dial. */
export function startDrag(input, ringIndex, angle) {
  input.dragRing = ringIndex;
  input.lastPointerAngle = angle;
}

/** Fold the pointer's movement since the last call into a turn, capped slow. */
export function dragTurn(input, cx, cy, dt) {
  if (input.dragRing < 0 || !input.pointer.down) return 0;
  const angle = pointerAngle(cx, cy, input.pointer.x, input.pointer.y);
  let delta = angle - input.lastPointerAngle;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  input.lastPointerAngle = angle;
  const cap = DRAG_SPEED * dt;
  return Math.max(-cap, Math.min(cap, delta));
}

export function endDrag(input) {
  input.dragRing = -1;
  input.dragDelta = 0;
}

/** The turn the held arrow keys ask for this frame, capped slow. */
export function keyTurn(input, dt) {
  let dir = 0;
  if (input.held.has('ArrowLeft')) dir -= 1;
  if (input.held.has('ArrowRight')) dir += 1;
  return dir * TURN_SPEED * dt;
}
