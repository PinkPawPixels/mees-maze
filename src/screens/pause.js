// The pause menu, shown over the maze when you press Esc or P while playing.
// Up/Down pick a button, Space or Enter (or a click) presses it.

import { wasPressed, takeClicks } from '../input.js';

const W = 960;
const H = 640;
const PINK = '#7a2b55';
const BUTTON_W = 320;
const BUTTON_H = 52;
const GAP = 14;

export function createPause() {
  return { picked: 0, hitAreas: [] };
}

function buttons(save) {
  return [
    { id: 'resume', label: 'Keep playing' },
    { id: 'restart', label: 'Start level again' },
    { id: 'sound', label: `Sound effects: ${save.sound ? 'On' : 'Off'}` },
    { id: 'music', label: `Music: ${save.music ? 'On' : 'Off'}` },
    { id: 'menu', label: 'Main screen' },
  ];
}

// Returns the id of the pressed button, or null.
export function updatePause(pause, save) {
  const list = buttons(save);
  for (const click of takeClicks()) {
    const hit = pause.hitAreas.find((a) =>
      click.x >= a.x && click.x <= a.x + a.w && click.y >= a.y && click.y <= a.y + a.h);
    if (hit) {
      pause.picked = hit.index;
      return list[hit.index].id;
    }
  }
  if (wasPressed('ArrowDown')) pause.picked = (pause.picked + 1) % list.length;
  if (wasPressed('ArrowUp')) pause.picked = (pause.picked + list.length - 1) % list.length;
  if (wasPressed(' ') || wasPressed('Enter')) return list[pause.picked].id;
  if (wasPressed('Escape') || wasPressed('p') || wasPressed('P')) return 'resume';
  return null;
}

export function drawPause(ctx, pause, save) {
  ctx.fillStyle = 'rgba(122, 43, 85, 0.45)';
  ctx.fillRect(0, 0, W, H);
  const list = buttons(save);
  const boxH = 110 + list.length * (BUTTON_H + GAP);
  const boxY = (H - boxH) / 2;
  ctx.fillStyle = '#fff7fb';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 220, boxY, 440, boxH, 26);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PINK;
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillText('Paused', W / 2, boxY + 50);

  pause.hitAreas = [];
  list.forEach((b, i) => {
    const x = W / 2 - BUTTON_W / 2;
    const y = boxY + 95 + i * (BUTTON_H + GAP);
    const picked = i === pause.picked;
    ctx.fillStyle = picked ? '#ff6fa8' : '#ffe3ef';
    ctx.beginPath();
    ctx.roundRect(x, y, BUTTON_W, BUTTON_H, 26);
    ctx.fill();
    ctx.fillStyle = picked ? '#ffffff' : PINK;
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(b.label, W / 2, y + BUTTON_H / 2 + 1);
    pause.hitAreas.push({ x, y, w: BUTTON_W, h: BUTTON_H, index: i });
  });
  ctx.textAlign = 'left';
}
