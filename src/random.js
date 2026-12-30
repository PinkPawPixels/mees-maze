// A "seeded" random number generator: the same seed always gives the same
// numbers, so level 37 is always the same maze.

export function makeRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A whole number from 0 up to (but not including) n.
export function randomInt(random, n) {
  return Math.floor(random() * n);
}

export function pickOne(random, list) {
  return list[randomInt(random, list.length)];
}

// Mixes a list into a random order (returns a new list).
export function shuffle(random, list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(random, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
