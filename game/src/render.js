// Everything Lullock shows: the night sky, the dial, the moonbeam and
// the breathing cue, all drawn on one canvas in soft low-contrast tones
// that stay readable as the session dims.
import { PALETTE, TOP } from './config.js';
import { breathSize, breathState, breathWords } from './breath.js';
import { duskBrightness } from './dusk.js';
import { allLocked, lockedCount } from './rings.js';
import { mulberry32 } from './random.js';

export function dialCenter(w, h) {
  return { x: w / 2, y: h / 2 - 8 };
}

export function dialScale(w, h) {
  return Math.min(w, h) / 900;
}

/** The ring a canvas point falls on, or -1. */
export function ringAtPoint(rings, cx, cy, scale, x, y) {
  const dist = Math.hypot(x - cx, y - cy);
  for (let i = 0; i < rings.length; i += 1) {
    const ring = rings[i];
    const r = ring.radius * scale;
    const half = (ring.thickness * scale) / 2 + 26;
    if (Math.abs(dist - r) <= half) return i;
  }
  return -1;
}

export function titleBeginRect(w, h) {
  return { x: w / 2 - 90, y: h * 0.66, width: 180, height: 56 };
}

export function againRect(w, h) {
  return { x: w / 2 - 90, y: h * 0.74, width: 180, height: 56 };
}

export function soundRect() {
  return { x: 18, y: 18, width: 46, height: 46 };
}

function inRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

export function hitButton(game, w, h, x, y) {
  if (inRect(soundRect(), x, y)) return 'sound';
  if (game.phase === 'title' && inRect(titleBeginRect(w, h), x, y)) return 'begin';
  if (game.phase === 'done' && inRect(againRect(w, h), x, y)) return 'again';
  return null;
}

/** The starfield: fixed positions from the seed, so a shot is stable. */
export function makeStars(seed, w, h) {
  const next = mulberry32(seed * 7919 + 13);
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({
      x: next() * w,
      y: next() * h,
      r: 0.6 + next() * 1.4,
      phase: next() * Math.PI * 2,
      speed: 0.25 + next() * 0.5,
    });
  }
  return stars;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawSky(ctx, game, w, h, time) {
  const bright = duskBrightness(game.dusk);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, shade(PALETTE.skyTop, bright));
  grad.addColorStop(1, shade(PALETTE.skyBottom, bright));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  const starAlpha = 0.22 + 0.24 * game.dusk.shown;
  ctx.fillStyle = '#ffffff';
  for (const star of game.stars) {
    const twinkle = 0.6 + 0.4 * Math.sin(time * star.speed + star.phase);
    ctx.globalAlpha = starAlpha * twinkle;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** A hex colour darkened by a brightness factor. */
function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawMoon(ctx, game, w) {
  const locks = lockedCount(game.rings);
  const x = w - 64;
  const y = 64;
  const r = 26;
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  if (locks > 0) {
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r - 3, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * locks) / 3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawDial(ctx, game, w, h, time) {
  const { x: cx, y: cy } = dialCenter(w, h);
  const scale = dialScale(w, h);
  const bright = duskBrightness(game.dusk);
  const locks = lockedCount(game.rings);

  // The moonbeam, drawn behind the rings so it only shows through gaps.
  if (locks > 0 && game.phase !== 'title') {
    const beamGrad = ctx.createLinearGradient(0, 0, 0, cy);
    beamGrad.addColorStop(0, `rgba(232, 201, 122, ${0.1 + 0.16 * locks})`);
    beamGrad.addColorStop(1, `rgba(232, 201, 122, ${0.02 + 0.05 * locks})`);
    ctx.fillStyle = beamGrad;
    ctx.fillRect(cx - 24 * scale, 0, 48 * scale, cy);
  }

  for (let i = 0; i < game.rings.length; i += 1) {
    const ring = game.rings[i];
    const r = ring.radius * scale;
    const width = ring.thickness * scale;
    const halfGap = ring.gap / 2;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = width;
    if (ring.locked) {
      ctx.strokeStyle = PALETTE.ringLocked;
      ctx.shadowColor = 'rgba(232, 201, 122, 0.7)';
      ctx.shadowBlur = 18;
    } else if (i === game.selected && game.phase === 'play') {
      ctx.strokeStyle = PALETTE.ringSelected;
    } else {
      ctx.strokeStyle = shade(PALETTE.ring, bright);
    }
    ctx.globalAlpha = ring.locked ? 0.95 : 0.55 + 0.45 * bright;
    ctx.beginPath();
    ctx.arc(cx, cy, r, ring.angle + halfGap, ring.angle - halfGap + Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // The small marker showing where the ring's gap is.
    const mx = cx + Math.cos(ring.angle) * r;
    const my = cy + Math.sin(ring.angle) * r;
    ctx.save();
    ctx.fillStyle = ring.locked ? PALETTE.ringLocked : shade(PALETTE.star, bright);
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(mx, my, 5 * scale + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // The little star at the centre, bright once the beam reaches it.
  const done = allLocked(game.rings);
  const pulse = 0.7 + 0.3 * Math.sin(time * 1.4);
  const starR = (done ? 16 : 9) * scale * (done ? pulse : 1);
  ctx.save();
  ctx.fillStyle = done ? PALETTE.ringLocked : PALETTE.star;
  ctx.globalAlpha = done ? 0.95 : 0.55 + 0.3 * bright;
  ctx.shadowColor = 'rgba(232, 201, 122, 0.8)';
  ctx.shadowBlur = done ? 26 : 8;
  drawSparkle(ctx, cx, cy, starR);
  ctx.restore();

  // The channel marker at the top: a faint notch the gaps must find.
  ctx.save();
  ctx.strokeStyle = `rgba(232, 201, 122, ${0.35 + 0.2 * bright})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 12, 26);
  ctx.lineTo(cx, 40);
  ctx.lineTo(cx + 12, 26);
  ctx.stroke();
  ctx.restore();
}

function drawSparkle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawHint(ctx, game, w, h) {
  const locks = lockedCount(game.rings);
  const alpha = Math.max(0.18, 0.85 - locks * 0.22);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = `16px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const names = ['outer ring', 'middle ring', 'inner ring'];
  ctx.fillText(`turning the ${names[game.selected]} — drag it, or use ← →`, w / 2, h - 64);
  ctx.font = `13px system-ui, sans-serif`;
  ctx.fillText('1 · 2 · 3 choose a ring — no score, no timer, just turn slowly', w / 2, h - 38);
  ctx.restore();
}

function drawTitle(ctx, game, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 11, 30, 0.45)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 ${Math.round(84 * dialScale(w, h))}px Georgia, 'Times New Roman', serif`;
  ctx.fillText('Lullock', w / 2, h * 0.3);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = `22px Georgia, serif`;
  ctx.fillText('a slow puzzle for switching off', w / 2, h * 0.3 + 44);
  const rect = titleBeginRect(w, h);
  ctx.fillStyle = '#e8c97a';
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 28);
  ctx.fill();
  ctx.fillStyle = '#23264d';
  ctx.font = `600 20px system-ui, sans-serif`;
  ctx.fillText('begin', w / 2, rect.y + 36);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = `15px system-ui, sans-serif`;
  ctx.fillText('turn the rings · let the moonlight through · then breathe', w / 2, h * 0.66 + 92);
  ctx.fillText('sound on — a soft hum, quieter as the night deepens', w / 2, h * 0.66 + 118);
  ctx.restore();
}

function drawBreath(ctx, game, w, h) {
  const state = breathState(game.breath);
  const size = breathSize(state);
  const cx = w / 2;
  const cy = h / 2 - 20;
  const maxR = Math.min(w, h) * 0.26;
  ctx.save();
  ctx.fillStyle = 'rgba(9, 10, 28, 0.62)';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(232, 201, 122, 0.85)';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(232, 201, 122, 0.6)';
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR * size, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = `32px Georgia, serif`;
  ctx.fillText(breathWords(state), cx, cy + maxR + 64);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = `15px system-ui, sans-serif`;
  ctx.fillText(`breath ${state.index + 1} of 3`, cx, cy + maxR + 94);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i <= state.index ? PALETTE.ringLocked : 'rgba(233, 231, 242, 0.3)';
    ctx.beginPath();
    ctx.arc(cx - 24 + i * 24, cy + maxR + 122, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDone(ctx, game, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(9, 10, 28, 0.7)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 ${Math.round(56 * dialScale(w, h))}px Georgia, serif`;
  ctx.fillText('sleep well', w / 2, h * 0.42);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = `19px Georgia, serif`;
  ctx.fillText('the night is settled — the dial is done turning', w / 2, h * 0.42 + 40);
  const rect = againRect(w, h);
  ctx.fillStyle = '#e8c97a';
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 28);
  ctx.fill();
  ctx.fillStyle = '#23264d';
  ctx.font = `600 20px system-ui, sans-serif`;
  ctx.fillText('begin again', w / 2, rect.y + 36);
  ctx.restore();
}

function drawSound(ctx, game) {
  const rect = soundRect();
  ctx.save();
  ctx.fillStyle = 'rgba(233, 231, 242, 0.12)';
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(233, 231, 242, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = game.audio.enabled ? PALETTE.text : PALETTE.textDim;
  ctx.font = `22px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(game.audio.enabled ? '♪' : '♪̶', rect.x + rect.width / 2, rect.y + 31);
  ctx.restore();
}

export function render(ctx, game, w, h, time) {
  drawSky(ctx, game, w, h, time);
  if (game.phase !== 'breath' && game.phase !== 'done') {
    drawDial(ctx, game, w, h, time);
    drawMoon(ctx, game, w);
  }
  if (game.phase === 'play') drawHint(ctx, game, w, h);
  if (game.phase === 'title') drawTitle(ctx, game, w, h);
  if (game.phase === 'breath') drawBreath(ctx, game, w, h);
  if (game.phase === 'done') drawDone(ctx, game, w, h);
  drawSound(ctx, game);
}
