// Mee's toy weapons. They are soft and silly: a bonk only makes monsters
// dizzy (like a spray does), then they wander off. Press X to swing.
import { propPicture } from './prop-art.js';

// hits: the squares a swing reaches, as steps forward (f) and sideways (s)
export const WEAPONS = [
  { id: 'foamsword', name: 'Foam Sword', price: 250, about: 'Bonks 1 square',
    hits: [[0, 0], [1, 0]] },
  { id: 'toyaxe', name: 'Toy Axe', price: 400, about: 'Wide chop',
    hits: [[0, 0], [1, 0], [1, -1], [1, 1]] },
  { id: 'bonkhammer', name: 'Bonk Hammer', price: 550, about: 'Bonks all around',
    hits: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] },
  { id: 'starstaff', name: 'Star Staff', price: 700, about: 'Stars fly 3 squares',
    hits: [[0, 0], [1, 0], [2, 0], [3, 0]], line: true },
];

export const SWING_TIME = 0.35;

export function weaponById(id) {
  return WEAPONS.find((w) => w.id === id) || null;
}

const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// The squares a swing reaches, from Mee's square, facing a direction.
// A straight-line weapon stops at the first wall.
export function swingTiles(weapon, tile, facing, maze) {
  const [dx, dy] = STEP[facing];
  const out = [];
  for (const [f, s] of weapon.hits) {
    const x = tile.x + dx * f - dy * s;
    const y = tile.y + dy * f + dx * s;
    if (maze.isWall(x, y)) {
      if (weapon.line) break;
      continue;
    }
    out.push({ x, y });
  }
  return out;
}

// The weapon picture at (x, y), turned by angle.
export function drawWeapon(ctx, id, x, y, size, angle = 0) {
  const pic = propPicture(id);
  if (!pic) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(pic, -size / 2, -size / 2, size, size);
  ctx.restore();
}

// Mee swinging: the weapon sweeps round in front of her with a swoosh.
//   (cx, cy) is Mee's middle on screen, t goes from 0 to 1.
export function drawSwing(ctx, weapon, cx, cy, T, facing, t, tiles, toScreen) {
  const base = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[facing];
  const all = weapon.id === 'bonkhammer';
  const sweep = all ? Math.PI * 2 : Math.PI * 0.9;
  const a = base - sweep / 2 + sweep * Math.min(1, t * 1.3);
  const reach = T * 0.75;
  // swoosh
  ctx.save();
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 * (1 - t)})`;
  ctx.lineWidth = T * 0.18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, reach, base - sweep / 2, a);
  ctx.stroke();
  ctx.strokeStyle = `rgba(127, 211, 255, ${0.6 * (1 - t)})`;
  ctx.lineWidth = T * 0.07;
  ctx.stroke();
  ctx.restore();
  // the weapon at the end of Mee's arm, pointing outwards
  drawWeapon(ctx, weapon.id, cx + Math.cos(a) * reach, cy + Math.sin(a) * reach, T * 1.3, a + Math.PI / 2);
  // Star Staff: stars fly out along the line
  if (weapon.line) {
    for (const tile of tiles.slice(1)) {
      const p = toScreen(tile);
      const k = Math.min(1, t * 2);
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.font = `${Math.round(T * 0.5)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⭐', cx + (p.x - cx) * k, cy + (p.y - cy) * k);
      ctx.restore();
    }
  }
}
