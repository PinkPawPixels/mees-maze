// Fireballs spat by monsters. They fly in a straight line and fizzle out when
// they hit a wall, fly too far, or get splashed by Mee's water.

// "range" is how many tiles it flies before fizzling out.
export function createFireball(x, y, dx, dy, speed, range = 8) {
  return { x, y, dx, dy, speed, range, travelled: 0, age: 0 };
}

// Moves every fireball and returns only the ones still flying.
export function updateFireballs(fireballs, maze, dt) {
  for (const f of fireballs) {
    f.x += f.dx * f.speed * dt;
    f.y += f.dy * f.speed * dt;
    f.age += dt;
    f.travelled += f.speed * dt;
  }
  return fireballs.filter((f) => f.travelled < f.range && !maze.isWall(Math.round(f.x), Math.round(f.y)));
}

export function fireballTile(f) {
  return { x: Math.round(f.x), y: Math.round(f.y) };
}
