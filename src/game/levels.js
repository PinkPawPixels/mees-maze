// Settings for each of the 100 levels. Every number moves a little each
// level, from gentle on level 1 to tough on level 100, so each level is a
// bit harder than the one before.

export const LAST_LEVEL = 100;

// Goes smoothly from "start" (level 1) to "end" (level 100).
// "curve" above 1 makes it change slowly at first and faster later.
function grow(level, start, end, curve = 1) {
  const t = (level - 1) / (LAST_LEVEL - 1); // 0 on level 1, 1 on level 100
  return start + (end - start) * Math.pow(t, curve);
}

export function getLevelSettings(level) {
  return {
    level,
    // Maze size in rooms (each room is one floor square with walls around).
    // Mazes get wider faster than taller, to suit the wide screen.
    roomsWide: Math.round(grow(level, 7, 25)),
    roomsHigh: Math.round(grow(level, 7, 17)),
    deadEnds: Math.round(grow(level, 3, 40)),
    cats: Math.round(grow(level, 3, 10)),
    monsters: Math.round(grow(level, 5, 20)),

    // How monsters behave.
    monsterSpeed: grow(level, 1.0, 3.0, 1.3),  // tiles per second (Mee walks 5)
    chaseChance: grow(level, 0.45, 0.85),      // how often they chase when they see Mee
    spitRange: Math.round(grow(level, 4, 7)),  // how far away they spit at Mee (tiles)
    spitWarning: grow(level, 0.7, 0.3),        // seconds of open mouth before a fireball
    fireballEvery: grow(level, 5, 2),          // seconds between one monster's fireballs
    fireballSpeed: grow(level, 4, 7.5),        // tiles per second
    fireballRange: Math.round(grow(level, 4, 8)), // tiles a fireball flies

    slowTime: 20,                              // seconds a wet monster stays slow and see-through

    seed: level * 7919 + 17,                   // same level always gives the same maze
  };
}
