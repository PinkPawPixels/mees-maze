// Everything that gets drawn on the screen. For now characters are made of
// simple shapes. Later (Phase 7) these can be swapped for sprite pictures.

import { forTouch } from '../touch.js';
import { FLOOR, SECRET } from '../game/maze.js';
import { formatTime, POINTS_PER_CAT } from '../game/score.js';

const COLORS = {
  floorA: '#fff4e6',
  floorB: '#ffeedd',
  wall: '#a77fd6',
  wallTop: '#c9a8ef',
  wallEdge: '#8a62bd',
  skin: '#f9d9bf',
  skinDark: '#e9bc9a',
  hair: '#6b3a2a',
  dress: '#ff6fa8',
  dressLight: '#ffb3d1',
  dressDark: '#e0457b',
  backpack: '#4fb3bf',
  backpackDark: '#33919c',
  water: '90, 180, 255',
};

// ---------- Maze ----------

// A number from 0 to 1 that is always the same for the same square,
// used to sprinkle decorations around without them jumping about.
function squareHash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function drawMaze(ctx, maze, camX, camY, T, world, time = 0) {
  const w = world || { floorA: COLORS.floorA, floorB: COLORS.floorB, wall: COLORS.wall, wallTop: COLORS.wallTop, wallEdge: COLORS.wallEdge, id: 'plain' };
  const firstX = Math.max(0, Math.floor(camX / T));
  const firstY = Math.max(0, Math.floor(camY / T));
  const lastX = Math.min(maze.width - 1, Math.ceil((camX + ctx.canvas.width) / T));
  const lastY = Math.min(maze.height - 1, Math.ceil((camY + ctx.canvas.height) / T));

  for (let y = firstY; y <= lastY; y++) {
    for (let x = firstX; x <= lastX; x++) {
      const sx = x * T - camX;
      const sy = y * T - camY;
      const tile = maze.tiles[y][x];
      if (tile === FLOOR) {
        ctx.fillStyle = (x + y) % 2 === 0 ? w.floorA : w.floorB;
        ctx.fillRect(sx, sy, T, T);
      } else {
        ctx.fillStyle = w.wallEdge;
        ctx.fillRect(sx, sy, T, T);
        ctx.fillStyle = w.wall;
        roundRect(ctx, sx + 1, sy + 1, T - 2, T - 2, 6);
        ctx.fill();
        ctx.fillStyle = w.wallTop;
        roundRect(ctx, sx + 4, sy + 3, T - 8, T * 0.45, 5);
        ctx.fill();
        drawWallDecor(ctx, w.id, sx, sy, T, squareHash(x, y), time);
        if (tile === SECRET) drawSecretHint(ctx, sx, sy, T, time, squareHash(x, y));
      }
    }
  }
}

// Little touches on top of the walls for each world.
function drawWallDecor(ctx, id, sx, sy, T, h, time = 0) {
  const u = T / 40;
  if (id === 'garden' && h < 0.3) {
    // a tiny flower
    const fx = sx + T * (0.3 + h), fy = sy + T * 0.25;
    ctx.fillStyle = h < 0.15 ? '#ff8fbf' : '#fff3a8';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 3.5 * u, fy + Math.sin(a) * 3.5 * u, 2.6 * u, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffb83d';
    ctx.beginPath();
    ctx.arc(fx, fy, 2 * u, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'candy') {
    // sprinkles
    const colors = ['#ffffff', '#7fd6ff', '#ffe066', '#9b6bff'];
    for (let i = 0; i < 3; i++) {
      const hh = (h * (i + 3) * 7.3) % 1;
      ctx.fillStyle = colors[Math.floor(hh * 4)];
      ctx.save();
      ctx.translate(sx + T * (0.2 + hh * 0.6), sy + T * (0.15 + ((hh * 13) % 1) * 0.3));
      ctx.rotate(hh * 6);
      ctx.fillRect(-3 * u, -1 * u, 6 * u, 2 * u);
      ctx.restore();
    }
  } else if (id === 'snow') {
    // snow piled on top, and the odd sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(sx + T / 2, sy + 4 * u, T * 0.48, 6 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    if (h < 0.15) {
      ctx.fillStyle = '#bfe3ff';
      ctx.fillRect(sx + T * 0.7, sy + T * 0.6, 2 * u, 6 * u);
      ctx.fillRect(sx + T * 0.7 - 2 * u, sy + T * 0.6 + 2 * u, 6 * u, 2 * u);
    }
  } else if (id === 'sea') {
    // bubbles, and now and then a shell
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.3 * u;
    for (let i = 0; i < 2; i++) {
      const hh = (h * (i + 5) * 9.1) % 1;
      ctx.beginPath();
      ctx.arc(sx + T * (0.2 + hh * 0.6), sy + T * (0.15 + ((hh * 7) % 1) * 0.35), (2 + hh * 2.5) * u, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (h < 0.12) {
      ctx.fillStyle = '#ffb3c7';
      ctx.beginPath();
      ctx.arc(sx + T * 0.5, sy + T * 0.42, 6 * u, Math.PI, 0);
      ctx.fill();
    }
  } else if (id === 'space') {
    // twinkly stars
    for (let i = 0; i < 3; i++) {
      const hh = (h * (i + 3) * 11.7) % 1;
      const tw = 0.5 + 0.5 * Math.sin(time * 3 + hh * 20);
      ctx.fillStyle = `rgba(255, 246, 168, ${0.4 + tw * 0.6})`;
      const px = sx + T * (0.15 + hh * 0.7), py = sy + T * (0.1 + ((hh * 13) % 1) * 0.4);
      ctx.fillRect(px - 0.8 * u, py - 3 * u, 1.6 * u, 6 * u);
      ctx.fillRect(px - 3 * u, py - 0.8 * u, 6 * u, 1.6 * u);
    }
  } else if (id === 'jungle') {
    // big leaves on top
    ctx.fillStyle = '#8fdc6a';
    for (let i = 0; i < 2; i++) {
      const hh = (h * (i + 2) * 7.7) % 1;
      ctx.save();
      ctx.translate(sx + T * (0.2 + hh * 0.6), sy + T * 0.2);
      ctx.rotate(-0.6 + hh * 1.2);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8 * u, 3.5 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (id === 'beach') {
    // little dots of sand, and the odd starfish
    ctx.fillStyle = 'rgba(160, 120, 60, 0.35)';
    for (let i = 0; i < 4; i++) {
      const hh = (h * (i + 4) * 5.3) % 1;
      ctx.fillRect(sx + T * (0.15 + hh * 0.7), sy + T * (0.15 + ((hh * 17) % 1) * 0.6), 2 * u, 2 * u);
    }
    if (h < 0.1) {
      ctx.fillStyle = '#ff8a5c';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = (i % 2 ? 2.5 : 7) * u;
        ctx.lineTo(sx + T * 0.5 + Math.cos(a) * r, sy + T * 0.4 + Math.sin(a) * r);
      }
      ctx.fill();
    }
  } else if (id === 'clouds') {
    // fluffy cloud bumps, with a rainbow stripe on some
    ctx.fillStyle = '#ffffff';
    for (const fx of [0.25, 0.5, 0.75]) {
      ctx.beginPath();
      ctx.arc(sx + T * fx, sy + 4 * u, 7 * u, 0, Math.PI * 2);
      ctx.fill();
    }
    if (h < 0.25) {
      ['#ff8fa8', '#ffd36b', '#8fe08a', '#8fc8ff', '#c49bff'].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(sx + 4 * u, sy + T * 0.55 + i * 2 * u, T - 8 * u, 2 * u);
      });
    }
  } else if (id === 'spooky') {
    // stone bricks and a few cobwebs
    ctx.strokeStyle = 'rgba(30, 20, 50, 0.45)';
    ctx.lineWidth = 1.2 * u;
    ctx.beginPath();
    ctx.moveTo(sx + 3 * u, sy + T * 0.62);
    ctx.lineTo(sx + T - 3 * u, sy + T * 0.62);
    ctx.moveTo(sx + T * (h < 0.5 ? 0.35 : 0.6), sy + T * 0.62);
    ctx.lineTo(sx + T * (h < 0.5 ? 0.35 : 0.6), sy + T - 3 * u);
    ctx.stroke();
    if (h < 0.08) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 1 * u;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i / 3) * (Math.PI / 2);
        ctx.moveTo(sx + 2 * u, sy + 2 * u);
        ctx.lineTo(sx + 2 * u + Math.cos(a) * 14 * u, sy + 2 * u + Math.sin(a) * 14 * u);
      }
      for (const r of [6, 11]) {
        ctx.moveTo(sx + 2 * u + r * u, sy + 2 * u);
        ctx.arc(sx + 2 * u, sy + 2 * u, r * u, 0, Math.PI / 2);
      }
      ctx.stroke();
    }
  }
}

// A secret wall looks almost like the others: it has a thin crack, and
// now and then a little sparkle.
function drawSecretHint(ctx, sx, sy, T, time, h) {
  const u = T / 40;
  ctx.strokeStyle = 'rgba(60, 30, 60, 0.55)';
  ctx.lineWidth = 1.5 * u;
  ctx.beginPath();
  ctx.moveTo(sx + T * 0.55, sy + T * 0.12);
  ctx.lineTo(sx + T * 0.45, sy + T * 0.4);
  ctx.lineTo(sx + T * 0.6, sy + T * 0.6);
  ctx.lineTo(sx + T * 0.48, sy + T * 0.88);
  ctx.stroke();
  const phase = (time * 0.5 + h) % 1;
  if (phase < 0.15) {
    const r = Math.sin((phase / 0.15) * Math.PI) * 6 * u;
    ctx.fillStyle = '#fff6a8';
    ctx.beginPath();
    ctx.moveTo(sx + T * 0.7, sy + T * 0.3 - r);
    ctx.lineTo(sx + T * 0.7 + r * 0.3, sy + T * 0.3);
    ctx.lineTo(sx + T * 0.7, sy + T * 0.3 + r);
    ctx.lineTo(sx + T * 0.7 - r * 0.3, sy + T * 0.3);
    ctx.closePath();
    ctx.fill();
  }
}

// ---------- Treasure chest ----------

export function drawChest(ctx, cx, cy, T, chest, time) {
  const u = T / 40;
  const w = 26 * u;
  const h = 18 * u;
  const bottom = cy + 14 * u;
  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.beginPath();
  ctx.ellipse(cx, bottom, w * 0.6, 4 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  // box
  ctx.fillStyle = '#b8743a';
  roundRect(ctx, cx - w / 2, bottom - h, w, h, 3 * u);
  ctx.fill();
  ctx.strokeStyle = '#7a4a1f';
  ctx.lineWidth = 1.5 * u;
  ctx.stroke();
  ctx.fillStyle = '#ffcc3d';
  ctx.fillRect(cx - w / 2, bottom - h * 0.55, w, 3 * u);
  if (!chest.opened) {
    // closed lid with a lock, and a gentle twinkle
    ctx.fillStyle = '#c98443';
    roundRect(ctx, cx - w / 2 - 1 * u, bottom - h - 9 * u, w + 2 * u, 11 * u, 5 * u);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcc3d';
    ctx.fillRect(cx - 3 * u, bottom - h - 2 * u, 6 * u, 7 * u);
    const tw = (Math.sin(time * 4) + 1) / 2;
    ctx.fillStyle = `rgba(255, 246, 168, ${tw})`;
    ctx.beginPath();
    ctx.arc(cx + w * 0.45, bottom - h - 8 * u, 2.5 * u, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // open lid and gold coins popping out
    ctx.fillStyle = '#c98443';
    roundRect(ctx, cx - w / 2 - 1 * u, bottom - h - 16 * u, w + 2 * u, 8 * u, 4 * u);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd84d';
    ctx.beginPath();
    ctx.ellipse(cx, bottom - h, w * 0.42, 4 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    const t = Math.min(1.2, chest.openTime);
    for (let i = 0; i < 3; i++) {
      const rise = t < 1.2 ? Math.sin((t / 1.2) * Math.PI) * (16 + i * 6) * u : 0;
      if (t >= 1.2) break;
      ctx.fillStyle = '#ffcc3d';
      ctx.beginPath();
      ctx.arc(cx + (i - 1) * 8 * u, bottom - h - rise, 4 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------- Door ----------

export function drawDoor(ctx, cx, cy, T, time, locked) {
  const u = T / 40;
  // soft golden glow once the door is open
  if (!locked) {
    const glow = 0.3 + 0.2 * Math.sin(time * 5);
    ctx.fillStyle = `rgba(255, 215, 90, ${glow})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 20 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  // door with a rounded top
  ctx.fillStyle = '#b5713c';
  ctx.beginPath();
  ctx.moveTo(cx - 11 * u, cy + 17 * u);
  ctx.lineTo(cx - 11 * u, cy - 6 * u);
  ctx.arc(cx, cy - 6 * u, 11 * u, Math.PI, 0);
  ctx.lineTo(cx + 11 * u, cy + 17 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d4a22';
  ctx.lineWidth = 2 * u;
  ctx.stroke();
  // planks
  ctx.beginPath();
  ctx.moveTo(cx - 4 * u, cy - 15 * u);
  ctx.lineTo(cx - 4 * u, cy + 17 * u);
  ctx.moveTo(cx + 4 * u, cy - 15 * u);
  ctx.lineTo(cx + 4 * u, cy + 17 * u);
  ctx.lineWidth = 1 * u;
  ctx.stroke();
  // golden knob
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(cx + 7 * u, cy + 4 * u, 2 * u, 0, Math.PI * 2);
  ctx.fill();

  if (locked) {
    // padlock
    ctx.strokeStyle = '#8a8a99';
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.arc(cx, cy - 1 * u, 4 * u, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#c7c7d4';
    roundRect(ctx, cx - 6 * u, cy - 1 * u, 12 * u, 9 * u, 2 * u);
    ctx.fill();
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.arc(cx, cy + 3 * u, 1.5 * u, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // twinkling sparkles
    ctx.fillStyle = '#fff6c2';
    for (let i = 0; i < 3; i++) {
      const a = time * 2 + (i * Math.PI * 2) / 3;
      const r = (1 + Math.sin(time * 6 + i)) * 1.2 * u;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 15 * u, cy + Math.sin(a) * 15 * u, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------- Cats ----------

export function drawCat(ctx, cx, cy, T, cat, time) {
  const u = T / 40;
  let alpha = 1;
  let lift = 0;
  if (cat.rescued) {
    // float up, fade away and send out hearts
    alpha = Math.max(0, 1 - cat.rescueTime);
    lift = cat.rescueTime * 20 * u;
    drawRescueHearts(ctx, cx, cy, T, cat.rescueTime);
    if (alpha <= 0) return;
  }

  const bob = Math.sin(time * 3 + cat.wiggle) * 1 * u;
  const { fur, patch } = cat.colors;
  ctx.save();
  ctx.globalAlpha = alpha;
  cy = cy - lift + bob;

  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 14 * u - bob, 10 * u, 3 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  // swishing tail
  const swish = Math.sin(time * 4 + cat.wiggle) * 5 * u;
  ctx.strokeStyle = patch;
  ctx.lineWidth = 3.5 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 7 * u, cy + 9 * u);
  ctx.quadraticCurveTo(cx + 16 * u, cy + 6 * u, cx + 13 * u + swish, cy - 3 * u);
  ctx.stroke();

  // round fluffy body
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 7 * u, 10 * u, 8 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = patch;
  ctx.beginPath();
  ctx.ellipse(cx - 4 * u, cy + 9 * u, 4 * u, 3 * u, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // ears
  for (const side of [-1, 1]) {
    ctx.fillStyle = side === 1 ? patch : fur;
    ctx.beginPath();
    ctx.moveTo(cx + side * 3 * u, cy - 11 * u);
    ctx.lineTo(cx + side * 9 * u, cy - 14 * u);
    ctx.lineTo(cx + side * 8.5 * u, cy - 5 * u);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffb3c8';
    ctx.beginPath();
    ctx.moveTo(cx + side * 4.5 * u, cy - 10.5 * u);
    ctx.lineTo(cx + side * 8 * u, cy - 12.5 * u);
    ctx.lineTo(cx + side * 7.8 * u, cy - 7 * u);
    ctx.closePath();
    ctx.fill();
  }

  // big round head
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(cx, cy - 4 * u, 9 * u, 0, Math.PI * 2);
  ctx.fill();

  // big shiny eyes
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#2e2433';
    ctx.beginPath();
    ctx.ellipse(cx + side * 3.8 * u, cy - 4.5 * u, 2.2 * u, 2.8 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + side * 3.8 * u + 0.8 * u, cy - 5.6 * u, 0.9 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  // blush, nose and little mouth
  ctx.fillStyle = 'rgba(255, 130, 160, 0.5)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + side * 6.5 * u, cy - 1 * u, 1.5 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff7f9f';
  ctx.beginPath();
  ctx.moveTo(cx - 1 * u, cy - 2 * u);
  ctx.lineTo(cx + 1 * u, cy - 2 * u);
  ctx.lineTo(cx, cy - 1 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4a55';
  ctx.lineWidth = 0.8 * u;
  ctx.beginPath();
  ctx.arc(cx - 1 * u, cy - 1 * u, 1 * u, 0, Math.PI);
  ctx.arc(cx + 1 * u, cy - 1 * u, 1 * u, 0, Math.PI);
  ctx.stroke();

  ctx.restore();
}

// Three little hearts floating up from a rescued cat.
export function drawRescueHearts(ctx, cx, cy, T, t) {
  const u = T / 40;
  const alpha = Math.max(0, 1 - t);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, cx + (i - 1) * 9 * u + Math.sin(t * 8 + i) * 2 * u, cy - 10 * u - t * (30 + i * 8) * u, (4 + i) * u, `rgba(255, 90, 140, ${alpha})`);
  }
}

// A round speech bubble with a number or symbol in it (e.g. the jump count).
export function drawBubble(ctx, cx, cy, text) {
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#7a2b55';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a2b55';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  ctx.textAlign = 'left';
}

function drawHeart(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.4, y - size * 0.1, x - size * 0.6, y - size * 1.1, x, y - size * 0.35);
  ctx.bezierCurveTo(x + size * 0.6, y - size * 1.1, x + size * 1.4, y - size * 0.1, x, y + size * 0.9);
  ctx.fill();
}

// ---------- Mee ----------

export function drawMee(ctx, cx, cy, T, mee, walking) {
  const u = T / 40;
  const facing = mee.facing;
  const swing = walking ? Math.sin(mee.walkTime * 18) : 0;
  const bob = walking ? Math.abs(swing) * -1.5 * u : 0;
  const spraying = mee.sprayTime > 0;

  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 17 * u, 10 * u, 3 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  // backpack behind her (unless she faces away from us)
  if (facing !== 'up') {
    const shift = facing === 'left' ? 6 : facing === 'right' ? -6 : 0;
    ctx.fillStyle = COLORS.backpackDark;
    roundRect(ctx, cx - 9 * u + shift * u, cy - 6 * u + bob, 18 * u, 13 * u, 4 * u);
    ctx.fill();
  }

  // legs and high heels
  const legY = cy + 7 * u;
  for (const side of [-1, 1]) {
    const footX = cx + side * 3 * u + side * swing * 2 * u;
    const footY = cy + 15 * u - (side === 1 ? Math.max(0, swing) : Math.max(0, -swing)) * 2 * u;
    ctx.strokeStyle = COLORS.skinDark;
    ctx.lineWidth = 2.4 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + side * 3 * u, legY + bob);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    // shoe
    ctx.fillStyle = COLORS.dressDark;
    roundRect(ctx, footX - 2.5 * u, footY - 0.5 * u, 5 * u, 2.5 * u, 1 * u);
    ctx.fill();
    // little heel
    ctx.fillRect(footX + (side === 1 ? 1.5 : -2.5) * u, footY + 1.5 * u, 1 * u, 2 * u);
  }

  // dress
  ctx.fillStyle = COLORS.dress;
  ctx.beginPath();
  ctx.moveTo(cx - 5 * u, cy - 4 * u + bob);
  ctx.lineTo(cx + 5 * u, cy - 4 * u + bob);
  ctx.lineTo(cx + 10 * u, cy + 8 * u + bob);
  ctx.lineTo(cx - 10 * u, cy + 8 * u + bob);
  ctx.closePath();
  ctx.fill();
  // frilly hem
  ctx.fillStyle = COLORS.dressLight;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 4 * u, cy + 8 * u + bob, 2 * u, 0, Math.PI);
    ctx.fill();
  }
  // waist ribbon
  ctx.fillStyle = COLORS.dressDark;
  ctx.fillRect(cx - 6 * u, cy - 1 * u + bob, 12 * u, 2 * u);

  // backpack in front when she walks away from us
  if (facing === 'up') {
    ctx.fillStyle = COLORS.backpack;
    roundRect(ctx, cx - 7 * u, cy - 5 * u + bob, 14 * u, 12 * u, 3 * u);
    ctx.fill();
    ctx.fillStyle = COLORS.backpackDark;
    roundRect(ctx, cx - 5 * u, cy + 1 * u + bob, 10 * u, 4 * u, 2 * u);
    ctx.fill();
  }

  // arms
  ctx.strokeStyle = COLORS.skinDark;
  ctx.lineWidth = 2.2 * u;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 5 * u, cy - 3 * u + bob);
    ctx.lineTo(cx + side * 8 * u, cy + 3 * u + bob - side * swing * 1.5 * u);
    ctx.stroke();
  }

  // spray nozzle in her hand
  if (spraying) {
    const dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[facing];
    ctx.strokeStyle = COLORS.backpackDark;
    ctx.lineWidth = 2.5 * u;
    ctx.beginPath();
    ctx.moveTo(cx, cy + bob);
    ctx.lineTo(cx + dir[0] * 13 * u, cy + dir[1] * 13 * u + bob);
    ctx.stroke();
  }

  // head
  const hx = cx;
  const hy = cy - 11 * u + bob;
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(hx, hy, 8 * u, 0, Math.PI * 2);
  ctx.fill();

  // hair
  ctx.fillStyle = COLORS.hair;
  if (facing === 'up') {
    ctx.beginPath();
    ctx.arc(hx, hy, 8.3 * u, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(hx, hy - 1 * u, 8.5 * u, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    // side locks
    ctx.fillRect(hx - 8.5 * u, hy - 2 * u, 2.5 * u, 8 * u);
    ctx.fillRect(hx + 6 * u, hy - 2 * u, 2.5 * u, 8 * u);
  }
  // bun and bow on top
  ctx.beginPath();
  ctx.arc(hx, hy - 9 * u, 3.5 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.dress;
  ctx.beginPath();
  ctx.moveTo(hx, hy - 7 * u);
  ctx.lineTo(hx - 5 * u, hy - 10 * u);
  ctx.lineTo(hx - 5 * u, hy - 4 * u);
  ctx.closePath();
  ctx.moveTo(hx, hy - 7 * u);
  ctx.lineTo(hx + 5 * u, hy - 10 * u);
  ctx.lineTo(hx + 5 * u, hy - 4 * u);
  ctx.closePath();
  ctx.fill();

  // face with a smile
  if (facing !== 'up') {
    const look = facing === 'left' ? -2.5 : facing === 'right' ? 2.5 : 0;
    ctx.fillStyle = '#3b2230';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(hx + look * u + side * 3 * u, hy + 0.5 * u, 1.2 * u, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 120, 150, 0.45)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(hx + look * u + side * 5 * u, hy + 3 * u, 1.6 * u, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c2405f';
    ctx.lineWidth = 1.2 * u;
    ctx.beginPath();
    ctx.arc(hx + look * u, hy + 2.5 * u, 2.6 * u, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
}

// ---------- Monsters ----------

export function drawMonster(ctx, cx, cy, T, m, time) {
  const u = T / 40;
  const shaking = m.state === 'shake';
  const wet = m.state === 'wet';
  const spitting = m.state === 'spit';
  const jiggle = shaking ? Math.sin(time * 55) * 2.5 * u : 0;
  const bob = shaking ? 0 : -Math.abs(Math.sin(m.walkTime * (wet ? 4 : 8))) * 1.5 * u;
  const body = wet ? m.dark : m.body;
  const bx = cx + jiggle;
  const by = cy + 2 * u + bob;

  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16 * u, 12 * u, 3 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  // feet
  ctx.fillStyle = m.dark;
  for (const side of [-1, 1]) {
    const step = shaking ? 0 : Math.max(0, Math.sin(m.walkTime * 8 + (side === 1 ? Math.PI : 0))) * 2 * u;
    ctx.beginPath();
    ctx.ellipse(cx + side * 6 * u, cy + 14 * u - step, 4 * u, 2.5 * u, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // furry round body: an outline made of little tufts
  const tufts = 18;
  const fluff = shaking ? 2.5 : wet ? 0.4 : 1.4;
  ctx.fillStyle = body;
  ctx.beginPath();
  for (let i = 0; i <= tufts * 2; i++) {
    const a = (i / (tufts * 2)) * Math.PI * 2;
    const r = (i % 2 === 0 ? 13.5 + fluff : 13) * u;
    const droop = wet && Math.sin(a) > 0 ? Math.sin(a) * 1.5 * u : 0;
    ctx.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.92 + droop);
  }
  ctx.closePath();
  ctx.fill();

  // lighter belly
  ctx.fillStyle = m.belly;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(bx, by + 5 * u, 8 * u, 5 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // two big googly eyes (one bigger than the other)
  const eyes = [
    { x: bx - 5 * u, y: by - 5 * u, r: 5 * u },
    { x: bx + 5.5 * u, y: by - 6 * u, r: 4 * u },
  ];
  for (const eye of eyes) {
    if (shaking) {
      // squeezed shut
      ctx.strokeStyle = '#3b1f33';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(eye.x - eye.r * 0.8, eye.y - eye.r * 0.3);
      ctx.lineTo(eye.x + eye.r * 0.8, eye.y);
      ctx.lineTo(eye.x - eye.r * 0.8, eye.y + eye.r * 0.3);
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, eye.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1b29';
    ctx.beginPath();
    ctx.arc(eye.x + m.dir.dx * eye.r * 0.4, eye.y + m.dir.dy * eye.r * 0.4, eye.r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    if (wet || spitting) {
      // grumpy eyelid
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(eye.x, eye.y, eye.r + 0.5 * u, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
    }
  }

  // big mouth full of big teeth
  const mouthH = spitting ? 7 * u : 4 * u;
  const mouthY = by + 4 * u;
  ctx.fillStyle = spitting ? '#ff7a2f' : '#4a1d36';
  roundRect(ctx, bx - 7.5 * u, mouthY - mouthH / 2, 15 * u, mouthH, 2.5 * u);
  ctx.fill();
  ctx.fillStyle = '#fffdf2';
  for (let i = 0; i < 4; i++) {
    const tx = bx - 6.5 * u + i * 3.5 * u;
    ctx.beginPath();
    ctx.moveTo(tx, mouthY - mouthH / 2);
    ctx.lineTo(tx + 3 * u, mouthY - mouthH / 2);
    ctx.lineTo(tx + 1.5 * u, mouthY - mouthH / 2 + 3 * u);
    ctx.closePath();
    ctx.fill();
  }
  if (spitting) {
    for (let i = 0; i < 3; i++) {
      const tx = bx - 4.5 * u + i * 3.5 * u;
      ctx.beginPath();
      ctx.moveTo(tx, mouthY + mouthH / 2);
      ctx.lineTo(tx + 3 * u, mouthY + mouthH / 2);
      ctx.lineTo(tx + 1.5 * u, mouthY + mouthH / 2 - 2.5 * u);
      ctx.closePath();
      ctx.fill();
    }
  }

  // water: drips when wet, flying droplets when shaking
  ctx.fillStyle = `rgba(${COLORS.water}, 0.9)`;
  if (wet) {
    for (let i = 0; i < 3; i++) {
      const fall = ((time * 1.5 + i / 3) % 1) * 8 * u;
      ctx.beginPath();
      ctx.arc(bx + (i - 1) * 8 * u, by + 10 * u + fall, 1.3 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (shaking) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + time * 3;
      const r = (16 + ((time * 40 + i * 3) % 8)) * u;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, by + Math.sin(a) * r * 0.8, 1.5 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------- Fireballs ----------

export function drawFireball(ctx, cx, cy, T, f, time) {
  const u = T / 40;
  // fading trail behind it
  for (let i = 3; i >= 1; i--) {
    ctx.fillStyle = `rgba(255, ${120 + i * 20}, 40, ${0.35 - i * 0.08})`;
    ctx.beginPath();
    ctx.arc(cx - f.dx * i * 5 * u, cy - f.dy * i * 5 * u, (6 - i) * u, 0, Math.PI * 2);
    ctx.fill();
  }
  const flicker = 1 + Math.sin(time * 40 + f.age * 10) * 0.12;
  ctx.fillStyle = '#ff5a1f';
  ctx.beginPath();
  ctx.arc(cx, cy, 7 * u * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb02e';
  ctx.beginPath();
  ctx.arc(cx + f.dx * 1 * u, cy + f.dy * 1 * u, 4.5 * u * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3a0';
  ctx.beginPath();
  ctx.arc(cx + f.dx * 2 * u, cy + f.dy * 2 * u, 2 * u, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- Water spray ----------

export function drawSpray(ctx, spray, camX, camY, T, time) {
  const fade = 1 - spray.age / spray.life;
  // the stream starts at the end of Mee's hose (fromX/fromY) and ends at
  // the same place as before
  const fx = spray.fromX ?? spray.startX;
  const fy = spray.fromY ?? spray.startY;
  const ahead = (fx - spray.startX) * spray.dx + (fy - spray.startY) * spray.dy;
  const reach = Math.max(0.3, Math.max(0.5, spray.length) + 0.3 - ahead); // tiles
  const shown = Math.min(1, spray.age / 0.12) * reach; // the stream shoots out quickly
  const ox = fx * T + T / 2 - camX;
  const oy = fy * T + T / 2 - camY;
  const perpX = -spray.dy;
  const perpY = spray.dx;
  const count = Math.ceil(reach * 7);

  for (let i = 0; i < count; i++) {
    const along = ((i / count + spray.age * 2.5) % 1) * shown;
    const wobble = Math.sin(i * 1.7 + time * 20) * T * 0.12 * (along / reach);
    const x = ox + spray.dx * along * T + perpX * wobble;
    const y = oy + spray.dy * along * T + perpY * wobble;
    const r = T * (0.06 + 0.04 * (along / reach));
    if (spray.kind === 'bubbles') {
      // see-through bubbles with a shiny edge
      ctx.strokeStyle = `rgba(150, 210, 255, ${0.9 * fade})`;
      ctx.fillStyle = `rgba(220, 240, 255, ${0.35 * fade})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      continue;
    }
    if (spray.kind === 'glitter') ctx.fillStyle = `hsla(${(i * 47 + time * 200) % 360}, 95%, 65%, ${0.95 * fade})`;
    else if (spray.kind === 'paint') ctx.fillStyle = `hsla(${spray.hue}, 85%, 58%, ${0.9 * fade})`;
    else ctx.fillStyle = `rgba(${COLORS.water}, ${0.75 * fade})`;
    ctx.beginPath();
    ctx.arc(x, y, spray.kind === 'paint' ? r * 1.4 : r, 0, Math.PI * 2);
    ctx.fill();
  }

  // splash where the water lands
  if (spray.age > 0.1) {
    const ex = ox + spray.dx * shown * T;
    const ey = oy + spray.dy * shown * T;
    ctx.strokeStyle = spray.kind === 'paint' ? `hsla(${spray.hue}, 85%, 58%, ${0.6 * fade})`
      : spray.kind === 'glitter' ? `rgba(255, 200, 80, ${0.7 * fade})` : `rgba(${COLORS.water}, ${0.6 * fade})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, ey, T * 0.15 + spray.age * T * 0.6, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// A round shield around Mee after she sprays. It matches the spray:
// water, bubbles, glitter or paint. It fades as it runs out.
export function drawShield(ctx, cx, cy, T, shield, time) {
  const fade = Math.min(1, shield.time / 0.5);
  const r = T * 0.72;
  ctx.save();
  ctx.globalAlpha = 0.9 * fade;
  let ring = `rgb(${COLORS.water})`;
  let fill = 'rgba(150, 210, 255, 0.22)';
  if (shield.kind === 'bubbles') { ring = '#ffffff'; fill = 'rgba(200, 235, 255, 0.3)'; }
  if (shield.kind === 'glitter') { ring = `hsl(${(time * 240) % 360}, 95%, 65%)`; fill = 'rgba(255, 200, 240, 0.25)'; }
  if (shield.kind === 'paint') { ring = `hsl(${(time * 60) % 360}, 85%, 58%)`; fill = 'rgba(255, 220, 150, 0.22)'; }
  ctx.fillStyle = fill;
  ctx.strokeStyle = ring;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy - T * 0.1, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // little sparkles going around
  for (let i = 0; i < 4; i++) {
    const a = time * 3 + (i * Math.PI) / 2;
    ctx.fillStyle = shield.kind === 'glitter' ? `hsl(${i * 90}, 95%, 70%)` : '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r, cy - T * 0.1 + Math.sin(a) * r, T * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- Heads-up display ----------

export function drawHud(ctx, { level, hearts, maxHearts, water, catsRescued, catsTotal, time, infinite, sprayIcon = '💧', infiniteWater = false }) {
  const heartsWidth = infinite ? 60 : maxHearts * 24;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  roundRect(ctx, 12, 12, 440 + heartsWidth, 46, 14);
  ctx.fill();
  ctx.fillStyle = '#7a2b55';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Level ${level}`, 26, 35);
  let x = 116;

  // hearts: full ones are pink, lost ones are pale
  if (infinite) {
    // Super Mee infinite hearts: one big heart and an infinity sign
    drawHeart(ctx, x + 12, 35, 11, '#ff4f8b');
    ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
    ctx.fillText('∞', x + 28, 32);
  } else {
    for (let i = 0; i < maxHearts; i++) {
      drawHeart(ctx, x + 10 + i * 24, 35, 9, i < hearts ? '#ff4f8b' : '#f1d3df');
    }
  }
  x += heartsWidth + 14;

  // cats rescued
  ctx.fillStyle = '#7a2b55';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText(`🐱 ${catsRescued}/${catsTotal}`, x, 35);
  x += 86;

  // timer
  ctx.fillText(`⏱ ${formatTime(time)}`, x, 35);
  x += 92;

  // water meter
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillText(sprayIcon, x, 35);
  ctx.fillStyle = '#d7ecff';
  roundRect(ctx, x + 22, 27, 106, 16, 8);
  ctx.fill();
  ctx.fillStyle = `rgb(${COLORS.water})`;
  roundRect(ctx, x + 22, 27, Math.max(16, 106 * water), 16, 8);
  ctx.fill();
  if (infiniteWater) {
    // Magic Spray: the tank never runs out
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('∞', x + 75, 34);
    ctx.textAlign = 'left';
  }
}

// A short message at the bottom of the screen, e.g. "Rescue all the cats first!"
export function drawHint(ctx, text, alpha) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  const textWidth = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(122, 43, 85, 0.9)';
  roundRect(ctx, w / 2 - textWidth / 2 - 18, h - 62, textWidth + 36, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h - 42);
  ctx.restore();
}

// The "Level complete" card with time, cats, points and stars.
export function drawSummary(ctx, summary, time) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = 'rgba(122, 43, 85, 0.35)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff7fb';
  roundRect(ctx, w / 2 - 230, h / 2 - 170, 460, 340, 26);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7a2b55';
  ctx.font = 'bold 32px "Trebuchet MS", sans-serif';
  ctx.fillText(`Level ${summary.level} complete!`, w / 2, h / 2 - 125);

  // stars pop in one by one (and a blue Freeze Star if every monster was sprayed)
  const shift = summary.freezeStar ? -32 : 0;
  for (let i = 0; i < 3; i++) {
    const appear = Math.min(1, Math.max(0, (time - 0.3 - i * 0.3) * 4));
    const earned = i < summary.stars;
    drawStar(ctx, w / 2 + shift + (i - 1) * 64, h / 2 - 60, 24 * (earned ? appear : 1), earned ? '#ffc93c' : '#eadde4');
  }
  if (summary.freezeStar) {
    const appear = Math.min(1, Math.max(0, (time - 1.2) * 4));
    drawFreezeStar(ctx, w / 2 + shift + 2 * 64, h / 2 - 60, 26 * appear);
    ctx.fillStyle = '#2f8fe0';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.globalAlpha = appear;
    ctx.fillText('Freeze Star: you sprayed every monster!', w / 2, h / 2 - 24);
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = '#7a2b55';
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText(`Time: ${formatTime(summary.time)}   (par ${formatTime(summary.parTime)})`, w / 2, h / 2 + 5);
  ctx.fillText(`Cats rescued: ${summary.catsRescued} × ${POINTS_PER_CAT} = ${summary.catPoints}`, w / 2, h / 2 + 37);
  ctx.fillText(`Speed bonus: ${summary.timeBonus}`, w / 2, h / 2 + 69);
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  let coinText = summary.bonus ? `+${summary.coins} coins, doubled!` : `+${summary.coins ?? 0} coins`;
  if (summary.treasure) coinText += `, +${summary.treasure} treasure`;
  ctx.fillText(`Points: ${summary.total}   (${coinText})`, w / 2, h / 2 + 105);

  if (time > 1.2) {
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4);
    ctx.fillText(forTouch('▶ next level  ·  🏠 main screen', 'Space: next level  ·  M: main screen'), w / 2, h / 2 + 145);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left';
}

// A blue star with a white snowflake: the bonus Freeze Star.
export function drawFreezeStar(ctx, cx, cy, r) {
  if (r <= 0) return;
  drawStar(ctx, cx, cy, r, '#6cc4ff');
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, r * 0.1);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    ctx.moveTo(cx - Math.cos(a) * r * 0.35, cy + r * 0.05 - Math.sin(a) * r * 0.35);
    ctx.lineTo(cx + Math.cos(a) * r * 0.35, cy + r * 0.05 + Math.sin(a) * r * 0.35);
  }
  ctx.stroke();
  ctx.restore();
}

function drawStar(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawBanner(ctx, title, subtitle) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = 'rgba(122, 43, 85, 0.35)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff7fb';
  roundRect(ctx, w / 2 - 220, h / 2 - 70, 440, 140, 24);
  ctx.fill();
  ctx.fillStyle = '#7a2b55';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillText(title, w / 2, h / 2 - 18);
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillText(subtitle, w / 2, h / 2 + 28);
  ctx.textAlign = 'left';
}

// ---------- helpers ----------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
