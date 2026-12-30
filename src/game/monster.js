// Monsters: furry, toothy and grumpy. They wander the maze, chase Mee when
// they can see her, and spit fireballs at her. When Mee sprays them with
// water they stop, shake themselves dry, then move slowly for a while.
//
// A monster's "state" matches the poses in assets/art/mee-art.js:
//   'walk'  - wandering or chasing
//   'spit'  - mouth open, just spat a fireball
//   'shake' - shaking off the water (stands still, harmless)
//   'wet'   - still damp, so it moves slowly

import { shuffle, pickOne } from '../random.js';
import { createFireball } from './fireball.js';

// The five kinds of monster (names and colours match the character art).
export const MONSTER_KINDS = [
  { kind: 'blorp',   body: '#9bd94a', dark: '#5f9a1f', belly: '#d9f6a3' },
  { kind: 'grumple', body: '#ff9a3c', dark: '#c4600c', belly: '#ffd6a8' },
  { kind: 'snaggle', body: '#9a70ff', dark: '#5f3bc4', belly: '#d6c6ff' },
  { kind: 'fuzzbo',  body: '#42c0f5', dark: '#167fb3', belly: '#c2ecff' },
  { kind: 'rumba',   body: '#ff6b6b', dark: '#c23a44', belly: '#ffc4c4' },
];

const DIRECTIONS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
];

const SHAKE_TIME = 0.9;   // seconds spent shaking dry
const SPIT_TIME = 0.3;    // seconds the mouth stays open after the fireball flies
const WET_SPEED = 0.4;    // wet monsters move at 40% speed
const DRY_GRACE = 0.8;    // seconds a monster stays harmless after drying off
const SEE_RANGE = 6;      // how far (in tiles) a monster can see Mee
const START_CALM = 2;     // seconds at the start of a level before anyone spits
const CALM_AFTER_BUMP = 2.5; // seconds a monster leaves Mee alone after bumping her

export function createMonsters(maze, settings, random) {
  const taken = new Set([...maze.catSpots, maze.door].map((p) => `${p.x},${p.y}`));
  const spots = [];
  // Rooms far from Mee's start first, then closer ones if the maze is crowded.
  // "Far" means a long walk away AND not just around the corner.
  let longest = 0;
  for (const row of maze.distance) for (const d of row) longest = Math.max(longest, d);
  const farEnough = Math.max(6, Math.round(longest * 0.25));
  for (const minDistance of [farEnough, 6, 3]) {
    const rooms = [];
    for (let y = 1; y < maze.height; y += 2) {
      for (let x = 1; x < maze.width; x += 2) {
        const seesStart = lineOfSight(maze, maze.start, { x, y }, SEE_RANGE + 1);
        const nearStart = Math.abs(x - maze.start.x) + Math.abs(y - maze.start.y) < 6;
        if (maze.distance[y][x] >= minDistance && !seesStart && !nearStart && !taken.has(`${x},${y}`)) rooms.push({ x, y });
      }
    }
    for (const room of shuffle(random, rooms)) {
      if (spots.length < settings.monsters && !taken.has(`${room.x},${room.y}`)) {
        spots.push(room);
        taken.add(`${room.x},${room.y}`);
      }
    }
  }

  return spots.map((spot, i) => ({
    ...MONSTER_KINDS[i % MONSTER_KINDS.length],
    fromX: spot.x, fromY: spot.y,
    toX: spot.x, toY: spot.y,
    progress: 1,
    dir: pickOne(random, DIRECTIONS),
    state: 'walk',
    stateTime: 0,      // seconds left in 'spit', 'shake' or 'wet'
    cooldown: START_CALM + random() * settings.fireballEvery, // until next fireball
    walkTime: random() * 10,
    calmTime: 0,       // > 0 after bumping Mee: harmless and not chasing
    aim: null,         // direction of the fireball it is about to spit
  }));
}

export function monsterPosition(m) {
  return {
    x: m.fromX + (m.toX - m.fromX) * m.progress,
    y: m.fromY + (m.toY - m.fromY) * m.progress,
  };
}

export function monsterTile(m) {
  const pos = monsterPosition(m);
  return { x: Math.round(pos.x), y: Math.round(pos.y) };
}

// Water hit this monster: shake dry, then be slow for a while.
export function sprayMonster(m, kind = 'water') {
  m.state = 'shake';
  m.stateTime = SHAKE_TIME;
  m.sprayKind = kind;
  if (kind === 'paint') m.paintHue = Math.floor(Math.random() * 360);
}

// Shaking monsters are busy drying off and can't hurt Mee. A monster that
// just bumped into Mee also backs off for a moment.
// Wet monsters are harmless too: Mee can walk right through them.
export function isHarmless(m) {
  return m.state === 'shake' || m.state === 'wet' || m.calmTime > 0;
}

// This monster just bumped into Mee: it turns around and backs off.
export function bumpMonster(m) {
  m.calmTime = CALM_AFTER_BUMP;
  m.dir = { dx: -m.dir.dx, dy: -m.dir.dy };
  if (m.progress < 1) {
    [m.fromX, m.toX] = [m.toX, m.fromX];
    [m.fromY, m.toY] = [m.toY, m.fromY];
    m.progress = 1 - m.progress;
  }
}

// If "to" can be seen from "from" in a straight line with no walls in the way
// (and no further than "range" tiles), returns the direction to look. Otherwise null.
function lineOfSight(maze, from, to, range) {
  if (from.x !== to.x && from.y !== to.y) return null;
  const dx = Math.sign(to.x - from.x);
  const dy = Math.sign(to.y - from.y);
  const steps = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
  if (steps === 0 || steps > range) return null;
  for (let i = 1; i < steps; i++) {
    if (maze.isWall(from.x + dx * i, from.y + dy * i)) return null;
  }
  return { dx, dy };
}

export function updateMonsters(monsters, { maze, meeAt, settings, fireballs, random, dt }) {
  for (const m of monsters) {
    m.walkTime += dt;
    m.cooldown -= dt;
    m.calmTime = Math.max(0, m.calmTime - dt);

    // Shaking: stand still, then become wet (slow).
    if (m.state === 'shake') {
      m.stateTime -= dt;
      if (m.stateTime <= 0) {
        m.state = 'wet';
        m.stateTime = settings.slowTime * (m.sprayKind === 'paint' ? 2 : 1); // paint lasts twice as long
      }
      continue;
    }
    if (m.state === 'wet') {
      // With Super Mee Freeze Spray, frozen monsters stay frozen until the level ends.
      if (!settings.freeze) m.stateTime -= dt;
      if (m.stateTime <= 0) {
        m.state = 'walk';
        m.frozen = false;
        m.calmTime = Math.max(m.calmTime, DRY_GRACE); // a moment to get out of its way
      }
    }

    // Spitting: the monster stops and opens its mouth wide (a warning),
    // then the fireball flies out.
    if (m.state === 'spit') {
      m.stateTime -= dt;
      if (m.aim && m.stateTime <= SPIT_TIME) {
        const pos = monsterPosition(m);
        fireballs.push(createFireball(
          pos.x + m.aim.dx * 0.3, pos.y + m.aim.dy * 0.3, m.aim.dx, m.aim.dy,
          settings.fireballSpeed, settings.fireballRange,
        ));
        m.aim = null;
      }
      if (m.stateTime <= 0) m.state = 'walk';
      continue;
    }

    // Walk from tile to tile.
    // Super Mee Freeze Spray: wet monsters can't move at all.
    m.frozen = m.state === 'wet' && settings.freeze;
    // Magic Spray: bubbles hold a monster still, glitter makes it wander at normal speed.
    const wetSpeed = settings.freeze || m.sprayKind === 'bubbles' ? 0 : m.sprayKind === 'glitter' ? 1 : WET_SPEED;
    const speed = settings.monsterSpeed * (m.state === 'wet' ? wetSpeed : 1);
    const moving = m.progress < 1;
    if (moving) m.progress += dt * speed;
    if (m.progress >= 1) {
      const leftover = moving ? m.progress - 1 : 0;
      m.fromX = m.toX;
      m.fromY = m.toY;
      m.progress = 1;
      const dir = chooseDirection(m, maze, meeAt, random, settings.chaseChance);
      if (dir) {
        m.dir = dir;
        m.toX += dir.dx;
        m.toY += dir.dy;
        m.progress = leftover;
      }
    }

    // Spit a fireball if Mee is in sight.
    if (m.cooldown <= 0 && m.state === 'walk' && m.calmTime <= 0) {
      const here = monsterTile(m);
      const look = lineOfSight(maze, here, meeAt, settings.spitRange);
      if (look) {
        m.state = 'spit';
        m.aim = look;
        m.dir = look; // face Mee
        m.stateTime = settings.spitWarning + SPIT_TIME;
        m.cooldown = settings.fireballEvery * (0.7 + random() * 0.6);
      }
    }
  }
}

// At each tile a monster picks where to go next.
function chooseDirection(m, maze, meeAt, random, chaseChance) {
  const open = DIRECTIONS.filter(({ dx, dy }) => !maze.isWall(m.toX + dx, m.toY + dy));
  if (open.length === 0) return null;

  // Can it see Mee? Then usually chase her (unless it is backing off).
  const seen = m.calmTime <= 0 && lineOfSight(maze, { x: m.toX, y: m.toY }, meeAt, SEE_RANGE);
  if (seen && random() < chaseChance) return open.find((d) => d.dx === seen.dx && d.dy === seen.dy) || pickOne(random, open);

  // Otherwise wander, and don't turn straight back unless it's a dead end.
  const forward = open.filter((d) => !(d.dx === -m.dir.dx && d.dy === -m.dir.dy));
  return pickOne(random, forward.length > 0 ? forward : open);
}
