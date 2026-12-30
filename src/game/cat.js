// Cats waiting to be rescued. Walking into a cat rescues it.

// The five cats (names match the sprite sheets in assets/sprites/).
// The colours are used if the sprites can't be loaded.
const CAT_KINDS = [
  { kind: 'snow',  fur: '#ffffff', patch: '#d9d9e3' },
  { kind: 'peach', fur: '#ffd59e', patch: '#f0a050' },
  { kind: 'ash',   fur: '#d9d9e3', patch: '#9e9eb3' },
  { kind: 'cocoa', fur: '#e8c9a8', patch: '#8a5a3c' },
  { kind: 'mochi', fur: '#f2d7e8', patch: '#d39cc0' },
];

export function createCats(spots, random) {
  return spots.map((spot, i) => ({
    x: spot.x,
    y: spot.y,
    ...pickKind(random),
    wiggle: i * 1.3,        // so the cats don't all move in sync
    rescued: false,
    rescueTime: 0,          // seconds since rescued (for the happy animation)
  }));
}

function pickKind(random) {
  const { kind, fur, patch } = CAT_KINDS[Math.floor(random() * CAT_KINDS.length)];
  return { kind, colors: { fur, patch } };
}

// Returns how many cats were rescued this frame.
// reach: Super Mee Cat Magnet pulls in cats this many squares away
export function updateCats(cats, meeTile, dt, reach = 0) {
  let rescuedNow = 0;
  for (const cat of cats) {
    if (cat.rescued) {
      cat.rescueTime += dt;
    } else if (Math.abs(cat.x - meeTile.x) + Math.abs(cat.y - meeTile.y) <= reach) {
      cat.rescued = true;
      cat.followOrder = countRescued(cats) - 1; // first rescued walks closest
      cat.fx = cat.x;
      cat.fy = cat.y;
      rescuedNow++;
    }
  }
  return rescuedNow;
}

// Rescued cats follow Mee in a little line, walking where she walked.
// trail is a list of Mee's recent positions, newest last.
const FOLLOW_GAP = 7; // trail points between cats (about 0.8 squares)
export function updateFollowers(cats, trail, dt) {
  for (const cat of cats) {
    if (!cat.rescued || trail.length === 0) continue;
    const index = Math.max(0, trail.length - 1 - (cat.followOrder + 1) * FOLLOW_GAP);
    const target = trail[index];
    const ease = Math.min(1, dt * 10);
    cat.fx += (target.x - cat.fx) * ease;
    cat.fy += (target.y - cat.fy) * ease;
  }
}

// Remembers where Mee has been (only when she has moved a little).
export function recordTrail(trail, pos) {
  const last = trail[trail.length - 1];
  if (!last || Math.abs(last.x - pos.x) + Math.abs(last.y - pos.y) >= 0.12) {
    trail.push({ x: pos.x, y: pos.y });
    if (trail.length > 200) trail.shift();
  }
}

export function countRescued(cats) {
  return cats.filter((cat) => cat.rescued).length;
}

export const RESCUE_ANIMATION_TIME = 1;
