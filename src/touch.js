// On-screen buttons for phones and tablets. They only appear on touch
// screens. Each one simply "presses" the matching key, so the rest of the
// game doesn't need to know about them.

let touchScreen = window.matchMedia('(pointer: coarse)').matches;
window.addEventListener('touchstart', () => { touchScreen = true; }, { passive: true });

// Picks the right words: one for keyboards, one for touch screens.
export function forTouch(touchWords, keyboardWords) {
  return touchScreen ? touchWords : keyboardWords;
}

function sendKey(type, key) {
  window.dispatchEvent(new KeyboardEvent(type, { key }));
}

const pad = document.createElement('div');
pad.id = 'touch-pad';
pad.innerHTML = '<i class="up">▲</i><i class="left">◀</i><i class="right">▶</i><i class="down">▼</i>';
const buttons = document.createElement('div');
buttons.id = 'touch-buttons';
document.body.append(pad, buttons);

// ---------- arrows: slide your thumb to change direction ----------
let direction = null; // the arrow key being held
let thumb = null;     // which finger is on the pad

function hold(key) {
  if (key === direction) return;
  if (direction) sendKey('keyup', direction);
  direction = key;
  if (key) sendKey('keydown', key);
  pad.dataset.direction = key || '';
}

function aim(event) {
  const box = pad.getBoundingClientRect();
  const x = event.clientX - (box.left + box.width / 2);
  const y = event.clientY - (box.top + box.height / 2);
  if (Math.hypot(x, y) < box.width * 0.1) return; // the middle: keep going
  if (Math.abs(x) > Math.abs(y)) hold(x > 0 ? 'ArrowRight' : 'ArrowLeft');
  else hold(y > 0 ? 'ArrowDown' : 'ArrowUp');
}

pad.addEventListener('pointerdown', (event) => {
  if (thumb !== null) return;
  thumb = event.pointerId;
  pad.setPointerCapture(thumb);
  aim(event);
});
pad.addEventListener('pointermove', (event) => { if (event.pointerId === thumb) aim(event); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  pad.addEventListener(type, (event) => {
    if (event.pointerId !== thumb) return;
    thumb = null;
    hold(null);
  });
}

// ---------- the other buttons ----------
function addButton(name, key, label, picture) {
  const b = document.createElement('button');
  b.className = name;
  b.textContent = picture;
  b.setAttribute('aria-label', label);
  b.addEventListener('pointerdown', () => sendKey('keydown', key));
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(type, () => sendKey('keyup', key));
  buttons.append(b);
  return b;
}
const pause = addButton('pause', 'p', 'Pause', 'II');
const magic = addButton('small magic', 'c', 'Change spray', '🎨');
const weapon = addButton('small weapon', 'x', 'Swing', '⚔️');
const spray = addButton('spray', ' ', 'Spray water', '💦');
const home = addButton('small home', 'm', 'Main screen', '🏠');
const next = addButton('next', ' ', 'Keep playing', '▶');

// Called every frame: show only the buttons that do something right now.
export function updateTouch(game) {
  const level = touchScreen && game.mode === 'level' && !game.paused;
  const playing = level && game.state === 'playing';
  const finished = level && (game.state === 'levelDone' || game.state === 'lost');
  pad.hidden = !playing;
  for (const b of [pause, spray]) b.hidden = !playing;
  magic.hidden = !(playing && game.magic);
  weapon.hidden = !(playing && game.weapon);
  for (const b of [home, next]) b.hidden = !finished;
  if (!playing && direction) { thumb = null; hold(null); }
}
