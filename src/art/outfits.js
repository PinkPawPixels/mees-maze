// Mee's outfits. Each outfit is Mee's pink dress (and matching shoes and
// bows) recoloured to a new colour. The recoloured pictures are made once,
// when the game starts.

import { sheetImage, addSheetVariant, hasSheet } from './sprites.js';

export const OUTFITS = [
  { id: 'pink',     name: 'Pretty Pink',    price: 0,    hue: null },
  { id: 'sky',      name: 'Sky Blue',       price: 150,  hue: 205 },
  { id: 'mint',     name: 'Minty Fresh',    price: 200,  hue: 155 },
  { id: 'lemon',    name: 'Lemon Drop',     price: 250,  hue: 48 },
  { id: 'lavender', name: 'Lavender Dream', price: 350,  hue: 270 },
  { id: 'sunset',   name: 'Sunset Orange',  price: 450,  hue: 22 },
  { id: 'cherry',   name: 'Cherry Red',     price: 600,  hue: 355 },
  { id: 'midnight', name: 'Midnight Star',  price: 900,  hue: 235, darker: true },
  // Special outfits: they come with the Super Mee Outfits plan.
  { id: 'rainbow',  name: 'Rainbow Magic',  price: 0, special: true, hue: 0, style: 'rainbow' },
  { id: 'gold',     name: 'Golden Star',    price: 0, special: true, hue: 44, style: 'gold' },
  { id: 'snow',     name: 'Snow Princess',  price: 0, special: true, hue: 200, style: 'snow' },
];

// Outfits the player designed in the Design Studio (saved in save.myOutfits).
let customOutfits = [];

export function outfitById(id) {
  return OUTFITS.find((o) => o.id === id) || customOutfits.find((o) => o.id === id) || OUTFITS[0];
}

// Colours to pick from in the Design Studio. css is for drawing; h, s and
// dl recolour Mee's dress (dl makes it lighter or darker).
export const SWATCHES = [
  { id: 'pink',   css: '#ff6fa8', h: 330, s: 0.85, dl: 0 },
  { id: 'red',    css: '#ff4d5e', h: 355, s: 0.85, dl: -0.04 },
  { id: 'orange', css: '#ff9f43', h: 26,  s: 0.92, dl: 0.02 },
  { id: 'yellow', css: '#ffd84d', h: 48,  s: 0.95, dl: 0.08 },
  { id: 'green',  css: '#5cc46b', h: 128, s: 0.55, dl: -0.04 },
  { id: 'mint',   css: '#6fe0c0', h: 162, s: 0.6,  dl: 0.06 },
  { id: 'sky',    css: '#5cc0ff', h: 202, s: 0.85, dl: 0.02 },
  { id: 'blue',   css: '#4d6fff', h: 228, s: 0.8,  dl: -0.08 },
  { id: 'purple', css: '#a66bff', h: 268, s: 0.7,  dl: 0 },
  { id: 'white',  css: '#ffffff', h: 330, s: 0.1,  mode: 'white' },
  { id: 'black',  css: '#3a3340', h: 280, s: 0.2,  mode: 'black' },
  { id: 'rainbow', css: '#ff6fa8', h: 0, s: 0.85, dl: 0, rainbow: true },
];

// A fill for a colour: rainbow colours become a rainbow gradient going
// from (x0, y0) to (x1, y1); the others are just their colour.
export function swatchFill(ctx, colour, x0, y0, x1, y1) {
  if (!colour.rainbow) return colour.css;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  ['#ff4d5e', '#ff9f43', '#ffd84d', '#5cc46b', '#5cc0ff', '#4d6fff', '#a66bff'].forEach((c, i) => g.addColorStop(i / 6, c));
  return g;
}
export const PATTERNS = ['plain', 'stripes', 'dots', 'checks', 'zigzag', 'rainbow', 'sparkle'];
export const PATTERN_NAMES = {
  plain: 'Plain', stripes: 'Stripes', dots: 'Dots', checks: 'Checks', zigzag: 'Zigzag', rainbow: 'Rainbow', sparkle: 'Sparkle',
};
export const EXTRAS = ['none', 'crown', 'halo', 'wings', 'cape', 'sparkles'];
export const EXTRA_NAMES = { none: 'None', crown: 'Crown', halo: 'Halo', wings: 'Wings', cape: 'Cape', sparkles: 'Sparkles' };

export function swatch(id) {
  return SWATCHES.find((c) => c.id === id) || SWATCHES[0];
}

// Makes (or remakes) the pictures for the player's own outfits.
export function setCustomOutfits(list) {
  customOutfits = list || [];
  for (const outfit of customOutfits) buildOutfitSheet(outfit);
}

// Mee can be a girl (dress) or a boy (t-shirt and shorts), with any
// hairstyle and hair colour. Outfits recolour whichever look was picked.
let hero = 'girl';
let hairStyle = null; // null: the usual style (bunches for the girl, spiky for the boy)
let hairColour = 'brown';
let look = 1; // goes up each time the look changes, so pictures get remade

export const HAIRSTYLES = ['bunches', 'ponytail', 'long', 'bob', 'curly', 'spiky'];
export const HAIRSTYLE_NAMES = {
  bunches: 'Bunches', ponytail: 'Ponytail', long: 'Long', bob: 'Bob', curly: 'Curly', spiky: 'Spiky',
};
// Hair colours: css is for the button; h, s and dl recolour the hair.
export const HAIR_COLOURS = [
  { id: 'brown',  css: '#5b2e1f' },
  { id: 'black',  css: '#2a2230', h: 270, s: 0.15, dl: -0.12 },
  { id: 'blonde', css: '#f2c94c', h: 44,  s: 0.8,  dl: 0.36 },
  { id: 'ginger', css: '#e0702c', h: 20,  s: 0.75, dl: 0.2 },
  { id: 'pink',   css: '#ff8fc8', h: 346, s: 0.75, dl: 0.38 },
  { id: 'blue',   css: '#4d8cff', h: 216, s: 0.75, dl: 0.24 },
  { id: 'purple', css: '#9b6bff', h: 266, s: 0.6,  dl: 0.22 },
  { id: 'silver', css: '#d6dbe6', h: 220, s: 0.12, dl: 0.48 },
  { id: 'rainbow', css: '#ff8fc8', h: 0, s: 0.8, dl: 0.3, rainbow: true },
];

function usualStyle() {
  return hero === 'boy' ? 'spiky' : 'bunches';
}
export function currentHairStyle() {
  return HAIRSTYLES.includes(hairStyle) ? hairStyle : usualStyle();
}
export function currentHairColour() {
  return hairColour;
}

// The picture sheet for the body and hairstyle (before any recolouring).
function bodySheet() {
  const style = currentHairStyle();
  let name;
  if (style === usualStyle()) name = hero === 'boy' ? 'mee_boy' : 'mee';
  else name = `mee_${hero}_${style}`;
  return hasSheet(name) ? name : hero === 'boy' && hasSheet('mee_boy') ? 'mee_boy' : 'mee';
}

export function getHero() {
  return hero;
}

// Change Mee's look: girl or boy, hairstyle and hair colour. Any left out
// stay the same. All the outfit pictures are remade when they are next used.
export function setLook({ hero: h = hero, hair = hairStyle, colour = hairColour } = {}) {
  hero = h === 'boy' ? 'boy' : 'girl';
  hairStyle = HAIRSTYLES.includes(hair) ? hair : null;
  hairColour = HAIR_COLOURS.some((c) => c.id === colour) ? colour : 'brown';
  original = null;
  look += 1;
  for (const outfit of customOutfits) buildOutfitSheet(outfit);
}
export function setHero(newHero) {
  setLook({ hero: newHero });
}

// The name to show for an outfit (a few have boy names).
const BOY_NAMES = { pink: 'Cool Blue', snow: 'Snow Prince', lavender: 'Lavender Cool' };
export function outfitName(outfit) {
  return (hero === 'boy' && BOY_NAMES[outfit.id]) || outfit.name;
}

// Which look each made picture was made for.
const madeFor = {};

// The sprite sheet name to draw Mee with for an outfit. Pictures are made
// the first time they are needed.
export function meeSheetFor(id) {
  const outfit = outfitById(id);
  const name = `mee_${outfit.id}`;
  if (madeFor[name] !== look) {
    if (outfit.hue === null) {
      // the free starting outfit: pink for the girl, Cool Blue for the boy
      if (hero === 'boy') buildOutfitSheet({ ...outfit, hue: 214, darker: true }, name);
      else buildOutfitSheet({ ...outfit, keep: true }, name);
    } else {
      buildOutfitSheet(outfit, name);
    }
  }
  return hasSheet(name) && madeFor[name] === look ? name : bodySheet();
}

// --- colour helpers ---

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function hslToRgb(h, s, l) {
  h /= 360;
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [channel(h + 1 / 3) * 255, channel(h) * 255, channel(h - 1 / 3) * 255];
}

// Is this pixel part of Mee's pink outfit? (Not her skin, blush or mouth.)
function isOutfitPink(h, s, l) {
  return h >= 322 && h <= 339 && s > 0.45 && l > 0.3 && l < 0.92;
}

// Mee's picture as pixels, read once and reused for every outfit.
let original = null;
function originalPixels() {
  if (original) return original;
  const base = sheetImage(bodySheet());
  if (!base) return null;
  const source = document.createElement('canvas');
  source.width = base.width;
  source.height = base.height;
  const sctx = source.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(base, 0, 0);
  original = sctx.getImageData(0, 0, source.width, source.height);
  recolourHair(original);
  return original;
}

// Is this pixel Mee's brown hair?
function isHair(h, s, l) {
  return (h <= 32 || h >= 356) && s > 0.18 && s < 0.8 && l > 0.1 && l < 0.48;
}

// Paints Mee's hair in the chosen colour.
function recolourHair(image) {
  const c = HAIR_COLOURS.find((x) => x.id === hairColour);
  if (!c || c.h === undefined) return;
  const px = image.data;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] === 0) continue;
    if (px[i] < px[i + 2]) continue; // quick skip: bluish, not brown
    const [h, s, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
    if (!isHair(h, s, l)) continue;
    // rainbow hair: the colour changes from the top of the head down
    const hue = c.rainbow ? (Math.floor(i / 4 / image.width) % 128) * 9 % 360 : c.h;
    const [r, g, b] = hslToRgb(hue, c.s, Math.max(0.06, Math.min(0.9, l + c.dl)));
    px[i] = r;
    px[i + 1] = g;
    px[i + 2] = b;
  }
}

// Pictures are now made when they are first needed (see meeSheetFor).
export function makeOutfitSheets() {}

// Is this spot of the dress part of the pattern (drawn in the second colour)?
// fx, fy are the pixel's place inside its 128 x 128 picture.
function inPattern(pattern, fx, fy) {
  if (pattern === 'stripes') return fy % 8 < 4;
  if (pattern === 'dots') return (fx % 8 - 4) ** 2 + (fy % 8 - 4) ** 2 < 5;
  if (pattern === 'checks') return ((fx >> 2) + (fy >> 2)) % 2 === 0;
  if (pattern === 'zigzag') return (fy + Math.abs((fx % 8) - 4)) % 8 < 3;
  return false;
}

function recolour(sw, l) {
  if (sw.mode === 'white') return [sw.h, 0.12, Math.min(0.97, 0.45 + l * 0.55)];
  if (sw.mode === 'black') return [sw.h, 0.25, l * 0.38];
  return [sw.h, sw.s, Math.max(0.05, Math.min(0.95, l + sw.dl))];
}

// Makes the recoloured sprite sheet for one outfit: Mee in that outfit.
// sheetName lets the Design Studio make a preview sheet.
export function buildOutfitSheet(outfit, sheetName = `mee_${outfit.id}`) {
  const original = originalPixels();
  if (!original) return;
  const frame = 128;
  {
    const copy = new ImageData(new Uint8ClampedArray(original.data), original.width, original.height);
    const px = copy.data;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] === 0) continue;
      if (px[i] < px[i + 1] || px[i + 2] < px[i + 1]) continue; // quick skip: not pink
      const [h, s, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
      if (!isOutfitPink(h, s, l) || outfit.keep) continue;
      let newH = outfit.hue;
      let newS = Math.min(1, s * 0.95);
      let newL = outfit.darker ? l * 0.6 : l;
      if (outfit.custom) {
        // the player's own design: two colours and a pattern
        const p = i / 4;
        const fx = (p % copy.width) % frame;
        const fy = Math.floor(p / copy.width) % frame;
        if (outfit.pattern === 'rainbow') {
          [newH, newS, newL] = [(fy * 10) % 360, 0.85, l];
        } else {
          const sw = swatch(inPattern(outfit.pattern, fx, fy) ? outfit.color2 : outfit.color);
          [newH, newS, newL] = sw.rainbow ? [(fy * 10) % 360, 0.85, l] : recolour(sw, l);
          if (outfit.pattern === 'sparkle' && (fx * 7 + fy * 13) % 29 === 0) [newS, newL] = [1, 0.96];
        }
      } else if (outfit.style === 'rainbow') {
        // rainbow stripes running down the dress
        const y = Math.floor(i / 4 / copy.width) % 128;
        newH = (y * 10) % 360;
        newS = 0.85;
      } else if (outfit.style === 'gold') {
        newS = 0.9;
        newL = Math.min(0.8, l * 1.05);
      } else if (outfit.style === 'snow') {
        newS = 0.35;
        newL = Math.min(0.95, 0.35 + l * 0.65);
      }
      const [r, g, b] = hslToRgb(newH, newS, newL);
      px[i] = r;
      px[i + 1] = g;
      px[i + 2] = b;
    }
    const canvas = document.createElement('canvas');
    canvas.width = copy.width;
    canvas.height = copy.height;
    canvas.getContext('2d').putImageData(copy, 0, 0);
    let picture = canvas;
    if (outfit.custom && outfit.extra && outfit.extra !== 'none') picture = addExtras(canvas, outfit, frame);
    addSheetVariant(bodySheet(), sheetName, picture);
    madeFor[sheetName] = look;
  }
}

// Draws a crown, halo, wings, cape or sparkles onto every picture of Mee.
// Wings and capes go behind her, the others in front.
function addExtras(dressed, outfit, frame) {
  const out = document.createElement('canvas');
  out.width = dressed.width;
  out.height = dressed.height;
  const ctx = out.getContext('2d');
  const pixels = dressed.getContext('2d').getImageData(0, 0, dressed.width, dressed.height).data;
  const colour2 = swatch(outfit.color2).css;
  const behind = outfit.extra === 'wings' || outfit.extra === 'cape';
  const spots = [];
  for (let row = 0; row < dressed.height / frame; row++) {
    for (let col = 0; col < dressed.width / frame; col++) {
      // find the top of Mee's head and the middle of it in this picture
      let top = -1;
      let sumX = 0;
      let count = 0;
      for (let fy = 0; fy < frame && (top < 0 || fy < top + 26); fy++) {
        for (let fx = 0; fx < frame; fx++) {
          const a = pixels[((row * frame + fy) * dressed.width + col * frame + fx) * 4 + 3];
          if (a > 60) {
            if (top < 0) top = fy;
            sumX += fx;
            count++;
          }
        }
      }
      if (top < 0) continue;
      spots.push({ x: col * frame + sumX / count, y: row * frame + top, row, col });
    }
  }
  if (!behind) ctx.drawImage(dressed, 0, 0);
  for (const { x, y } of spots) drawExtra(ctx, outfit.extra, x, y, colour2);
  if (behind) ctx.drawImage(dressed, 0, 0);
  return out;
}

function drawExtra(ctx, extra, x, top, colour2) {
  ctx.save();
  if (extra === 'crown') {
    const y = top + 10;
    ctx.fillStyle = '#ffcc3d';
    ctx.strokeStyle = '#c98a00';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 14, y);
    ctx.lineTo(x - 15, y - 12);
    ctx.lineTo(x - 7, y - 5);
    ctx.lineTo(x, y - 15);
    ctx.lineTo(x + 7, y - 5);
    ctx.lineTo(x + 15, y - 12);
    ctx.lineTo(x + 14, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff4f8b';
    ctx.beginPath();
    ctx.arc(x, y - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (extra === 'halo') {
    ctx.strokeStyle = '#ffd84d';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(x, top - 1, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (extra === 'wings') {
    ctx.fillStyle = colour2;
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x + side * 30, top + 52, 20, 13, side * -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x + side * 26, top + 70, 13, 9, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (extra === 'cape') {
    ctx.fillStyle = colour2;
    ctx.beginPath();
    ctx.moveTo(x - 20, top + 46);
    ctx.lineTo(x + 20, top + 46);
    ctx.lineTo(x + 34, top + 104);
    ctx.quadraticCurveTo(x, top + 112, x - 34, top + 104);
    ctx.closePath();
    ctx.fill();
  } else if (extra === 'sparkles') {
    ctx.fillStyle = '#ffd84d';
    for (const [dx, dy, r] of [[-30, 20, 5], [30, 34, 4], [-26, 70, 4], [32, 82, 5], [4, -4, 3]]) {
      const cx = x + dx;
      const cy = top + dy;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 2);
      ctx.lineTo(cx + r * 0.6, cy - r * 0.6);
      ctx.lineTo(cx + r * 2, cy);
      ctx.lineTo(cx + r * 0.6, cy + r * 0.6);
      ctx.lineTo(cx, cy + r * 2);
      ctx.lineTo(cx - r * 0.6, cy + r * 0.6);
      ctx.lineTo(cx - r * 2, cy);
      ctx.lineTo(cx - r * 0.6, cy - r * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}
