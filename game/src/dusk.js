// Dusk is the session's slow dimming: one step for every ring that has
// settled. It eases toward its target instead of jumping, so the light
// and the sound fall gradually, never all at once.
import { DUSK_BRIGHTNESS, DUSK_EASE, DUSK_VOLUME } from './config.js';

export function createDusk() {
  return { level: 0, shown: 0 };
}

export function duskTarget(dusk, lockedCount) {
  dusk.level = Math.max(0, Math.min(DUSK_BRIGHTNESS.length - 1, lockedCount));
}

export function updateDusk(dusk, dt) {
  const diff = dusk.level - dusk.shown;
  if (Math.abs(diff) < 0.001) {
    dusk.shown = dusk.level;
    return;
  }
  const step = DUSK_EASE * dt;
  dusk.shown += Math.sign(diff) * Math.min(Math.abs(diff), step);
}

export function duskBrightness(dusk) {
  const low = Math.floor(dusk.shown);
  const high = Math.min(DUSK_BRIGHTNESS.length - 1, low + 1);
  const mix = dusk.shown - low;
  return DUSK_BRIGHTNESS[low] * (1 - mix) + DUSK_BRIGHTNESS[high] * mix;
}

export function duskVolume(dusk) {
  const low = Math.floor(dusk.shown);
  const high = Math.min(DUSK_VOLUME.length - 1, low + 1);
  const mix = dusk.shown - low;
  return DUSK_VOLUME[low] * (1 - mix) + DUSK_VOLUME[high] * mix;
}
