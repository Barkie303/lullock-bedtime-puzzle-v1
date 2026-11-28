// The breathing cue that closes a session: three slow breaths, four
// seconds in and six out, a circle that grows as you breathe in and
// shrinks as you breathe out. No counting, no score — just the breath.
import { BREATH_COUNT, BREATH_IN, BREATH_OUT, BREATH_TOTAL } from './config.js';

export function createBreath() {
  return { elapsed: 0, done: false };
}

export function updateBreath(breath, dt) {
  if (breath.done) return;
  breath.elapsed += dt;
  if (breath.elapsed >= BREATH_TOTAL) {
    breath.elapsed = BREATH_TOTAL;
    breath.done = true;
  }
}

/** Where one breath is: which breath, in or out, and how far through. */
export function breathState(breath) {
  const cycle = BREATH_IN + BREATH_OUT;
  const index = Math.min(BREATH_COUNT - 1, Math.floor(breath.elapsed / cycle));
  const inCycle = breath.elapsed - index * cycle;
  if (inCycle < BREATH_IN) {
    return { index, phase: 'in', progress: inCycle / BREATH_IN };
  }
  return { index, phase: 'out', progress: (inCycle - BREATH_IN) / BREATH_OUT };
}

/** The breath circle's size, 0 to 1, eased so it never jumps. */
export function breathSize(state) {
  const eased =
    state.phase === 'in'
      ? 1 - Math.pow(1 - state.progress, 2)
      : Math.pow(1 - state.progress, 2);
  return state.phase === 'in' ? 0.34 + 0.66 * eased : 1 - 0.66 * (1 - eased);
}

export function breathWords(state) {
  return state.phase === 'in' ? 'breathe in' : 'breathe out';
}
