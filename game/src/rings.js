// The three night rings: their turns, their gaps, and the slow settle
// when a gap finds the moonbeam channel at the top of the dial.
import { ALIGN_TOLERANCE, RINGS, SETTLE_TIME, TOP } from './config.js';

export function createRings() {
  return RINGS.map((spec) => ({
    radius: spec.radius,
    thickness: spec.thickness,
    gap: spec.gap,
    angle: spec.start,
    locked: false,
    settling: 0,
    settledAt: 0,
  }));
}

/** The smallest signed angle from `from` to `to`, in (-PI, PI]. */
export function angleGap(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

/** Where a ring's gap points right now, as an angle. */
export function gapAngle(ring) {
  return ring.angle;
}

/** How far a ring's gap sits from the top channel, in radians. */
export function gapError(ring) {
  return Math.abs(angleGap(ring.angle, TOP));
}

export function turnRing(ring, delta) {
  if (ring.locked) return;
  ring.angle += delta;
}

/**
 * Ease a ring that just found the channel into its exact place. Returns
 * true on the frame the ring locks.
 */
export function updateRing(ring, dt) {
  if (ring.locked) return false;
  if (ring.settling > 0) {
    ring.settling = Math.max(0, ring.settling - dt);
    const done = 1 - ring.settling / SETTLE_TIME;
    ring.angle += angleGap(ring.angle, TOP) * done * 0.25;
    if (ring.settling === 0) {
      ring.angle = TOP;
      ring.locked = true;
      return true;
    }
    return false;
  }
  if (gapError(ring) < ALIGN_TOLERANCE) ring.settling = SETTLE_TIME;
  return false;
}

export function lockedCount(rings) {
  return rings.filter((ring) => ring.locked).length;
}

export function allLocked(rings) {
  return rings.every((ring) => ring.locked);
}
