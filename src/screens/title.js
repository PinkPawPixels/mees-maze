// The title screen: the first thing you see. Mee bounces in the middle
// while cats and monsters wander along the bottom.
// Any key or a click goes on to the main screen.

import { forTouch } from '../touch.js';
import { drawSprite, spritesReady, frameAt } from '../art/sprites.js';
import { meeSheetFor } from '../art/outfits.js';

const W = 960;
const H = 640;
const PINK = '#7a2b55';

const PARADE = [
  { sheet: 'cat_peach', anim: 'happy', speed: 70 },
  { sheet: 'cat_snow', anim: 'happy', speed: 70 },
  { sheet: 'monster_blorp', anim: 'walk_right', speed: 70 },
  { sheet: 'cat_mochi', anim: 'happy', speed: 70 },
  { sheet: 'monster_fuzzbo', anim: 'walk_right', speed: 70 },
  { sheet: 'cat_cocoa', anim: 'happy', speed: 70 },
  { sheet: 'monster_rumba', anim: 'walk_right', speed: 70 },
  { sheet: 'cat_ash', anim: 'happy', speed: 70 },
];

export function drawTitle(ctx, time, save) {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, '#ffd6ea');
  gradient.addColorStop(1, '#ffe9d6');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // soft bubbles drifting up
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  for (let i = 0; i < 18; i++) {
    const x = (i * 137) % W;
    const y = H - (((time * (20 + (i % 5) * 8)) + i * 90) % (H + 60)) + 30;
    ctx.beginPath();
    ctx.arc(x, y, 8 + (i % 4) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // the name, bobbing gently
  const bob = Math.sin(time * 2) * 6;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 116px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText("Mee's Maze", W / 2 + 5, 140 + bob + 6);
  ctx.fillStyle = '#ff5f9e';
  ctx.fillText("Mee's Maze", W / 2, 140 + bob);
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PINK;
  ctx.fillText('Rescue the cats, dodge the monsters, find the door!', W / 2, 235);

  if (spritesReady()) {
    // Mee jumping for joy
    drawSprite(ctx, meeSheetFor(save.wearing), 'jump', frameAt('mee', 'jump', time), W / 2, 450, 190);
    // the parade along the bottom
    PARADE.forEach((p, i) => {
      const x = ((time * p.speed + i * 130) % (W + 200)) - 100;
      drawSprite(ctx, p.sheet, p.anim, frameAt(p.sheet, p.anim, time), x, H - 22, 80);
    });
  }

  // blinking "press start"
  if (Math.floor(time * 1.6) % 2 === 0) {
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PINK;
    ctx.fillText(forTouch('Tap to start', 'Press Space or click to start'), W / 2, 500);
  }
  ctx.textAlign = 'left';
}
