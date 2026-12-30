// Builds a maze made of square tiles. Each tile is a WALL or FLOOR.
//
// How it works:
// 1. Start with everything as walls. "Rooms" sit on odd tile positions.
// 2. Carve paths between rooms, branching off at random. This makes a
//    perfect maze (lots of dead ends, no loops).
// 3. Knock down walls at dead ends until only the number we want is left.
//    This also adds loops, so there is more than one way around.
// 4. Put the door in the room that is farthest from Mee's start.
// 5. Hide cats, and close off one empty dead end with a secret wall,
//    with a treasure chest inside.

import { makeRandom, randomInt, pickOne, shuffle } from '../random.js';

export const FLOOR = 0;
export const WALL = 1;
export const SECRET = 2; // looks like a wall, but Mee can walk through it

const DIRECTIONS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
];

export function createMaze({ roomsWide, roomsHigh, deadEnds, cats = 0, seed }) {
  const random = makeRandom(seed);
  const width = roomsWide * 2 + 1;
  const height = roomsHigh * 2 + 1;

  // Step 1: all walls.
  const tiles = [];
  for (let y = 0; y < height; y++) {
    tiles.push(new Array(width).fill(WALL));
  }

  // Secret walls count as walls for everyone except Mee.
  const isWall = (x, y) =>
    x < 0 || y < 0 || x >= width || y >= height || tiles[y][x] !== FLOOR;
  const canMeeWalk = (x, y) =>
    x >= 0 && y >= 0 && x < width && y < height && tiles[y][x] !== WALL;

  // Step 2: carve paths.
  const visited = new Set();
  const key = (x, y) => `${x},${y}`;
  const stack = [{ x: 1, y: 1 }];
  tiles[1][1] = FLOOR;
  visited.add(key(1, 1));

  while (stack.length > 0) {
    // Half the time continue from the newest room (long winding paths), half
    // the time branch off from a random earlier room (more side paths and
    // dead ends to play with).
    const index = random() < 0.5 ? stack.length - 1 : randomInt(random, stack.length);
    const room = stack[index];
    const choices = DIRECTIONS.filter(({ dx, dy }) => {
      const nx = room.x + dx * 2;
      const ny = room.y + dy * 2;
      return nx > 0 && ny > 0 && nx < width - 1 && ny < height - 1 && !visited.has(key(nx, ny));
    });
    if (choices.length === 0) {
      stack.splice(index, 1); // nowhere new to go from this room
      continue;
    }
    const { dx, dy } = pickOne(random, choices);
    tiles[room.y + dy][room.x + dx] = FLOOR; // knock down the wall between
    tiles[room.y + dy * 2][room.x + dx * 2] = FLOOR;
    visited.add(key(room.x + dx * 2, room.y + dy * 2));
    stack.push({ x: room.x + dx * 2, y: room.y + dy * 2 });
  }

  // Step 3: reduce dead ends to the number we want.
  const openSides = (x, y) => DIRECTIONS.filter(({ dx, dy }) => !isWall(x + dx, y + dy)).length;
  const findDeadEnds = () => {
    const list = [];
    for (let y = 1; y < height; y += 2) {
      for (let x = 1; x < width; x += 2) {
        if (openSides(x, y) === 1) list.push({ x, y });
      }
    }
    return list;
  };

  let ends = findDeadEnds();
  let tries = 0;
  while (ends.length > deadEnds) {
    const room = ends[randomInt(random, ends.length)];
    // Walls we could knock down that lead to another room inside the maze.
    const closed = DIRECTIONS.filter(({ dx, dy }) => {
      const nx = room.x + dx * 2;
      const ny = room.y + dy * 2;
      return isWall(room.x + dx, room.y + dy) && nx > 0 && ny > 0 && nx < width - 1 && ny < height - 1;
    });
    // Joining two dead ends together removes two at once. Do that when we
    // have at least two too many; otherwise remove exactly one.
    const joinsDeadEnd = (dir) => openSides(room.x + dir.dx * 2, room.y + dir.dy * 2) === 1;
    const tooMany = ends.length - deadEnds;
    const preferred = closed.filter((dir) => (tooMany >= 2 ? joinsDeadEnd(dir) : !joinsDeadEnd(dir)));
    if (preferred.length === 0 && tooMany === 1 && tries++ < 200) continue; // try another dead end
    const { dx, dy } = pickOne(random, preferred.length > 0 ? preferred : closed);
    tiles[room.y + dy][room.x + dx] = FLOOR;
    ends = findDeadEnds();
  }

  // Step 4: the door goes in the room farthest from the start.
  const start = { x: 1, y: 1 };
  const distance = distancesFrom(start, width, height, isWall);
  let door = start;
  let best = -1;
  for (let y = 1; y < height; y += 2) {
    for (let x = 1; x < width; x += 2) {
      const d = distance[y][x];
      if (d > best) {
        best = d;
        door = { x, y };
      }
    }
  }

  // Step 5: hiding spots for cats. Up to half of the dead ends get a cat (so
  // exploring pays off, but some dead ends are still empty), then other rooms
  // that are not too close to the start.
  const isStartOrDoor = (p) => (p.x === start.x && p.y === start.y) || (p.x === door.x && p.y === door.y);
  const deadEndSpots = shuffle(random, ends.filter((p) => !isStartOrDoor(p))).slice(0, Math.ceil(ends.length / 2));
  const otherSpots = [];
  for (let y = 1; y < height; y += 2) {
    for (let x = 1; x < width; x += 2) {
      const p = { x, y };
      if (!isStartOrDoor(p) && distance[y][x] >= 4 && !ends.some((e) => e.x === x && e.y === y)) otherSpots.push(p);
    }
  }
  const catSpots = [...deadEndSpots, ...shuffle(random, otherSpots)].slice(0, cats);

  // How long a good run should take, in seconds (used for stars and bonus).
  let floorTiles = 0;
  for (const row of tiles) for (const t of row) if (t === FLOOR) floorTiles++;
  const parTime = Math.round(10 + floorTiles * 0.28);

  // Step 6: a secret room. Pick an empty dead end and turn the one opening
  // into a secret wall. The treasure chest goes inside.
  const secrets = [];
  const used = (p) => isStartOrDoor(p) || catSpots.some((c) => c.x === p.x && c.y === p.y);
  const free = shuffle(random, ends.filter((p) => !used(p)));
  if (free.length) {
    const room = free[0];
    const opening = DIRECTIONS.find(({ dx, dy }) => !isWall(room.x + dx, room.y + dy));
    if (opening) {
      const wall = { x: room.x + opening.dx, y: room.y + opening.dy };
      tiles[wall.y][wall.x] = SECRET;
      secrets.push({ wall, chest: room });
    }
  }
  // Is there a secret wall right next to this tile?
  const secretNear = (x, y) => secrets.some(({ wall }) => Math.abs(wall.x - x) + Math.abs(wall.y - y) === 1);

  return {
    width, height, tiles, start, door, deadEnds: ends, catSpots, parTime, distance,
    isWall, canMeeWalk, secrets, secretNear,
  };
}

// How many steps it takes to walk from "from" to every tile (-1 = can't reach).
function distancesFrom(from, width, height, isWall) {
  const distance = [];
  for (let y = 0; y < height; y++) distance.push(new Array(width).fill(-1));
  distance[from.y][from.x] = 0;
  const queue = [from];
  while (queue.length > 0) {
    const { x, y } = queue.shift();
    for (const { dx, dy } of DIRECTIONS) {
      const nx = x + dx;
      const ny = y + dy;
      if (!isWall(nx, ny) && distance[ny][nx] === -1) {
        distance[ny][nx] = distance[y][x] + 1;
        queue.push({ x: nx, y: ny });
      }
    }
  }
  return distance;
}
