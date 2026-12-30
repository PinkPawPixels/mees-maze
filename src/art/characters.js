// Draws the characters using the sprite sheets (the new character art).
// If the sprites aren't loaded, it falls back to the simple shapes in draw.js.
//
// All functions take the centre of the character's tile on screen (cx, cy)
// and the tile size T.

import { spritesReady, drawSprite, drawSpriteCentered, frameAt, frameCount } from './sprites.js';
import { drawMee, drawMonster, drawCat, drawDoor, drawFireball, drawRescueHearts, drawBubble } from './draw.js';
import { meeSheetFor } from './outfits.js';
import { rideLift, drawRideBehind, drawRideFront } from './rides.js';
import { drawHeldProp } from './props.js';
import { SCRATCH_TIME, JUMP_TIME, HAPPY_JUMPS, isWalking } from '../game/mee.js';

const CHARACTER_SCALE = 1.6; // sprites are drawn 1.6 x the tile size
const DOOR_SCALE = 1.2;

function directionName({ dx, dy }) {
  if (dx < 0) return 'left';
  if (dx > 0) return 'right';
  if (dy < 0) return 'up';
  return 'down';
}

// ---------- Mee ----------

export function drawMeeCharacter(ctx, cx, cy, T, mee) {
  const size = T * CHARACTER_SCALE;
  const sheet = meeSheetFor(mee.outfit);
  let bottom = cy + T / 2;

  // Happy jumps: hop up and down.
  if (mee.jumpTime >= 0) {
    const jump = Math.min(HAPPY_JUMPS - 1, Math.floor(mee.jumpTime / JUMP_TIME));
    const phase = (mee.jumpTime % JUMP_TIME) / JUMP_TIME;
    const done = mee.jumpTime >= HAPPY_JUMPS * JUMP_TIME;
    const hop = done ? 0 : Math.sin(phase * Math.PI) * T * 0.35;
    if (mee.dance && spritesReady() && !done) {
      drawDanceMove(ctx, sheet, jump, phase, cx, bottom, size, T, mee.jumpTime);
      return;
    }
    if (spritesReady()) {
      const frame = done ? 0 : Math.floor(phase * frameCount(sheet, 'jump'));
      drawSprite(ctx, sheet, 'jump', frame, cx, bottom - hop, size);
    } else {
      drawMee(ctx, cx, cy - hop, T, mee, false);
    }
    return;
  }

  if (!spritesReady()) {
    drawMee(ctx, cx, cy, T, mee, isWalking(mee));
    if (mee.scratchTime > 0) drawBubble(ctx, cx + T * 0.5, cy - T * 0.8, '?');
    return;
  }

  let anim;
  let frame;
  if (mee.scratchTime > 0) {
    anim = 'scratch';
    frame = frameAt(sheet, anim, SCRATCH_TIME - mee.scratchTime);
  } else if (mee.sprayTime > 0) {
    anim = `spray_${mee.facing}`;
    frame = 1;
  } else if (isWalking(mee)) {
    anim = `walk_${mee.facing}`;
    frame = frameAt(sheet, anim, mee.walkTime);
  } else {
    anim = `idle_${mee.facing}`;
    frame = mee.idleTime % 3 > 2.85 ? 1 : 0; // blink every few seconds
  }
  if (mee.holding) {
    // a toy in her free hand (behind her when she walks away or left)
    const side = mee.facing === 'left' ? -1 : 1;
    const t = mee.idleTime + mee.walkTime;
    const lift = mee.ride ? rideLift(mee.ride, t) * T : 0;
    const behind = mee.facing === 'up' || mee.facing === 'left';
    const draw = () => drawHeldProp(ctx, mee.holding, cx, bottom - lift, size * 0.625, side, t);
    const rest = { ...mee, holding: null };
    if (behind) draw();
    drawMeeCharacter(ctx, cx, cy, T, rest);
    if (!behind) draw();
    return;
  }
  if (mee.ride) {
    // riding: lift Mee up and draw the ride behind and in front of her
    const lift = rideLift(mee.ride, mee.idleTime + mee.walkTime) * T;
    drawRideBehind(ctx, mee.ride, cx, bottom - lift, T, mee.idleTime + mee.walkTime, mee.facing);
    if (mee.ride !== 'jetpack' && isWalking(mee)) frame = 0; // gliding, not walking
    drawSprite(ctx, sheet, anim, frame, cx, bottom - lift, size);
    drawRideFront(ctx, mee.ride, cx, mee.ride === 'jetpack' ? bottom : bottom - lift + T * 0.12, T, mee.idleTime + mee.walkTime);
    return;
  }
  drawSprite(ctx, sheet, anim, frame, cx, bottom, size);
}

// Mee's 3-star dance: each of her 10 counted moves is a different step.
//   jump, spin around, lean left, lean right, and again...
const SPIN = ['down', 'right', 'up', 'left'];
function drawDanceMove(ctx, sheet, move, phase, cx, bottom, size, T, time) {
  const step = move % 4;
  const hop = Math.sin(phase * Math.PI) * T * (step === 0 ? 0.45 : 0.15);
  ctx.save();
  if (step === 0) {
    drawSprite(ctx, sheet, 'jump', Math.floor(phase * frameCount(sheet, 'jump')), cx, bottom - hop, size);
  } else if (step === 1) {
    const facing = SPIN[Math.floor(phase * 4) % 4];
    drawSprite(ctx, sheet, `idle_${facing}`, 0, cx, bottom - hop, size);
  } else {
    const lean = (step === 2 ? -1 : 1) * Math.sin(phase * Math.PI) * 0.3;
    ctx.translate(cx, bottom);
    ctx.rotate(lean);
    drawSprite(ctx, sheet, step === 2 ? 'walk_left' : 'walk_right', Math.floor(phase * 4) % 4, 0, -hop, size);
  }
  ctx.restore();
  // music notes and sparkles floating around her
  const colors = ['#ff6fa8', '#9b6bff', '#3fb4ff', '#ffb83d'];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) {
    const t = (time * 0.8 + i / 4) % 1;
    const angle = i * 1.7 + time * 1.5;
    const x = cx + Math.cos(angle) * T * (0.9 + t * 0.4);
    const y = bottom - T * 0.8 - t * T * 1.2;
    ctx.globalAlpha = 1 - t * 0.7;
    ctx.fillStyle = colors[i];
    ctx.font = `bold ${Math.round(T * 0.75)}px sans-serif`;
    ctx.fillText(i % 2 ? '♪' : '♫', x, y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// ---------- Monsters ----------

export function drawMonsterCharacter(ctx, cx, cy, T, m, time) {
  if (!spritesReady()) {
    drawMonster(ctx, cx, cy, T, m, time);
    return;
  }
  const sheet = `monster_${m.kind}`;
  const anim = m.state === 'walk' ? `walk_${directionName(m.dir)}` : m.state;
  const clock = m.state === 'walk' ? m.walkTime : m.frozen ? 0 : time; // frozen: no wiggling
  // Wet monsters look see-through, because Mee can walk through them.
  // In their last second they flicker: they are about to dry off.
  let alpha = 1;
  if (m.state === 'wet') alpha = m.stateTime < 1 && Math.floor(time * 10) % 2 === 0 ? 0.85 : 0.5;
  // Freeze + paint: the monster becomes a solid painted statue
  const statue = m.frozen && m.sprayKind === 'paint';
  ctx.save();
  if (statue) {
    alpha = 1;
    ctx.filter = `grayscale(1) sepia(1) saturate(5) hue-rotate(${(m.paintHue || 0) - 40}deg)`;
  }
  drawSprite(ctx, sheet, anim, frameAt(sheet, anim, clock), cx, cy + T / 2, T * CHARACTER_SCALE, { alpha });
  ctx.restore();
  if (m.state === 'wet' && !m.frozen) drawMagicLook(ctx, cx, cy, T, m, time);
  // Freeze Spray with a magic spray: each spray freezes in its own way
  if (m.sprayKind === 'bonk' && (m.state === 'shake' || m.state === 'wet') && !m.frozen) drawDizzy(ctx, cx, cy, T, time);
  if (m.frozen && m.sprayKind && m.sprayKind !== 'water' && m.sprayKind !== 'bonk') {
    drawMagicFreeze(ctx, cx, cy, T, m, time);
  } else if (m.frozen) {
    // an ice block around the monster and a snowflake: it is frozen
    ctx.save();
    const w = T * 1.25;
    const h = T * 1.35;
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy + T / 2 - h, w, h, T * 0.2);
    ctx.fill();
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // shine
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.32, cy + T / 2 - h * 0.85);
    ctx.lineTo(cx - w * 0.32, cy + T / 2 - h * 0.55);
    ctx.stroke();
    drawSnowflake(ctx, cx + w * 0.42, cy + T / 2 - h, T * 0.28);
    ctx.restore();
  }
}

// A bonked monster is dizzy: little stars go round its head.
function drawDizzy(ctx, cx, cy, T, time) {
  ctx.save();
  ctx.font = `${Math.round(T * 0.3)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) {
    const a = time * 4 + (i * Math.PI * 2) / 3;
    ctx.fillText('⭐', cx + Math.cos(a) * T * 0.45, cy - T * 0.85 + Math.sin(a) * T * 0.12);
  }
  ctx.restore();
}

// Freeze Spray + Magic Spray: a frozen bubble, a glitter crystal, or a
// painted statue (water still makes the plain ice block).
function drawMagicFreeze(ctx, cx, cy, T, m, time) {
  ctx.save();
  const base = cy + T / 2;
  if (m.sprayKind === 'bubbles') {
    // a frosty bubble that has frozen solid, with a snowflake on top
    const r = T * 0.68;
    const by = cy - T * 0.05;
    const g = ctx.createRadialGradient(cx - r * 0.3, by - r * 0.3, r * 0.1, cx, by, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    g.addColorStop(1, 'rgba(150, 210, 255, 0.45)');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // frost cracks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.2, by + r * 0.1);
    ctx.lineTo(cx + r * 0.45, by - r * 0.2);
    ctx.lineTo(cx + r * 0.6, by - r * 0.1);
    ctx.moveTo(cx - r * 0.5, by + r * 0.3);
    ctx.lineTo(cx - r * 0.25, by + r * 0.5);
    ctx.stroke();
    drawSnowflake(ctx, cx + r * 0.65, by - r * 0.75, T * 0.22);
  } else if (m.sprayKind === 'glitter') {
    // a shiny pink and purple crystal with twinkles
    const w = T * 1.2;
    const h = T * 1.45;
    const top = base - h;
    const g = ctx.createLinearGradient(cx - w / 2, top, cx + w / 2, base);
    g.addColorStop(0, 'rgba(255, 170, 220, 0.6)');
    g.addColorStop(1, 'rgba(180, 140, 255, 0.6)');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, top - T * 0.15);
    ctx.lineTo(cx + w / 2, top + h * 0.25);
    ctx.lineTo(cx + w / 2, base - h * 0.08);
    ctx.lineTo(cx, base);
    ctx.lineTo(cx - w / 2, base - h * 0.08);
    ctx.lineTo(cx - w / 2, top + h * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const tw = (Math.sin(time * 5 + i * 1.7) + 1) / 2;
      const sx = cx + [-0.3, 0.32, -0.1, 0.2][i] * w;
      const sy = top + [0.2, 0.35, 0.7, 0.85][i] * h;
      const s = T * (0.04 + 0.06 * tw);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(sx, sy - s * 2);
      ctx.lineTo(sx + s * 0.5, sy);
      ctx.lineTo(sx, sy + s * 2);
      ctx.lineTo(sx - s * 0.5, sy);
      ctx.closePath();
      ctx.moveTo(sx - s * 2, sy);
      ctx.lineTo(sx, sy - s * 0.5);
      ctx.lineTo(sx + s * 2, sy);
      ctx.lineTo(sx, sy + s * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  } else if (m.sprayKind === 'paint') {
    // a painted statue standing on a little stand
    const hue = m.paintHue || 0;
    ctx.fillStyle = '#e9e2ea';
    ctx.strokeStyle = '#b9a9b2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - T * 0.45, base - T * 0.12, T * 0.9, T * 0.16, T * 0.04);
    ctx.fill();
    ctx.stroke();
    // a paint drip
    ctx.fillStyle = `hsl(${hue}, 80%, 55%)`;
    ctx.beginPath();
    ctx.ellipse(cx + T * 0.3, base - T * 0.05, T * 0.08, T * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `${Math.round(T * 0.32)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎨', cx + T * 0.5, base - T * 1.15);
  }
  ctx.restore();
}

// Magic Spray looks: a bubble around the monster, sparkles, or paint splats.
function drawMagicLook(ctx, cx, cy, T, m, time) {
  ctx.save();
  if (m.sprayKind === 'bubbles') {
    const r = T * 0.68;
    const by = cy - T * 0.05 + Math.sin(time * 3) * T * 0.06;
    ctx.fillStyle = 'rgba(200, 235, 255, 0.3)';
    ctx.strokeStyle = 'rgba(120, 190, 255, 0.95)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, by, r * 0.75, Math.PI * 1.1, Math.PI * 1.45);
    ctx.stroke();
  } else if (m.sprayKind === 'glitter') {
    for (let i = 0; i < 6; i++) {
      const a = time * 2 + (i * Math.PI) / 3;
      const sx = cx + Math.cos(a) * T * 0.5;
      const sy = cy - T * 0.1 + Math.sin(a) * T * 0.45;
      const s = T * (0.07 + 0.04 * Math.sin(time * 8 + i));
      ctx.fillStyle = `hsl(${(i * 60 + time * 120) % 360}, 95%, 65%)`;
      ctx.beginPath();
      ctx.moveTo(sx, sy - s * 2);
      ctx.lineTo(sx + s * 0.6, sy - s * 0.6);
      ctx.lineTo(sx + s * 2, sy);
      ctx.lineTo(sx + s * 0.6, sy + s * 0.6);
      ctx.lineTo(sx, sy + s * 2);
      ctx.lineTo(sx - s * 0.6, sy + s * 0.6);
      ctx.lineTo(sx - s * 2, sy);
      ctx.lineTo(sx - s * 0.6, sy - s * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  } else if (m.sprayKind === 'paint') {
    const spots = [[-0.22, -0.2, 0.16], [0.2, -0.05, 0.13], [-0.05, 0.15, 0.12], [0.18, -0.35, 0.09]];
    ctx.fillStyle = `hsla(${m.paintHue || 0}, 85%, 58%, 0.85)`;
    for (const [dx, dy, r] of spots) {
      ctx.beginPath();
      ctx.arc(cx + dx * T, cy + dy * T, r * T, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// A blue snowflake with a white edge.
function drawSnowflake(ctx, x, y, r) {
  ctx.lineCap = 'round';
  for (const [color, width] of [['#ffffff', r * 0.45], ['#2f8fe0', r * 0.22]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 2;
      ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.stroke();
  }
}

// ---------- Cats ----------

export function drawCatCharacter(ctx, cx, cy, T, cat, time) {
  if (!spritesReady()) {
    drawCat(ctx, cx, cy, T, cat, time);
    return;
  }
  const sheet = `cat_${cat.kind}`;
  const size = T * CHARACTER_SCALE;
  if (!cat.rescued) {
    drawSprite(ctx, sheet, 'idle', frameAt(sheet, 'idle', time + cat.wiggle), cx, cy + T / 2, size);
    return;
  }
  // Rescued: hearts float up where the cat was (the cat itself now
  // follows Mee, see drawPetCat).
  const t = cat.rescueTime;
  if (t > 1) return;
  drawRescueHearts(ctx, cx, cy - T * 0.4, T, t);
}

// A rescued cat following Mee: a bit smaller, and happy.
export function drawPetCat(ctx, cx, cy, T, cat, time) {
  if (!spritesReady()) {
    drawCat(ctx, cx, cy, T * 0.8, cat, time);
    return;
  }
  const sheet = `cat_${cat.kind}`;
  drawSprite(ctx, sheet, 'happy', frameAt(sheet, 'happy', time + cat.wiggle), cx, cy + T / 2, T * CHARACTER_SCALE * 0.75);
}

// ---------- Door ----------

export function drawDoorCharacter(ctx, cx, cy, T, time, locked) {
  if (!spritesReady()) {
    drawDoor(ctx, cx, cy, T, time, locked);
    return;
  }
  const anim = locked ? 'locked' : 'unlocked';
  drawSprite(ctx, 'door', anim, frameAt('door', anim, time), cx, cy + T / 2, T * DOOR_SCALE);
}

// ---------- Fireballs ----------

export function drawFireballCharacter(ctx, cx, cy, T, f, time) {
  if (!spritesReady()) {
    drawFireball(ctx, cx, cy, T, f, time);
    return;
  }
  const angle = Math.atan2(f.dy, f.dx); // the picture points right
  drawSpriteCentered(ctx, 'fireball', 'fly', frameAt('fireball', 'fly', time + f.age), cx, cy, T * 1.1, angle);
}
