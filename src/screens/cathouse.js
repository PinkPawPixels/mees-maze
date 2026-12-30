// Mee's House: Mee lives here, and every cat she rescues comes to live
// with her. Things for the house can be bought with coins; each one
// appears in the room once it is bought.

import { drawSprite, drawSpriteCentered, spritesReady, frameAt } from '../art/sprites.js';
import { meeSheetFor, swatch, swatchFill } from '../art/outfits.js';
import { propById, drawProp, drawHeldProp } from '../art/props.js';

// group: which tab of the shop it is in. Super Mee things are free, but
// only with the Dream House plan.
export const DECOR = [
  // for Mee
  { id: 'meebed',  name: "Mee's Bed",   price: 250, group: 'mee' },
  { id: 'mirror',  name: 'Mirror',      price: 150, group: 'mee' },
  { id: 'dresser', name: 'Dresser',     price: 200, group: 'mee' },
  { id: 'lamp',    name: 'Star Lamp',   price: 120, group: 'mee' },
  { id: 'sofa',     name: 'Comfy Sofa',  price: 300, group: 'mee' },
  { id: 'armchair', name: 'Armchair',    price: 200, group: 'mee' },
  { id: 'bathtub',  name: 'Bubble Bath', price: 350, group: 'mee' },
  // for the cats
  { id: 'rug',    name: 'Cozy Rug',     price: 100, group: 'cats' },
  { id: 'yarn',   name: 'Yarn Ball',    price: 80,  group: 'cats' },
  { id: 'plant',  name: 'Plant',        price: 120, group: 'cats' },
  { id: 'bed',    name: 'Cat Bed',      price: 150, group: 'cats' },
  { id: 'window', name: 'Sunny Window', price: 180, group: 'cats' },
  { id: 'fish',   name: 'Fish Bowl',    price: 200, group: 'cats' },
  { id: 'hearts', name: 'Heart Paper',  price: 250, group: 'cats' },
  { id: 'tree',   name: 'Cat Tree',     price: 300, group: 'cats' },
  // Super Mee only, one or two from each world
  { id: 'rainbow',    name: 'Rainbow',        price: 0, group: 'super' },
  { id: 'chandelier', name: 'Crystal Light',  price: 0, group: 'super' },
  { id: 'throne',     name: 'Princess Chair', price: 0, group: 'super' },
  { id: 'piano',      name: 'Pink Piano',     price: 0, group: 'super' },
  { id: 'castle',     name: 'Cat Castle',     price: 0, group: 'super' },
  { id: 'lollipop',   name: 'Lollipop Tree',  price: 0, group: 'super' },
  { id: 'snowglobe',  name: 'Snow Globe',     price: 0, group: 'super' },
  { id: 'pumpkin',    name: 'Pumpkin Bed',    price: 0, group: 'super' },
];
export const DECOR_TABS = [
  { id: 'mee', name: 'For Mee' },
  { id: 'cats', name: 'For the cats' },
  { id: 'super', name: '✨ Super Mee' },
  { id: 'treats', name: '🍦 Treats & toys' },
];

// ---------- Furniture the player designs in the Design Studio ----------

export const SHAPES = ['sofa', 'chair', 'bathtub', 'table', 'shelf', 'lamp', 'beanbag', 'toybox', 'bed'];
export const SHAPE_NAMES = {
  sofa: 'Sofa', chair: 'Armchair', bathtub: 'Bathtub', table: 'Table', shelf: 'Shelf', lamp: 'Lamp', beanbag: 'Beanbag',
  toybox: 'Toy Box', bed: 'Bed',
};

// The shop's sofa, armchair and bathtub are drawn like designed furniture.
const SHOP_FURNITURE = {
  sofa: { shape: 'sofa', color: 'purple', color2: 'white', pattern: 'dots', sticker: 'none' },
  armchair: { shape: 'chair', color: 'mint', color2: 'white', pattern: 'stripes', sticker: 'none' },
  bathtub: { shape: 'bathtub', color: 'white', color2: 'sky', pattern: 'plain', sticker: 'none' },
};
export const FURNITURE_PATTERNS = ['plain', 'stripes', 'dots', 'checks', 'zigzag', 'rainbow', 'sparkle'];
export const STICKERS = ['none', '❤️', '⭐', '🌸', '🐱', '🌈', '🦋'];

const WOOD = '#9b6a45';
// Each shape is made of parts, in units of its size. paint: true parts get
// the chosen colour and pattern. (x, y) is the top-left, y going up from 0.
const SHAPE_PARTS = {
  sofa: [
    { x: -0.5, y: -0.08, w: 0.08, h: 0.08, c: WOOD }, { x: 0.42, y: -0.08, w: 0.08, h: 0.08, c: WOOD },
    { x: -0.45, y: -0.62, w: 0.9, h: 0.34, r: 0.1, paint: true },
    { x: -0.5, y: -0.34, w: 1.0, h: 0.26, r: 0.07, paint: true },
    { x: -0.56, y: -0.46, w: 0.16, h: 0.38, r: 0.07, paint: true },
    { x: 0.4, y: -0.46, w: 0.16, h: 0.38, r: 0.07, paint: true },
  ],
  chair: [
    { x: -0.3, y: -0.1, w: 0.06, h: 0.1, c: WOOD }, { x: 0.24, y: -0.1, w: 0.06, h: 0.1, c: WOOD },
    { x: -0.3, y: -0.82, w: 0.6, h: 0.5, r: 0.16, paint: true },
    { x: -0.36, y: -0.38, w: 0.72, h: 0.28, r: 0.08, paint: true },
  ],
  table: [
    { x: -0.42, y: -0.5, w: 0.07, h: 0.5, c: WOOD }, { x: 0.35, y: -0.5, w: 0.07, h: 0.5, c: WOOD },
    { x: -0.52, y: -0.58, w: 1.04, h: 0.12, r: 0.04, paint: true },
  ],
  shelf: [
    { x: -0.35, y: -0.95, w: 0.7, h: 0.95, r: 0.04, paint: true },
    { x: -0.29, y: -0.88, w: 0.58, h: 0.24, c: '#fff4e6' },
    { x: -0.29, y: -0.58, w: 0.58, h: 0.24, c: '#fff4e6' },
    { x: -0.29, y: -0.28, w: 0.58, h: 0.22, c: '#fff4e6' },
    // books
    { x: -0.25, y: -0.84, w: 0.08, h: 0.2, c: '#ff6fa8' }, { x: -0.15, y: -0.82, w: 0.08, h: 0.18, c: '#5cc0ff' },
    { x: -0.05, y: -0.84, w: 0.08, h: 0.2, c: '#ffd84d' }, { x: 0.08, y: -0.54, w: 0.08, h: 0.2, c: '#a66bff' },
    { x: 0.18, y: -0.52, w: 0.08, h: 0.18, c: '#5cc46b' }, { x: -0.2, y: -0.24, w: 0.3, h: 0.18, c: '#ff9f43', r: 0.05 },
  ],
  lamp: [
    { x: -0.15, y: -0.04, w: 0.3, h: 0.04, c: '#7a6a80' },
    { x: -0.025, y: -0.72, w: 0.05, h: 0.7, c: '#7a6a80' },
    { x: -0.26, y: -1.0, w: 0.52, h: 0.32, r: 0.06, paint: true },
  ],
  beanbag: [
    { e: true, x: 0, y: -0.24, w: 0.5, h: 0.26, paint: true },
    { e: true, x: 0, y: -0.36, w: 0.34, h: 0.16, paint: true },
  ],
  toybox: [
    { x: -0.4, y: -0.48, w: 0.8, h: 0.48, r: 0.05, paint: true },
    { x: -0.45, y: -0.56, w: 0.9, h: 0.12, r: 0.05, paint: true },
    { x: -0.12, y: -0.4, w: 0.24, h: 0.06, c: '#ffffff', r: 0.03 },
  ],
  bathtub: [
    { e: true, x: -0.38, y: -0.03, w: 0.05, h: 0.04, c: '#ffcc3d' }, { e: true, x: 0.38, y: -0.03, w: 0.05, h: 0.04, c: '#ffcc3d' },
    { x: 0.38, y: -0.62, w: 0.05, h: 0.26, c: '#b9c4cc' }, { x: 0.28, y: -0.64, w: 0.15, h: 0.05, c: '#b9c4cc', r: 0.02 },
    // bubbles on top
    { e: true, x: -0.3, y: -0.4, w: 0.12, h: 0.08, c: '#eaf6ff' }, { e: true, x: -0.12, y: -0.44, w: 0.13, h: 0.1, c: '#ffffff' },
    { e: true, x: 0.08, y: -0.41, w: 0.12, h: 0.08, c: '#eaf6ff' }, { e: true, x: 0.24, y: -0.4, w: 0.1, h: 0.07, c: '#ffffff' },
    { e: true, x: -0.05, y: -0.56, w: 0.05, h: 0.05, c: '#ffffff' }, { e: true, x: 0.14, y: -0.6, w: 0.035, h: 0.035, c: '#ffffff' },
    { x: -0.52, y: -0.42, w: 1.04, h: 0.38, r: 0.16, paint: true },
  ],
  bed: [
    { x: -0.55, y: -0.12, w: 0.06, h: 0.12, c: WOOD }, { x: 0.49, y: -0.12, w: 0.06, h: 0.12, c: WOOD },
    { x: -0.56, y: -0.68, w: 0.16, h: 0.6, r: 0.06, paint: true },
    { x: -0.5, y: -0.3, w: 1.05, h: 0.2, r: 0.05, c: '#ffffff' },
    { e: true, x: -0.3, y: -0.34, w: 0.12, h: 0.07, c: '#ffffff' },
    { x: -0.18, y: -0.36, w: 0.72, h: 0.22, r: 0.06, paint: true },
  ],
};

function partPath(ctx, p, x, y, s) {
  if (p.e) {
    ctx.ellipse(x + p.x * s, y + p.y * s, p.w * s, p.h * s, 0, 0, Math.PI * 2);
  } else {
    ctx.roundRect(x + p.x * s, y + p.y * s, p.w * s, p.h * s, (p.r || 0.01) * s);
  }
}

// The pattern, drawn inside the painted parts.
function drawFurniturePattern(ctx, pattern, colour, x, y, s, time) {
  const step = s * 0.12;
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  const left = x - s * 0.7;
  const top = y - s * 1.1;
  if (pattern === 'stripes') {
    for (let px = left; px < x + s * 0.7; px += step * 2) ctx.fillRect(px, top, step, s * 1.2);
  } else if (pattern === 'dots') {
    for (let py = top; py < y; py += step) {
      for (let px = left; px < x + s * 0.7; px += step) {
        ctx.beginPath();
        ctx.arc(px + ((py - top) / step % 2 ? step / 2 : 0), py, step * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'checks') {
    for (let py = top, j = 0; py < y; py += step, j++) {
      for (let px = left, i = 0; px < x + s * 0.7; px += step, i++) if ((i + j) % 2) ctx.fillRect(px, py, step, step);
    }
  } else if (pattern === 'zigzag') {
    ctx.lineWidth = s * 0.035;
    for (let py = top; py < y; py += step * 1.4) {
      ctx.beginPath();
      for (let px = left, i = 0; px < x + s * 0.7; px += step / 2, i++) ctx.lineTo(px, py + (i % 2 ? step * 0.4 : 0));
      ctx.stroke();
    }
  } else if (pattern === 'rainbow') {
    const g = ctx.createLinearGradient(0, top, 0, y);
    ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'].forEach((c, i) => g.addColorStop(i / 5, c));
    ctx.fillStyle = g;
    ctx.fillRect(left, top, s * 1.4, s * 1.2);
  } else if (pattern === 'sparkle') {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 14; i++) {
      const px = left + ((i * 37) % 13) / 13 * s * 1.4;
      const py = top + ((i * 53) % 11) / 11 * s * 1.1;
      const r = s * (0.02 + 0.015 * Math.sin(time * 4 + i));
      ctx.beginPath();
      ctx.moveTo(px, py - r * 2);
      ctx.lineTo(px + r * 0.6, py);
      ctx.lineTo(px, py + r * 2);
      ctx.lineTo(px - r * 0.6, py);
      ctx.closePath();
      ctx.moveTo(px - r * 2, py);
      ctx.lineTo(px, py - r * 0.6);
      ctx.lineTo(px + r * 2, py);
      ctx.lineTo(px, py + r * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  }
}

// ---- Wallpaper the player designed in the Design Studio ----
export const WALL_PATTERNS = ['plain', 'stripes', 'dots', 'checks', 'zigzag', 'hearts', 'stars', 'sparkle'];
export const WALL_PATTERN_NAMES = {
  plain: 'Plain', stripes: 'Stripes', dots: 'Dots', checks: 'Checks', zigzag: 'Zigzag',
  hearts: 'Hearts', stars: 'Stars', sparkle: 'Sparkle',
};
export const WALL_STICKERS = ['none', '❤️', '⭐', '🌸', '🐱', '🌈', '🦋', '🎀', '🍓'];

function starPath(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

// Fills the box (x, y, w, h) with the wallpaper.
//   wp: { color, color2, pattern, sticker }
export function drawWallpaper(ctx, wp, x, y, w, h, time = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = swatchFill(ctx, swatch(wp.color), x, y, x + w, y);
  ctx.fillRect(x, y, w, h);
  const c2 = swatch(wp.color2);
  ctx.fillStyle = swatchFill(ctx, c2, x, y, x + w, y);
  ctx.strokeStyle = ctx.fillStyle;
  ctx.globalAlpha = 0.75;
  const step = 26;
  const rows = Math.ceil(h / step) + 1;
  const cols = Math.ceil(w / step) + 1;
  const p = wp.pattern;
  if (p === 'stripes') {
    for (let i = 0; i < cols; i += 2) ctx.fillRect(x + i * step, y, step, h);
  } else if (p === 'checks') {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if ((i + j) % 2) ctx.fillRect(x + i * step, y + j * step, step, step);
  } else if (p === 'zigzag') {
    ctx.lineWidth = 4;
    for (let j = 0; j < rows; j++) {
      ctx.beginPath();
      for (let i = 0; i <= cols * 2; i++) ctx.lineTo(x + (i * step) / 2, y + j * step + 6 + (i % 2 ? 8 : 0));
      ctx.stroke();
    }
  } else if (p === 'dots' || p === 'hearts' || p === 'stars' || p === 'sparkle') {
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const px = x + i * step + (j % 2 ? step / 2 : 0);
        const py = y + j * step + step / 2;
        if (p === 'dots') {
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p === 'hearts') {
          drawHeartShape(ctx, px, py, 6, ctx.fillStyle);
        } else if (p === 'stars') {
          starPath(ctx, px, py, 7);
          ctx.fill();
        } else if ((i * 7 + j * 3) % 4 === 0) {
          ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 3 + i + j * 2);
          starPath(ctx, px, py, 5);
          ctx.fill();
          ctx.globalAlpha = 0.75;
        }
      }
    }
  }
  ctx.globalAlpha = 1;
  if (wp.sticker && wp.sticker !== 'none') {
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let j = 0; j * 70 < h; j++) {
      for (let i = 0; i * 110 < w + 60; i++) ctx.fillText(wp.sticker, x + 40 + i * 110 + (j % 2) * 55, y + 26 + j * 70);
    }
  }
  ctx.restore();
}

// Draws a piece of furniture the player designed.
// design: { shape, color, color2, pattern, sticker }. (x, y) is its bottom middle.
export function drawCustomFurniture(ctx, design, x, y, s, time = 0) {
  const parts = SHAPE_PARTS[design.shape] || SHAPE_PARTS.sofa;
  // rainbow colours are a rainbow from left to right
  const main = swatchFill(ctx, swatch(design.color), x - s * 0.55, 0, x + s * 0.55, 0);
  const second = swatchFill(ctx, swatch(design.color2), x - s * 0.55, 0, x + s * 0.55, 0);
  ctx.save();
  // a soft shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.5, s * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const p of parts) {
    ctx.fillStyle = p.paint ? main : p.c;
    ctx.beginPath();
    partPath(ctx, p, x, y, s);
    ctx.fill();
    if (p.paint && design.pattern && design.pattern !== 'plain') {
      ctx.save();
      ctx.clip();
      drawFurniturePattern(ctx, design.pattern, second, x, y, s, time);
      ctx.restore();
    }
    if (p.paint) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.lineWidth = Math.max(1, s * 0.012);
      ctx.beginPath();
      partPath(ctx, p, x, y, s);
      ctx.stroke();
    }
  }
  // the lamp glows
  if (design.shape === 'lamp') {
    ctx.fillStyle = 'rgba(255, 240, 160, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y - s * 0.84, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // a sticker on the biggest painted part
  if (design.sticker && design.sticker !== 'none') {
    const big = parts.filter((p) => p.paint).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    const sx = x + (big.e ? big.x : big.x + big.w / 2) * s;
    const sy = y + (big.e ? big.y : big.y + big.h / 2) * s;
    ctx.font = `${Math.round(s * 0.2)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(design.sticker, sx, sy);
  }
  ctx.restore();
}

// Where the player's own furniture goes in the room. The first 8 have their
// own spots; after that they line up along the room, front and back in turn.
// (They can all be moved with the Move button.)
const MY_SPOTS = [[0.14, 'front'], [0.86, 'front'], [0.36, 'front'], [0.64, 'front'],
  [0.28, 'back'], [0.72, 'back'], [0.08, 'back'], [0.92, 'back']];
function mySpot(i) {
  if (i < MY_SPOTS.length) return MY_SPOTS[i];
  const k = i - MY_SPOTS.length;
  return [0.06 + ((k * 0.17) % 0.88), k % 2 ? 'back' : 'front'];
}

export const CAT_NAMES = { snow: 'Snowy', peach: 'Peachy', ash: 'Smokey', cocoa: 'Cocoa', mochi: 'Mochi' };

// Draws one decoration. (x, y) is its bottom middle, s is its size.
// hue: Super Mee colour change, in degrees around the colour wheel.
export function drawDecor(ctx, id, x, y, s, hue = 0) {
  return drawDecorPicture(ctx, id, x, y, s, hue);
}
// hue 'rainbow': the picture is drawn in stripes, each a different colour
function drawDecorPicture(ctx, id, x, y, s, hue = 0) {
  if (hue !== 'rainbow') return drawDecorPlain(ctx, id, x, y, s, hue);
  // stripes go across, from left to right, so every thing gets all the colours
  const left = x - s * 0.6;
  const width = s * 1.2;
  const bands = 7;
  for (let i = 0; i < bands; i++) {
    ctx.save();
    ctx.beginPath();
    const bx = i === 0 ? x - s * 3 : left + (width * i) / bands;
    const bw = i === 0 || i === bands - 1 ? s * 3 : width / bands + 1;
    ctx.rect(bx, y - s * 3, i === 0 ? left + width / bands - bx : bw, s * 4);
    ctx.clip();
    drawDecorPlain(ctx, id, x, y, s, i * (360 / bands) + 1);
    ctx.restore();
  }
}
function drawDecorPlain(ctx, id, x, y, s, hue = 0) {
  ctx.save();
  if (hue) ctx.filter = `hue-rotate(${hue}deg)`;
  if (id === 'rug') {
    ctx.fillStyle = '#ff9ec7';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.12, s * 0.6, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.12, s * 0.45, s * 0.09, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'yarn') {
    ctx.fillStyle = '#9b6bff';
    ctx.beginPath();
    ctx.arc(x, y - s * 0.2, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9b0ff';
    ctx.lineWidth = s * 0.03;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(x + i * s * 0.06, y - s * 0.2, s * 0.15, -1 + i, 1.5 + i);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x + s * 0.18, y - s * 0.1);
    ctx.quadraticCurveTo(x + s * 0.35, y, x + s * 0.45, y - s * 0.05);
    ctx.stroke();
  } else if (id === 'plant') {
    ctx.fillStyle = '#d98b4f';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.18, y - s * 0.3);
    ctx.lineTo(x + s * 0.18, y - s * 0.3);
    ctx.lineTo(x + s * 0.13, y);
    ctx.lineTo(x - s * 0.13, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4caf50';
    for (const [dx, dy, r] of [[0, -0.55, 0.16], [-0.16, -0.45, 0.13], [0.16, -0.45, 0.13], [-0.08, -0.7, 0.12], [0.1, -0.68, 0.11]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + dy * s, r * s * 0.7, r * s, dx * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'bed') {
    ctx.fillStyle = '#7fc8ff';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.16, s * 0.45, s * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8efff';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.19, s * 0.33, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'window') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - s * 0.4, y - s, s * 0.8, s * 0.7);
    ctx.fillStyle = '#bfe6ff';
    ctx.fillRect(x - s * 0.34, y - s * 0.94, s * 0.68, s * 0.58);
    ctx.fillStyle = '#ffd84d';
    ctx.beginPath();
    ctx.arc(x + s * 0.15, y - s * 0.78, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - s * 0.02, y - s, s * 0.04, s * 0.7);
    ctx.fillRect(x - s * 0.4, y - s * 0.67, s * 0.8, s * 0.04);
  } else if (id === 'fish') {
    ctx.fillStyle = '#8a6d5a';
    ctx.fillRect(x - s * 0.3, y - s * 0.08, s * 0.6, s * 0.08);
    ctx.fillStyle = 'rgba(150, 210, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y - s * 0.3, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8c3d';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.3, s * 0.08, s * 0.05, 0, 0, Math.PI * 2);
    ctx.moveTo(x + s * 0.06, y - s * 0.3);
    ctx.lineTo(x + s * 0.13, y - s * 0.35);
    ctx.lineTo(x + s * 0.13, y - s * 0.25);
    ctx.fill();
  } else if (id === 'hearts') {
    // a little heart (used as the card picture; the room gets heart wallpaper)
    drawHeartShape(ctx, x, y - s * 0.35, s * 0.3, '#ff6fa8');
  } else if (id === 'rainbow') {
    const colors = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'];
    ctx.lineWidth = s * 0.06;
    colors.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, s * (0.5 - i * 0.06), Math.PI, 0);
      ctx.stroke();
    });
    ctx.fillStyle = '#ffffff';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x + side * s * 0.38, y, s * 0.1, 0, Math.PI * 2);
      ctx.arc(x + side * s * 0.47, y + s * 0.02, s * 0.08, 0, Math.PI * 2);
      ctx.arc(x + side * s * 0.3, y + s * 0.02, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'chandelier') {
    // y is where it hangs from (the top)
    ctx.strokeStyle = '#d4a017';
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + s * 0.3);
    ctx.stroke();
    ctx.fillStyle = '#ffcc3d';
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.34, s * 0.32, s * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = i % 2 ? '#bfe6ff' : '#e8d4ff';
      ctx.beginPath();
      const cx = x + i * s * 0.13;
      ctx.moveTo(cx, y + s * 0.4);
      ctx.lineTo(cx + s * 0.05, y + s * 0.5);
      ctx.lineTo(cx, y + s * 0.62);
      ctx.lineTo(cx - s * 0.05, y + s * 0.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fff3a8';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(x + i * s * 0.2, y + s * 0.25, s * 0.03, s * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'throne') {
    ctx.fillStyle = '#c77dff';
    ctx.beginPath();
    ctx.roundRect(x - s * 0.25, y - s * 0.8, s * 0.5, s * 0.55, s * 0.2);
    ctx.fill();
    // crown on top
    ctx.fillStyle = '#ffcc3d';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.14, y - s * 0.78);
    ctx.lineTo(x - s * 0.14, y - s * 0.92);
    ctx.lineTo(x - s * 0.07, y - s * 0.84);
    ctx.lineTo(x, y - s * 0.95);
    ctx.lineTo(x + s * 0.07, y - s * 0.84);
    ctx.lineTo(x + s * 0.14, y - s * 0.92);
    ctx.lineTo(x + s * 0.14, y - s * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff8fc0';
    ctx.beginPath();
    ctx.roundRect(x - s * 0.3, y - s * 0.34, s * 0.6, s * 0.16, s * 0.06);
    ctx.fill();
    ctx.fillStyle = '#ffcc3d';
    ctx.fillRect(x - s * 0.27, y - s * 0.18, s * 0.06, s * 0.18);
    ctx.fillRect(x + s * 0.21, y - s * 0.18, s * 0.06, s * 0.18);
  } else if (id === 'piano') {
    ctx.fillStyle = '#ff8fc0';
    ctx.beginPath();
    ctx.roundRect(x - s * 0.42, y - s * 0.62, s * 0.84, s * 0.4, s * 0.06);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - s * 0.38, y - s * 0.3, s * 0.76, s * 0.1);
    ctx.fillStyle = '#5a2a45';
    for (let i = 0; i < 9; i++) {
      if (i % 3 === 2) continue;
      ctx.fillRect(x - s * 0.33 + i * s * 0.085, y - s * 0.3, s * 0.035, s * 0.06);
    }
    ctx.fillStyle = '#e2679f';
    ctx.fillRect(x - s * 0.38, y - s * 0.2, s * 0.05, s * 0.2);
    ctx.fillRect(x + s * 0.33, y - s * 0.2, s * 0.05, s * 0.2);
    ctx.fillStyle = '#7a2b55';
    ctx.font = `bold ${Math.round(s * 0.18)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('♪', x - s * 0.15, y - s * 0.4);
    ctx.fillText('♫', x + s * 0.15, y - s * 0.45);
  } else if (id === 'castle') {
    ctx.fillStyle = '#ffd3e6';
    ctx.fillRect(x - s * 0.3, y - s * 0.5, s * 0.6, s * 0.5);
    ctx.fillStyle = '#ffb3d1';
    ctx.fillRect(x - s * 0.42, y - s * 0.7, s * 0.18, s * 0.7);
    ctx.fillRect(x + s * 0.24, y - s * 0.7, s * 0.18, s * 0.7);
    ctx.fillStyle = '#c77dff';
    for (const tx of [-0.33, 0.33]) {
      ctx.beginPath();
      ctx.moveTo(x + (tx - 0.12) * s, y - s * 0.7);
      ctx.lineTo(x + tx * s, y - s * 0.95);
      ctx.lineTo(x + (tx + 0.12) * s, y - s * 0.7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#7a2b55';
    ctx.beginPath();
    ctx.arc(x, y - s * 0.16, s * 0.12, Math.PI, 0);
    ctx.lineTo(x + s * 0.12, y);
    ctx.lineTo(x - s * 0.12, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff5f9e';
    ctx.beginPath();
    ctx.moveTo(x + s * 0.33, y - s * 0.95);
    ctx.lineTo(x + s * 0.33, y - s * 1.08);
    ctx.lineTo(x + s * 0.45, y - s * 1.02);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'lollipop') {
    for (const [dx, h, c] of [[-0.18, 0.75, '#ff6fa8'], [0.15, 0.6, '#69c0ff'], [0, 0.9, '#ffd84d']]) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + dx * s - s * 0.02, y - h * s, s * 0.04, h * s);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + dx * s, y - h * s, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = s * 0.03;
      ctx.beginPath();
      ctx.arc(x + dx * s, y - h * s, s * 0.08, 0, Math.PI * 1.5);
      ctx.stroke();
    }
  } else if (id === 'snowglobe') {
    ctx.fillStyle = '#c77dff';
    ctx.beginPath();
    ctx.roundRect(x - s * 0.3, y - s * 0.2, s * 0.6, s * 0.2, s * 0.05);
    ctx.fill();
    ctx.fillStyle = 'rgba(200, 235, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y - s * 0.5, s * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e9e5b';
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.68);
    ctx.lineTo(x + s * 0.12, y - s * 0.3);
    ctx.lineTo(x - s * 0.12, y - s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy] of [[-0.18, -0.6], [0.15, -0.65], [-0.05, -0.75], [0.2, -0.42], [-0.2, -0.38]]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, s * 0.025, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'pumpkin') {
    ctx.fillStyle = '#ff9f43';
    for (const dx of [-0.22, 0.22, 0]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y - s * 0.25, s * 0.24, s * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5c3a1e';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.3, s * 0.3, s * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#69a84f';
    ctx.fillRect(x - s * 0.03, y - s * 0.58, s * 0.06, s * 0.1);
  } else if (SHOP_FURNITURE[id]) {
    drawCustomFurniture(ctx, SHOP_FURNITURE[id], x, y, s);
  } else if (id === 'meebed') {
    // a pink bed with a heart headboard
    ctx.fillStyle = '#ff8fc0';
    ctx.beginPath();
    ctx.roundRect(x - s * 0.5, y - s * 0.62, s * 0.14, s * 0.62, s * 0.05);
    ctx.fill();
    drawHeartShape(ctx, x - s * 0.43, y - s * 0.62, s * 0.09, '#ffffff');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x - s * 0.4, y - s * 0.34, s * 0.88, s * 0.2, s * 0.05);
    ctx.fill();
    ctx.fillStyle = '#ffd3e6';
    ctx.beginPath();
    ctx.roundRect(x - s * 0.18, y - s * 0.38, s * 0.66, s * 0.18, s * 0.06);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x - s * 0.28, y - s * 0.39, s * 0.1, s * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2679f';
    ctx.fillRect(x - s * 0.4, y - s * 0.14, s * 0.88, s * 0.06);
    ctx.fillRect(x - s * 0.4, y - s * 0.1, s * 0.05, s * 0.1);
    ctx.fillRect(x + s * 0.43, y - s * 0.1, s * 0.05, s * 0.1);
  } else if (id === 'mirror') {
    ctx.fillStyle = '#ffcc3d';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.5, s * 0.25, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8efff';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.5, s * 0.19, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.08, y - s * 0.68);
    ctx.lineTo(x - s * 0.13, y - s * 0.55);
    ctx.stroke();
  } else if (id === 'dresser') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x - s * 0.36, y - s * 0.6, s * 0.72, s * 0.56, s * 0.04);
    ctx.fill();
    ctx.strokeStyle = '#f0b6cf';
    ctx.lineWidth = s * 0.02;
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const dy = y - s * 0.55 + i * s * 0.17;
      ctx.strokeRect(x - s * 0.3, dy, s * 0.6, s * 0.14);
      ctx.fillStyle = '#ff6fa8';
      ctx.beginPath();
      ctx.arc(x, dy + s * 0.07, s * 0.025, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f0b6cf';
    ctx.fillRect(x - s * 0.32, y - s * 0.04, s * 0.06, s * 0.04);
    ctx.fillRect(x + s * 0.26, y - s * 0.04, s * 0.06, s * 0.04);
  } else if (id === 'lamp') {
    ctx.fillStyle = '#c9a8ef';
    ctx.fillRect(x - s * 0.02, y - s * 0.6, s * 0.04, s * 0.6);
    ctx.fillRect(x - s * 0.12, y - s * 0.03, s * 0.24, s * 0.03);
    // a star-shaped shade
    ctx.fillStyle = '#ffd84d';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s * 0.2 : s * 0.09;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * r, y - s * 0.72 + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else if (id === 'tree') {
    ctx.fillStyle = '#c8a27a';
    ctx.fillRect(x - s * 0.05, y - s * 1.1, s * 0.1, s * 1.1);
    ctx.fillStyle = '#e9d3b8';
    for (const [dx, dy, w] of [[-0.12, -0.05, 0.5], [0.1, -0.55, 0.4], [-0.08, -1.1, 0.42]]) {
      ctx.beginPath();
      ctx.roundRect(x + dx * s - (w * s) / 2, y + dy * s - s * 0.08, w * s, s * 0.08, s * 0.03);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawHeartShape(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.6, y - r * 1.2, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.4, y - r * 0.2, x, y + r * 0.9);
  ctx.fill();
}

// The room: walls, floor, the bought decorations and the cats.
// ---- Mee using her furniture ----
// What each kind of furniture is for, and where Mee goes on it
// (in units of the furniture's size, from its bottom middle).
const USES = {
  meebed: { kind: 'sleep', top: 0.38, head: -0.3, right: 0.48, blanket: '#ffd3e6', mee: 0.62 },
  bed: { kind: 'sleep', top: 0.34, head: -0.42, right: 0.54, mee: 1.0 },
  sofa: { kind: 'sit', top: 0.34, mee: 0.85 },
  armchair: { kind: 'sit', top: 0.38, mee: 1.0 },
  chair: { kind: 'sit', top: 0.38, mee: 1.0 },
  throne: { kind: 'sit', top: 0.3, mee: 1.0 },
  beanbag: { kind: 'sit', top: 0.42, mee: 1.0 },
  bathtub: { kind: 'bath', top: 0.42, mee: 0.95 },
};
const USE_WORDS = { sleep: 'Zzz...', sit: 'Ahh, comfy!', bath: 'Splish splash!' };

// Mee in the room: where she is and what she is doing (kept between frames).
const roomMee = { x: null, mode: 'idle', target: null, goal: 0, until: 0, last: 0, face: 1 };
let lastSpots = [];

// Every piece of furniture Mee can use, with its place in the room.
function usableSpots(save, x, y, w, h, floorY) {
  const spots = [];
  const add = (key, use, ax, ay, s, colour) => {
    if (!use) return;
    spots.push({ key, ...use, ax, ay, s, colour,
      box: { x: ax - s * 0.55, y: ay - s * (use.kind === 'sleep' ? 0.7 : 0.85), w: s * 1.1, h: s * (use.kind === 'sleep' ? 0.75 : 0.9) } });
  };
  const has = (id) => save.decor.includes(id);
  const at = placeAt(save, x, w);
  if (has('meebed')) add('meebed', USES.meebed, at('meebed', 0.2), floorY + 42, 170);
  if (has('sofa')) add('sofa', USES.sofa, at('sofa', 0.36), floorY + 34, 120, swatch('purple').css);
  if (has('armchair')) add('armchair', USES.armchair, at('armchair', 0.76), floorY + 34, 90, swatch('mint').css);
  if (has('throne')) add('throne', USES.throne, at('throne', 0.57), floorY + 26, 90);
  if (has('bathtub')) add('bathtub', USES.bathtub, at('bathtub', 0.62), y + h - 4, 100);
  (save.myDecor || []).forEach((design, i) => {
    const [fx, row] = mySpot(i);
    const big = design.shape === 'shelf' || design.shape === 'lamp' ? 100 : 84;
    const fy = row === 'front' ? y + h - 4 : floorY + 24;
    add(design.id || `my${i}`, USES[design.shape], at(design.id || `my${i}`, fx), fy, row === 'front' ? big : big * 0.85, swatch(design.color).css);
  });
  lastSpots = spots;
  return spots;
}

// For clicks: the furniture Mee can use, as boxes on the screen.
export function roomFurnitureSpots() {
  return lastSpots.map((sp) => ({ ...sp.box, key: sp.key }));
}

// Send Mee to use one piece of furniture.
// Where each thing stands: the player can move things left and right.
// save.decorPos[id] is a part of the room's width (0 = left, 1 = right).
function placeAt(save, x, w) {
  return (id, fx) => x + w * ((save.decorPos || {})[id] ?? fx);
}

// Moving furniture: pick a thing up, then click where it should go.
export const mover = { on: false, picked: null, boxes: [], room: null };

export function moveClick(save, cx, cy) {
  const r = mover.room;
  if (!r || cx < r.x || cx > r.x + r.w || cy < r.y || cy > r.y + r.h) return false;
  if (mover.picked) {
    save.decorPos = { ...(save.decorPos || {}), [mover.picked]: Math.min(0.96, Math.max(0.04, (cx - r.x) / r.w)) };
    mover.picked = null;
    return 'moved';
  }
  // front things first (they are drawn last)
  const hit = [...mover.boxes].reverse().find((b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h);
  mover.picked = hit ? hit.id : null;
  return hit ? 'picked' : 'nothing';
}

// Is Mee sleeping, sitting or in the bath? Then the Get up button shows.
export function meeIsBusy() {
  return roomMee.mode === 'use' || roomMee.mode === 'walk';
}
export function meeGetUp() {
  if (!meeIsBusy()) return;
  roomMee.mode = 'idle';
  roomMee.target = null;
  roomMee.until = 0;
}

export function sendMeeTo(key) {
  roomMee.mode = 'walk';
  roomMee.target = key;
}

// Give Mee a treat to eat or drink (toys are kept in save.holding instead).
export function giveMeeTreat(id) {
  roomMee.mode = 'treat';
  roomMee.treat = id;
  roomMee.until = -1; // starts on the next frame
}

// Mee eating or drinking: the treat gets smaller bite by bite (or the cup
// tips up), then she says "Yummy!" with little hearts.
function drawMeeTreat(ctx, sheet, m, groundY, time) {
  const prop = propById(m.treat);
  if (m.until < 0) m.until = time + 4.5;
  const left = m.until - time;
  const done = left < 1.2; // the last bit: finished, with hearts
  const t = Math.min(1, (4.5 - left) / 3.3); // 0 to 1 while eating
  const frame = !done && Math.floor(time * 4) % 2 ? 1 : 0; // chewing (blinks)
  drawSprite(ctx, sheet, done ? 'jump' : 'idle_down', done ? Math.floor(time * 8) % 4 : frame, m.x, groundY, 120);
  const fx = m.x + 16;
  const fy = groundY - 50;
  if (!done) {
    if (prop.use === 'drink') {
      ctx.save();
      ctx.translate(fx - 4, fy + 4);
      ctx.rotate(-0.3 - Math.sin(time * 4) * 0.12);
      drawProp(ctx, prop.id, 0, 0, 40);
      ctx.restore();
    } else {
      // bites: the treat shrinks, with crumbs falling
      drawProp(ctx, prop.id, fx, fy + 4, 42 * (1 - t * 0.7));
      ctx.fillStyle = '#e8b27a';
      for (let i = 0; i < 3; i++) {
        const c = (time * 1.5 + i / 3) % 1;
        ctx.globalAlpha = 1 - c;
        ctx.fillRect(fx - 6 + i * 6, fy + 16 + c * 40, 3, 3);
      }
      ctx.globalAlpha = 1;
    }
  } else {
    ctx.fillStyle = '#ff5f9e';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const c = (time * 0.8 + i / 3) % 1;
      ctx.globalAlpha = 1 - c;
      ctx.fillText('❤', m.x - 24 + i * 24, groundY - 100 - c * 30);
    }
    ctx.globalAlpha = 1;
  }
  // what Mee says
  const words = done ? 'Yummy!' : prop.use === 'drink' ? 'Slurp slurp!' : 'Nom nom!';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const bw = ctx.measureText(words).width + 16;
  const by = groundY - 128;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.roundRect(m.x - bw / 2, by - 11, bw, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#7a2b55';
  ctx.fillText(words, m.x, by);
  ctx.textAlign = 'left';
}

function drawRoomMee(ctx, x, y, w, h, save, time, spots) {
  const m = roomMee;
  const dt = Math.min(0.1, Math.max(0, time - m.last));
  m.last = time;
  if (m.x === null) m.x = x + w * 0.5;
  m.x = Math.min(x + w - 30, Math.max(x + 30, m.x));
  const sheet = meeSheetFor(save.wearing);
  const groundY = y + h - 20;
  let spot = spots.find((sp) => sp.key === m.target);
  if ((m.mode === 'walk' || m.mode === 'use') && !spot) m.mode = 'idle';
  const toy = propById(save.holding) ? save.holding : null;

  if (m.mode === 'treat') {
    if (m.until >= 0 && time > m.until) {
      m.mode = 'idle';
      m.until = time + 1;
    } else {
      return drawMeeTreat(ctx, sheet, m, groundY, time);
    }
  }

  if (m.mode === 'use') {
    if (time > m.until) {
      m.mode = 'idle';
      m.until = time + 1.5;
    } else {
      return drawMeeUsing(ctx, sheet, spot, time);
    }
  }
  // choose what to do next
  if (m.mode === 'idle' && time > m.until) {
    // she only uses furniture when you click it; otherwise she strolls
    m.mode = 'stroll';
    m.goal = x + 40 + Math.random() * (w - 80);
  }
  const goal = m.mode === 'walk' && spot ? spot.ax : m.mode === 'stroll' ? m.goal : m.x;
  const gap = goal - m.x;
  if (Math.abs(gap) > 3) {
    m.face = gap > 0 ? 1 : -1;
    m.x += Math.sign(gap) * Math.min(Math.abs(gap), 90 * dt);
    const anim = m.face > 0 ? 'walk_right' : 'walk_left';
    if (toy && m.face < 0) drawHeldProp(ctx, toy, m.x, groundY, 75, m.face, time);
    drawSprite(ctx, sheet, anim, frameAt(sheet, anim, time), m.x, groundY, 120);
    if (toy && m.face > 0) drawHeldProp(ctx, toy, m.x, groundY, 75, m.face, time);
    return;
  }
  if (m.mode === 'walk') {
    // she stays until you press Get up
    m.mode = 'use';
    m.until = Infinity;
    return drawMeeUsing(ctx, sheet, spot, time);
  }
  if (m.mode === 'stroll') {
    m.mode = 'idle';
    m.until = time + 1 + Math.random() * 2;
  }
  drawSprite(ctx, sheet, 'idle_down', time % 3 > 2.85 ? 1 : 0, m.x, groundY, 120);
  if (toy) drawHeldProp(ctx, toy, m.x, groundY, 75, 1, time);
}

// A cat having a nap: curled up low, breathing slowly, with little z's.
// Where each cat's eyes are (in parts of the picture size, from its bottom
// middle), and the fur colour around them, so we can close the eyes.
const CAT_EYES = [[-0.1, -0.417], [0.088, -0.417]];
const furCache = {};
function furNearEyes(kind) {
  if (furCache[kind]) return furCache[kind];
  const S = 96;
  const c = document.createElement('canvas');
  c.width = S * 2;
  c.height = S * 2;
  const g = c.getContext('2d');
  drawSprite(g, `cat_${kind}`, 'idle', 0, S, S * 1.5, S);
  furCache[kind] = CAT_EYES.map(([dx, dy]) => {
    const d = g.getImageData(Math.round(S + dx * S), Math.round(S * 1.5 + dy * S - S * 0.075), 1, 1).data;
    return `rgb(${d[0]}, ${d[1]}, ${d[2]})`;
  });
  return furCache[kind];
}

function drawSleepingCat(ctx, kind, cx, bottom, time) {
  const breathe = 1 + Math.sin(time * 2) * 0.03;
  const S = 96;
  ctx.save();
  ctx.translate(cx, bottom);
  ctx.scale(1.08, 0.72 * breathe); // curled up: lower and a bit wider
  drawSprite(ctx, `cat_${kind}`, 'idle', 0, 0, 0, S);
  // closed eyes: fur over the open eyes, then a sleepy curve
  const fur = furNearEyes(kind);
  CAT_EYES.forEach(([dx, dy], i) => {
    ctx.fillStyle = fur[i];
    ctx.beginPath();
    ctx.ellipse(dx * S, dy * S, S * 0.062, S * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a2340';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(dx * S, dy * S - S * 0.01, S * 0.04, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  });
  ctx.restore();
  ctx.fillStyle = '#7a6ad8';
  ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.5 + i / 3) % 1;
    ctx.globalAlpha = 1 - t;
    ctx.font = `bold ${10 + i * 3}px "Trebuchet MS", sans-serif`;
    ctx.fillText('z', cx + 18 + t * 14 + i * 4, bottom - 52 - t * 30);
  }
  ctx.globalAlpha = 1;
}

// Mee sleeping, sitting or in the bath.
function drawMeeUsing(ctx, sheet, sp, time) {
  const s = sp.s;
  const ms = Math.min(120, s * sp.mee);
  const topY = sp.ay - s * sp.top;
  ctx.save();
  if (sp.kind === 'sleep') {
    // lying down, head on the pillow, under the blanket
    const cx = sp.ax + s * sp.head + ms * 0.4;
    const cy = topY - ms * 0.1;
    drawSpriteCentered(ctx, sheet, 'idle_down', 0, cx, cy, ms, -Math.PI / 2);
    // eyes closed: skin over her open eyes, then a sleepy curve for each
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 2);
    for (const ex of [-0.063, 0.055]) {
      ctx.fillStyle = '#ffdcc6';
      ctx.beginPath();
      ctx.ellipse(ex * ms, -0.101 * ms, ms * 0.032, ms * 0.04, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4a2340';
      ctx.lineWidth = Math.max(1.5, ms * 0.012);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex * ms, -0.11 * ms, ms * 0.024, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = sp.blanket || sp.colour || '#ffd3e6';
    ctx.beginPath();
    ctx.roundRect(cx + ms * 0.04, cy - ms * 0.17, sp.ax + s * sp.right - (cx + ms * 0.04), ms * 0.32, ms * 0.08);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(cx + ms * 0.04, cy - ms * 0.17 + ms * 0.05, sp.ax + s * sp.right - (cx + ms * 0.04), ms * 0.03);
    // Zzz floating up
    ctx.fillStyle = '#7a6ad8';
    ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const t = (time * 0.6 + i / 3) % 1;
      ctx.globalAlpha = 1 - t;
      ctx.font = `bold ${12 + i * 4}px "Trebuchet MS", sans-serif`;
      ctx.fillText('z', cx - ms * 0.3 + t * 20 + i * 6, cy - ms * 0.25 - t * 40);
    }
    ctx.globalAlpha = 1;
  } else {
    // sitting or bathing: only the top of Mee shows above the seat or the tub
    const sink = sp.kind === 'bath' ? 0.24 : 0.16;
    const bob = sp.kind === 'bath' ? Math.sin(time * 2) * 1.5 : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sp.ax - ms, topY - ms * 1.2, ms * 2, ms * 1.2 + (sp.kind === 'bath' ? 2 : ms * 0.04));
    ctx.clip();
    drawSprite(ctx, sheet, 'idle_down', time % 3 > 2.85 ? 1 : 0, sp.ax, topY + ms * sink + bob, ms);
    ctx.restore();
    if (sp.kind === 'bath') {
      // bubbles all along the top of the water, and some floating up
      ctx.fillStyle = '#ffffff';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(sp.ax + i * s * 0.07, topY + Math.sin(time * 3 + i) * 1.5, s * (0.05 + (i % 2 ? 0.015 : 0)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(120, 190, 255, 0.8)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const t = (time * 0.5 + i / 4) % 1;
        ctx.globalAlpha = 1 - t;
        ctx.beginPath();
        ctx.arc(sp.ax + (i - 1.5) * s * 0.15 + Math.sin(time + i) * 4, topY - t * 60, 3 + i, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  // what Mee says
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const words = USE_WORDS[sp.kind];
  const bw = ctx.measureText(words).width + 16;
  const by = Math.max(sp.box.y - 6, topY - ms * 1.05);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.roundRect(sp.ax - bw / 2, by - 11, bw, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#7a2b55';
  ctx.fillText(words, sp.ax, by);
  ctx.restore();
}

export function drawRoom(ctx, x, y, w, h, save, time) {
  const has = (id) => save.decor.includes(id);
  const at = placeAt(save, x, w);
  const boxes = [];
  const box = (id, cx, bottom, s) => boxes.push({ id, x: cx - s * 0.45, y: bottom - s * 0.9, w: s * 0.9, h: s * 0.9, cx });
  const hueOf = (id) => (save.decorHue || {})[id] || 0; // Super Mee colours
  const floorY = y + h * 0.62;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.clip();
  // wall (the player's own wallpaper, if she made one)
  if (save.wallpaper) {
    drawWallpaper(ctx, save.wallpaper, x, y, w, floorY - y, time);
  } else {
    ctx.fillStyle = '#fff1d6';
    ctx.fillRect(x, y, w, floorY - y);
  }
  if (has('hearts')) {
    if (hueOf('hearts')) ctx.filter = `hue-rotate(${hueOf('hearts')}deg)`;
    for (let iy = 0; iy < 4; iy++) {
      if (hueOf('hearts') === 'rainbow') ctx.filter = `hue-rotate(${iy * 90}deg)`; // a colour for each row
      for (let ix = 0; ix < 14; ix++) {
        drawHeartShape(ctx, x + 25 + ix * 50 + (iy % 2) * 25, y + 22 + iy * 34, 7, '#ffc2da');
      }
    }
  }
  ctx.filter = 'none';
  // floor
  ctx.fillStyle = '#e8c39a';
  ctx.fillRect(x, floorY, w, y + h - floorY);
  ctx.strokeStyle = '#d6ab7e';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x, floorY + i * ((y + h - floorY) / 4));
    ctx.lineTo(x + w, floorY + i * ((y + h - floorY) / 4));
    ctx.stroke();
  }

  // decorations, each in its own spot (back ones first).
  // Each one also leaves a box, so it can be picked up and moved.
  const drawDecor = (c, id, px, py, size, hue) => {
    drawDecorPicture(c, id, px, py, size, hue);
    if (id !== 'fish' || !has('dresser')) box(id, px, py, size);
  };
  if (has('rainbow')) drawDecor(ctx, 'rainbow', at('rainbow', 0.17), floorY - 30, 150, hueOf('rainbow'));
  if (has('window')) drawDecor(ctx, 'window', at('window', 0.5), floorY - 30, 140, hueOf('window'));
  if (has('mirror')) drawDecor(ctx, 'mirror', at('mirror', 0.33), floorY - 18, 110, hueOf('mirror'));
  if (has('rug')) drawDecor(ctx, 'rug', at('rug', 0.5), y + h - 16, 300, hueOf('rug'));
  if (has('tree')) drawDecor(ctx, 'tree', at('tree', 0.05), floorY + 40, 150, hueOf('tree'));
  if (has('meebed')) drawDecor(ctx, 'meebed', at('meebed', 0.2), floorY + 42, 170, hueOf('meebed'));
  if (has('dresser')) drawDecor(ctx, 'dresser', at('dresser', 0.68), floorY + 12, 110, hueOf('dresser'));
  if (has('fish')) {
    if (has('dresser')) drawDecor(ctx, 'fish', at('dresser', 0.68), floorY + 12 - 110 * 0.6, 70, hueOf('fish'));
    else drawDecor(ctx, 'fish', at('fish', 0.78), floorY + 10, 90, hueOf('fish'));
  }
  if (has('sofa')) drawDecor(ctx, 'sofa', at('sofa', 0.36), floorY + 34, 120, hueOf('sofa'));
  if (has('armchair')) drawDecor(ctx, 'armchair', at('armchair', 0.76), floorY + 34, 90, hueOf('armchair'));
  if (has('bathtub')) drawDecor(ctx, 'bathtub', at('bathtub', 0.62), y + h - 4, 100, hueOf('bathtub'));
  if (has('lamp')) drawDecor(ctx, 'lamp', at('lamp', 0.84), floorY + 20, 120, hueOf('lamp'));
  if (has('plant')) drawDecor(ctx, 'plant', at('plant', 0.94), floorY + 30, 100, hueOf('plant'));
  if (has('bed')) drawDecor(ctx, 'bed', at('bed', 0.4), y + h - 14, 120, hueOf('bed'));
  if (has('yarn')) drawDecor(ctx, 'yarn', at('yarn', 0.6), y + h - 12, 60, hueOf('yarn'));
  // Super Mee things
  if (has('chandelier')) drawDecor(ctx, 'chandelier', at('chandelier', 0.82), y, 90, hueOf('chandelier'));
  if (has('piano')) drawDecor(ctx, 'piano', at('piano', 0.45), floorY + 6, 100, hueOf('piano'));
  if (has('throne')) drawDecor(ctx, 'throne', at('throne', 0.57), floorY + 26, 90, hueOf('throne'));
  if (has('castle')) drawDecor(ctx, 'castle', at('castle', 0.28), y + h - 4, 90, hueOf('castle'));
  if (has('lollipop')) drawDecor(ctx, 'lollipop', at('lollipop', 0.08), y + h - 4, 80, hueOf('lollipop'));
  if (has('snowglobe')) drawDecor(ctx, 'snowglobe', at('snowglobe', 0.76), y + h - 6, 50, hueOf('snowglobe'));
  if (has('pumpkin')) drawDecor(ctx, 'pumpkin', at('pumpkin', 0.9), y + h - 4, 70, hueOf('pumpkin'));

  // furniture the player designed
  (save.myDecor || []).forEach((design, i) => {
    const [fx, row] = mySpot(i);
    const big = design.shape === 'shelf' || design.shape === 'lamp' ? 100 : 84;
    const fy = row === 'front' ? y + h - 4 : floorY + 24;
    const size = row === 'front' ? big : big * 0.85;
    drawCustomFurniture(ctx, design, at(design.id || `my${i}`, fx), fy, size, time);
    box(design.id || `my${i}`, at(design.id || `my${i}`, fx), fy, size);
  });

  // the cats: one of each kind that lives here, with how many
  const kinds = Object.keys(CAT_NAMES).filter((k) => save.pets[k] > 0);
  if (kinds.length === 0) {
    ctx.fillStyle = '#7a2b55';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x + w / 2 - 230, y + 6, 460, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#7a2b55';
    ctx.fillText('Rescue cats in the mazes and they will live here with Mee!', x + w / 2, y + 17);
  }
  // when Mee goes to sleep in a bed, the cats curl up and sleep too
  const spots = usableSpots(save, x, y, w, h, floorY);
  const meeSpot = spots.find((sp) => sp.key === roomMee.target);
  const catsAsleep = roomMee.mode === 'use' && time <= roomMee.until && meeSpot && meeSpot.kind === 'sleep';
  if (catsAsleep && !roomMee.napStart) roomMee.napStart = time;
  if (!catsAsleep) roomMee.napStart = 0;
  kinds.forEach((kind, i) => {
    const slot = (i + 0.5) / kinds.length;
    // asleep: they stop where they were when Mee lay down
    const wander = Math.sin((catsAsleep ? roomMee.napStart : time) * 0.6 + i * 2) * 30;
    const cx = x + w * (0.12 + slot * 0.76) + wander;
    const bottom = y + h - 26 - (i % 2) * 22;
    ctx.save();
    if (mover.on) ctx.globalAlpha = 0.35; // see-through while moving furniture
    if (spritesReady() && catsAsleep) {
      drawSleepingCat(ctx, kind, cx, bottom, time + i * 0.7);
    } else if (spritesReady()) {
      const anim = Math.sin(time * 0.9 + i) > 0.6 ? 'happy' : 'idle';
      drawSprite(ctx, `cat_${kind}`, anim, frameAt(`cat_${kind}`, anim, time + i), cx, bottom, 96);
    }
    ctx.fillStyle = '#7a2b55';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${CAT_NAMES[kind]} ×${save.pets[kind]}`, cx, bottom + 12);
    ctx.restore();
  });
  // Mee walks around her house, in the outfit she is wearing. Click a bed,
  // bath or chair and she uses it: sleeps, bathes or sits.
  if (spritesReady() && !mover.on) drawRoomMee(ctx, x, y, w, h, save, time, spots);
  mover.boxes = boxes;
  mover.room = { x, y, w, h };
  if (mover.on) {
    // dashed boxes round everything you can move; the picked one glows
    for (const b of boxes) {
      const picked = b.id === mover.picked;
      ctx.save();
      ctx.setLineDash(picked ? [] : [6, 4]);
      ctx.strokeStyle = picked ? '#ff3d8b' : 'rgba(122, 43, 85, 0.55)';
      ctx.lineWidth = picked ? 4 : 2;
      if (picked) {
        ctx.fillStyle = `rgba(255, 111, 168, ${0.18 + 0.1 * Math.sin(time * 6)})`;
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.restore();
    }
  }
  ctx.textAlign = 'left';
  ctx.restore();
}
