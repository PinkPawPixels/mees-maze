// Mee's water spray. It shoots up to SPRAY_RANGE tiles in the direction she
// faces and stops at walls. Monsters it hits shake dry and slow down.

export const SPRAY_RANGE = 3;

// Kinds of spray. Water is always there; the Super Mee Magic Spray plan
// adds bubbles, glitter and paint. Each does something fun to monsters:
//   water   - the monster shakes dry, then walks slowly
//   bubbles - the monster floats in a bubble and can't move
//   glitter - the monster turns sparkly and happy, and wanders around
//   paint   - the monster gets painted and moves slowly for twice as long
export const SPRAY_KINDS = ['water', 'bubbles', 'glitter', 'paint'];
export const SPRAY_NAMES = { water: 'Water', bubbles: 'Bubbles', glitter: 'Glitter', paint: 'Paint' };
export const SPRAY_ICONS = { water: '💧', bubbles: '🫧', glitter: '✨', paint: '🎨' };
const SPRAY_LIFE = 0.45; // seconds the spray stays on screen

const STEP = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export function createSpray(maze, startTile, facing, kind = 'water', range = SPRAY_RANGE) {
  const { dx, dy } = STEP[facing];
  const tiles = [];
  let x = startTile.x;
  let y = startTile.y;
  for (let i = 0; i < range; i++) {
    x += dx;
    y += dy;
    if (maze.isWall(x, y)) break;
    tiles.push({ x, y });
  }
  return {
    startX: startTile.x, startY: startTile.y, dx, dy, length: tiles.length, tiles, age: 0, life: SPRAY_LIFE,
    hit: new Set(), // monsters this spray already got wet
    kind,
    hue: Math.floor(Math.random() * 360), // paint colour
  };
}

// Magic Spray: spraying a wall right in front of Mee knocks it down if
// there is a path on the other side (never the outside edge of the maze).
// Returns the tile that opened, or null.
export function openWall(maze, from, facing) {
  const { dx, dy } = STEP[facing];
  const wall = { x: from.x + dx, y: from.y + dy };
  const beyond = { x: from.x + dx * 2, y: from.y + dy * 2 };
  const inside = (p) => p.x > 0 && p.y > 0 && p.x < maze.width - 1 && p.y < maze.height - 1;
  if (!inside(wall) || !maze.isWall(wall.x, wall.y)) return null;
  if (beyond.x < 0 || beyond.y < 0 || beyond.x >= maze.width || beyond.y >= maze.height) return null;
  if (maze.isWall(beyond.x, beyond.y)) return null;
  maze.tiles[wall.y][wall.x] = 0; // FLOOR
  return wall;
}

// Ages each spray and removes the ones that have finished.
export function updateSprays(sprays, dt) {
  for (const spray of sprays) spray.age += dt;
  return sprays.filter((spray) => spray.age < spray.life);
}

// Which way to spray: straight ahead if a monster is there, otherwise toward
// the closest monster Mee can see in a straight line nearby (she turns to
// face it). If no monster is close, she sprays the way she is facing.
export function aimSpray(maze, from, facing, monsterTiles) {
  let best = null;
  for (const [name, { dx, dy }] of Object.entries(STEP)) {
    for (let i = 0; i <= SPRAY_RANGE; i++) {
      const x = from.x + dx * i;
      const y = from.y + dy * i;
      if (i > 0 && maze.isWall(x, y)) break;
      if (monsterTiles.some((t) => t.x === x && t.y === y)) {
        const score = i - (name === facing ? 0.5 : 0); // prefer straight ahead
        if (!best || score < best.score) best = { name, score };
        break;
      }
    }
  }
  return best ? best.name : facing;
}
