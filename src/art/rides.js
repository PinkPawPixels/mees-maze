// Rides for Mee: roller skates, a skateboard and a jet pack.
// Bought in the shop with game coins. Mee rides the one she is on in every maze.
export const RIDES = [
  { id: 'skates', name: 'Roller Skates', price: 300, speed: 1.3, about: 'A bit faster' },
  { id: 'skateboard', name: 'Skateboard', price: 500, speed: 1.5, about: 'Much faster!' },
  { id: 'jetpack', name: 'Jet Pack', price: 1200, speed: 1.4, flies: true, about: 'Fly over monsters!' },
];

export function rideById(id) {
  return RIDES.find((r) => r.id === id) || null;
}

// How much higher Mee is drawn on this ride (in tiles).
export function rideLift(id, time) {
  if (id === 'skateboard') return 0.12;
  if (id === 'skates') return 0.06;
  if (id === 'jetpack') return 0.32 + Math.sin(time * 5) * 0.05;
  return 0;
}

// Parts of the ride drawn BEHIND Mee (the jet pack and its flames).
export function drawRideBehind(ctx, id, cx, bottom, T, time, facing = 'down') {
  if (id !== 'jetpack') return;
  const s = T;
  const side = facing === 'left' ? 0.12 : facing === 'right' ? -0.12 : 0;
  const x = cx + side * s;
  const y = bottom - s * 0.82;
  // two rockets, sticking out on both sides of Mee
  for (const dx of [-0.3, 0.3]) {
    ctx.fillStyle = '#b9c4cc';
    ctx.beginPath();
    ctx.roundRect(x + dx * s - s * 0.1, y, s * 0.2, s * 0.42, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#ff6fa8';
    ctx.fillRect(x + dx * s - s * 0.1, y + s * 0.08, s * 0.2, s * 0.06);
    // flame
    const f = 0.18 + Math.abs(Math.sin(time * 20 + dx * 9)) * 0.14;
    ctx.fillStyle = '#ffb83d';
    ctx.beginPath();
    ctx.moveTo(x + dx * s - s * 0.08, y + s * 0.42);
    ctx.lineTo(x + dx * s, y + s * (0.42 + f + 0.08));
    ctx.lineTo(x + dx * s + s * 0.08, y + s * 0.42);
    ctx.fill();
    ctx.fillStyle = '#fff3a8';
    ctx.beginPath();
    ctx.moveTo(x + dx * s - s * 0.04, y + s * 0.42);
    ctx.lineTo(x + dx * s, y + s * (0.42 + f));
    ctx.lineTo(x + dx * s + s * 0.04, y + s * 0.42);
    ctx.fill();
  }
}

// Parts of the ride drawn IN FRONT of Mee (board and wheels), and the
// shadow on the ground.
export function drawRideFront(ctx, id, cx, ground, T, time) {
  if (!id) return;
  const s = T;
  if (id === 'jetpack') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.ellipse(cx, ground - s * 0.04, s * 0.28, s * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (id === 'skateboard') {
    ctx.fillStyle = '#9b6bff';
    ctx.beginPath();
    ctx.roundRect(cx - s * 0.42, ground - s * 0.15, s * 0.84, s * 0.08, s * 0.04);
    ctx.fill();
    ctx.fillStyle = '#ff6fa8';
    ctx.fillRect(cx - s * 0.2, ground - s * 0.15, s * 0.4, s * 0.03);
    ctx.fillStyle = '#4a3a55';
    for (const dx of [-0.28, 0.28]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, ground - s * 0.04, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (id === 'skates') {
    for (const dx of [-0.12, 0.12]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(cx + dx * s - s * 0.1, ground - s * 0.12, s * 0.2, s * 0.06, s * 0.02);
      ctx.fill();
      ctx.fillStyle = '#ff3d8b';
      for (const w of [-0.06, 0.06]) {
        ctx.beginPath();
        ctx.arc(cx + (dx + w) * s, ground - s * 0.04, s * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// A ride on its own, for the shop card.
export function drawRidePreview(ctx, id, cx, cy, size, time) {
  ctx.save();
  if (id === 'jetpack') {
    drawRideBehind(ctx, id, cx, cy + size * 0.55, size * 1.1, time);
  } else if (id === 'skateboard') {
    drawRideFront(ctx, id, cx, cy + size * 0.2, size * 1.5, time);
  } else {
    // two skate boots on their wheels
    const s = size * 2;
    for (const dx of [-0.11, 0.11]) {
      const bx = cx + dx * s;
      const by = cy + size * 0.25 - s * 0.1;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e2c6d4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - s * 0.05, by - s * 0.2, s * 0.1, s * 0.22, s * 0.03);
      ctx.roundRect(bx - s * 0.05, by - s * 0.05, s * 0.16 * (dx < 0 ? 1 : 1), s * 0.07, s * 0.03);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff6fa8';
      ctx.fillRect(bx - s * 0.05, by - s * 0.15, s * 0.1, s * 0.03);
    }
    drawRideFront(ctx, id, cx + size * 0.06, cy + size * 0.25, s, time);
  }
  ctx.restore();
}
