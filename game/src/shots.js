// The screenshot scenes behind ?shot=start|mid|late|breath. Each one
// sets the real game state — the same rings, the same dusk, the same
// breath — so a frame is what the session really looks like at that
// point, and the same seed always gives the same frame.
import { TOP } from './config.js';

function lockRingAt(ring) {
  ring.angle = TOP;
  ring.locked = true;
  ring.settling = 0;
}

/**
 * Put `game` in the named scene (start, mid, late or breath; any other
 * name is start) and return nothing: the render loop draws it as usual.
 */
export function stageShot(name, game) {
  const rings = game.rings;
  if (name === 'mid') {
    game.phase = 'play';
    lockRingAt(rings[0]);
    rings[1].angle = -0.9;
    rings[2].angle = 2.1;
    game.selected = 1;
    game.dusk.level = 1;
    game.dusk.shown = 1;
    return;
  }
  if (name === 'late') {
    game.phase = 'play';
    lockRingAt(rings[0]);
    lockRingAt(rings[1]);
    rings[2].angle = TOP - 0.18;
    game.selected = 2;
    game.dusk.level = 2;
    game.dusk.shown = 2;
    return;
  }
  if (name === 'breath') {
    game.phase = 'breath';
    for (const ring of rings) lockRingAt(ring);
    game.dusk.level = 3;
    game.dusk.shown = 3;
    game.breath.elapsed = 5.5;
    return;
  }
  game.phase = 'title';
}
