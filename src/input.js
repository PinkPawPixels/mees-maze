// Keeps track of which keys the player is pressing.

const ARROWS = {
  ArrowUp:    { name: 'up',    dx: 0,  dy: -1 },
  ArrowDown:  { name: 'down',  dx: 0,  dy: 1 },
  ArrowLeft:  { name: 'left',  dx: -1, dy: 0 },
  ArrowRight: { name: 'right', dx: 1,  dy: 0 },
};

const held = new Set();      // keys being held down right now
const pressed = new Set();   // keys pressed since the last frame
let arrowOrder = [];         // held arrow keys, newest last
let tapped = null;           // last arrow pressed that hasn't been used yet

window.addEventListener('keydown', (event) => {
  const key = event.key;
  // Stop the arrow keys and space bar from scrolling the page.
  if (key in ARROWS || key === ' ' || key === 'Tab') event.preventDefault();
  if (!held.has(key)) pressed.add(key);
  held.add(key);
  if (key in ARROWS) {
    arrowOrder = arrowOrder.filter((k) => k !== key);
    arrowOrder.push(key);
    tapped = key; // remember quick taps so they still move Mee one step
  }
});

window.addEventListener('keyup', (event) => {
  held.delete(event.key);
  arrowOrder = arrowOrder.filter((k) => k !== event.key);
});

// If the window loses focus, forget everything so Mee doesn't keep walking.
window.addEventListener('blur', () => {
  held.clear();
  tapped = null;
  arrowOrder = [];
});

// The direction Mee should walk next: the arrow key held most recently, or
// an arrow that was tapped quickly and already let go. Null if none.
export function takeDirection() {
  const key = arrowOrder[arrowOrder.length - 1] || tapped;
  tapped = null;
  return key ? ARROWS[key] : null;
}

// True only on the frame the key went down.
export function wasPressed(key) {
  return pressed.has(key);
}

// Call once at the end of every frame.
export function endFrame() {
  pressed.clear();
}

// ---------- Mouse ----------
// Clicks and scroll-wheel turns on the game canvas, in canvas pixels.

const clicks = [];
let wheel = 0;

export function trackMouse(canvas) {
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clicks.push({
      x: ((event.clientX - rect.left) * canvas.width) / rect.width,
      y: ((event.clientY - rect.top) * canvas.height) / rect.height,
    });
  });
  // Touch screens: swiping up or down scrolls, like the wheel.
  let lastY = null;
  canvas.addEventListener('touchstart', (event) => { lastY = event.touches[0].clientY; }, { passive: true });
  canvas.addEventListener('touchmove', (event) => {
    const y = event.touches[0].clientY;
    wheel += ((lastY - y) * canvas.height) / canvas.getBoundingClientRect().height;
    lastY = y;
  }, { passive: true });
  canvas.addEventListener('wheel', (event) => {
    wheel += event.deltaY;
    event.preventDefault();
  }, { passive: false });
}

// All clicks since last time (and forget them).
export function takeClicks() {
  return clicks.splice(0, clicks.length);
}

export function takeWheel() {
  const amount = wheel;
  wheel = 0;
  return amount;
}

// True if any key went down this frame.
export function anyKeyPressed() {
  return pressed.size > 0;
}
