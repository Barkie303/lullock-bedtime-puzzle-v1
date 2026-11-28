// Lullock's tunables: geometry, pace and palette in one place, so the
// feel of the game can be tuned without touching the rules.
export const TOP = -Math.PI / 2;

export const RINGS = [
  { radius: 300, thickness: 26, gap: 0.60, home: 0.0, start: 1.9 },
  { radius: 224, thickness: 26, gap: 0.52, home: 0.0, start: -1.25 },
  { radius: 148, thickness: 26, gap: 0.46, home: 0.0, start: 2.65 },
];

// How close a gap must be to the top channel before the ring settles.
export const ALIGN_TOLERANCE = 0.12;
// The fastest a ring may turn, radians per second: slow on purpose.
export const TURN_SPEED = 1.1;
export const DRAG_SPEED = 1.6;
// How long a settled ring takes to ease into its exact place, seconds.
export const SETTLE_TIME = 0.9;

// Dusk: one step per settled ring. Brightness and volume fall gently,
// the stars come out, nothing ever jumps.
export const DUSK_BRIGHTNESS = [1.0, 0.84, 0.68, 0.54];
export const DUSK_VOLUME = [0.5, 0.37, 0.26, 0.16];
export const DUSK_EASE = 1.4;

// The breathing cue: three slow breaths, four seconds in, six out.
export const BREATH_IN = 4;
export const BREATH_OUT = 6;
export const BREATH_COUNT = 3;
export const BREATH_TOTAL = (BREATH_IN + BREATH_OUT) * BREATH_COUNT;

export const DEFAULT_SEED = 7;

export const PALETTE = {
  skyTop: '#23264d',
  skyBottom: '#0d0f26',
  ring: '#8d90c2',
  ringLocked: '#e8c97a',
  ringSelected: '#c9cdf2',
  beam: 'rgba(232, 201, 122, 0.55)',
  star: '#f4e9c8',
  text: '#e9e7f2',
  textDim: '#a9a8c4',
  moon: '#f2e3ae',
};
