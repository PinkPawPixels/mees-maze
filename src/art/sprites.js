// Loads the sprite sheets from assets/sprites/ and draws single frames.
// If the pictures can't be loaded, the game keeps using the simple
// shapes from draw.js, so it always works.

const SPRITE_FOLDER = 'assets/sprites/';

let atlas = null;          // the contents of sprites.json
const images = {};         // sheet name -> loaded <img>
let ready = false;
let problem = null;        // what went wrong, if the pictures didn't load

// Loads one picture, trying a second time if the first try fails.
function loadImage(src, triesLeft = 2) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      if (triesLeft > 1) loadImage(`${src}?retry=${Date.now()}`, triesLeft - 1).then(resolve, reject);
      else reject(new Error(`could not load ${src}`));
    };
    img.src = src;
  });
}

export async function loadSprites() {
  try {
    const response = await fetch(SPRITE_FOLDER + 'sprites.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`sprites.json: ${response.status}`);
    atlas = await response.json();
    await Promise.all(
      Object.entries(atlas.sheets).map(async ([name, sheet]) => {
        images[name] = await loadImage(SPRITE_FOLDER + sheet.file);
      }),
    );
    ready = true;
  } catch (error) {
    console.warn('Sprites could not be loaded, using simple shapes instead.', error);
    problem = error.message;
    ready = false;
  }
  return ready;
}

// Why the pictures didn't load (or null if they did).
export function spriteProblem() {
  return problem;
}

export function spritesReady() {
  return ready;
}

// Which frame of an animation to show after "time" seconds of playing it.
export function frameAt(sheet, anim, time) {
  const a = atlas.sheets[sheet].anims[anim];
  return Math.floor(time * a.fps) % a.frames;
}

export function frameCount(sheet, anim) {
  return atlas.sheets[sheet].anims[anim].frames;
}

// Draws one frame so the character stands on the tile:
// centred left-to-right, feet near the bottom of the tile.
//   cx        - centre of the tile on screen
//   bottomY   - bottom edge of the tile on screen
//   size      - how big to draw the 128 x 128 frame
export function drawSprite(ctx, sheet, anim, frame, cx, bottomY, size, options = {}) {
  const img = images[sheet];
  const a = atlas.sheets[sheet].anims[anim];
  if (!img || !a) return;
  const f = atlas.frameSize;
  const dx = cx - size / 2;
  const dy = bottomY - size * 0.92 + 2;
  ctx.save();
  if (options.alpha !== undefined) ctx.globalAlpha = options.alpha;
  ctx.drawImage(img, (frame % a.frames) * f, a.row * f, f, f, dx, dy, size, size);
  ctx.restore();
}

// Draws a frame centred on (cx, cy), turned by "angle" (used for fireballs).
export function drawSpriteCentered(ctx, sheet, anim, frame, cx, cy, size, angle = 0) {
  const img = images[sheet];
  const a = atlas.sheets[sheet].anims[anim];
  if (!img || !a) return;
  const f = atlas.frameSize;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.drawImage(img, (frame % a.frames) * f, a.row * f, f, f, -size / 2, -size / 2, size, size);
  ctx.restore();
}

// The loaded picture for a sheet (used to make recoloured copies).
export function sheetImage(sheet) {
  return images[sheet];
}

// Adds a copy of a sheet with a different picture, e.g. Mee in a blue dress.
export function addSheetVariant(baseSheet, newSheet, picture) {
  atlas.sheets[newSheet] = atlas.sheets[baseSheet];
  images[newSheet] = picture;
}

export function hasSheet(sheet) {
  return Boolean(images[sheet]);
}

// Draws a single-frame icon (cat, shirt, bag, heart, coin, star, water)
// centred on (cx, cy).
export function drawIcon(ctx, name, cx, cy, size) {
  if (!ready || !atlas.sheets.icons.anims[name]) return false;
  drawSpriteCentered(ctx, 'icons', name, 0, cx, cy, size);
  return true;
}
