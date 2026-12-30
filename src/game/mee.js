// Mee: walking through the maze one tile at a time, smoothly.

import { takeDirection } from '../input.js';

export const WATER_PER_SPRAY = 0.25; // a full tank holds 4 sprays
const WATER_REFILL_PER_SECOND = 0.3;

const HURT_SAFE_TIME = 1.5; // seconds Mee flashes and can't be hurt again
export const SCRATCH_TIME = 1.2; // seconds Mee scratches her head at a dead end
export const HAPPY_JUMPS = 10;   // jumps when she finishes a level
export const JUMP_TIME = 0.4;    // seconds for one jump

const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

const DIRECTIONS = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export function createMee(start, hearts = 3, outfit = 'pink') {
  return {
    outfit,                          // which outfit she is wearing
    hearts,                          // lose them all and the level restarts
    maxHearts: hearts,
    safeTime: 0,                     // > 0 right after getting hurt
    fromX: start.x, fromY: start.y,  // tile she is walking from
    toX: start.x, toY: start.y,      // tile she is walking to
    progress: 1,                     // 0 = just left, 1 = arrived
    speed: 5,                        // tiles per second
    facing: 'down',
    walkTime: 0,                     // used to swing her legs
    water: 1,                        // 0 = empty tank, 1 = full
    sprayTime: 0,                    // > 0 while she is spraying
    scratchTime: 0,                  // > 0 while scratching her head at a dead end
    jumpTime: -1,                    // >= 0 while doing her happy jumps
    idleTime: 0,                     // used to blink while standing still
    ignoreDir: null,                 // arrow to ignore after leaving a dead end
  };
}

// noScratchAt(x, y) says if a dead end is special (a cat or the door is
// there), so Mee doesn't scratch her head at it.
export function updateMee(mee, maze, dt, noScratchAt = () => false) {
  mee.idleTime += dt;
  mee.water = Math.min(1, mee.water + dt * WATER_REFILL_PER_SECOND);
  mee.sprayTime = Math.max(0, mee.sprayTime - dt);
  mee.safeTime = Math.max(0, mee.safeTime - dt);

  // Happy jumps: nothing else happens until they are done.
  if (mee.jumpTime >= 0) {
    mee.jumpTime += dt;
    return;
  }

  // Scratching her head: when done, turn around and walk back out.
  if (mee.scratchTime > 0) {
    mee.scratchTime -= dt;
    takeDirection(); // ignore arrow keys while she thinks
    if (mee.scratchTime <= 0) turnBack(mee, maze);
    return;
  }

  const moving = mee.progress < 1;

  if (moving) {
    mee.progress += dt * mee.speed;
    mee.walkTime += dt;
  }

  if (mee.progress >= 1) {
    const leftover = moving ? mee.progress - 1 : 0;
    mee.progress = 1;
    mee.fromX = mee.toX;
    mee.fromY = mee.toY;

    // Just walked into a dead end? Stop and scratch her head.
    if (moving && isDeadEnd(maze, mee.toX, mee.toY) && !noScratchAt(mee.toX, mee.toY)) {
      mee.scratchTime = SCRATCH_TIME;
      mee.walkTime = 0;
      return;
    }

    // Start the next step if an arrow key is held and there is no wall.
    let dir = takeDirection();
    // After turning back from a dead end, ignore the key that walked her in
    // until the player lets go of it, so she doesn't walk straight back in.
    if (dir && dir.name === mee.ignoreDir) dir = null;
    else mee.ignoreDir = null;
    if (dir) {
      mee.facing = dir.name;
      const nx = mee.toX + dir.dx;
      const ny = mee.toY + dir.dy;
      if (maze.canMeeWalk(nx, ny)) {
        mee.toX = nx;
        mee.toY = ny;
        mee.progress = leftover;
      }
    } else {
      mee.walkTime = 0;
    }
  }
  if (mee.progress < 1) mee.idleTime = 0;
}

// A dead end is a floor tile with only one way out.
function isDeadEnd(maze, x, y) {
  const ways = Object.values(DIRECTIONS).filter(({ dx, dy }) => maze.canMeeWalk(x + dx, y + dy));
  return ways.length === 1;
}

// Face the only way out of the dead end and take a step that way.
function turnBack(mee, maze) {
  for (const [name, { dx, dy }] of Object.entries(DIRECTIONS)) {
    if (maze.canMeeWalk(mee.toX + dx, mee.toY + dy)) {
      mee.ignoreDir = OPPOSITE[name];
      mee.facing = name;
      mee.toX += dx;
      mee.toY += dy;
      mee.progress = 0;
      return;
    }
  }
}

export function startHappyJumps(mee) {
  mee.jumpTime = 0;
  mee.progress = 1;
  mee.fromX = mee.toX;
  mee.fromY = mee.toY;
  mee.facing = 'down';
}

export function jumpsDone(mee) {
  return mee.jumpTime >= HAPPY_JUMPS * JUMP_TIME;
}

// A fireball or monster got Mee. Returns true if she lost a heart.
export function hurtMee(mee) {
  if (mee.safeTime > 0 || mee.hearts <= 0) return false;
  mee.hearts -= 1;
  mee.safeTime = HURT_SAFE_TIME;
  return true;
}

// Where Mee is right now, in tiles (can be in between two tiles).
export function meePosition(mee) {
  return {
    x: mee.fromX + (mee.toX - mee.fromX) * mee.progress,
    y: mee.fromY + (mee.toY - mee.fromY) * mee.progress,
  };
}

// The tile Mee is mostly standing on.
export function meeTile(mee) {
  const pos = meePosition(mee);
  return { x: Math.round(pos.x), y: Math.round(pos.y) };
}

export function isWalking(mee) {
  return mee.progress < 1;
}
