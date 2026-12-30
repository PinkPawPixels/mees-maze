import { propPicture, hasPropArt, preloadPropArt } from './prop-art.js';

// Things Mee can eat, drink or hold. They are free: pick one in Mee's House
// ("Treats & toys") and Mee eats it, drinks it or carries it around.
// A toy she is holding goes with her into the mazes too.
export const PROPS = [
  { id: 'icecream', name: 'Ice Cream', emoji: '🍦', use: 'eat' },
  { id: 'cupcake', name: 'Cupcake', emoji: '🧁', use: 'eat' },
  { id: 'strawberry', name: 'Strawberry', emoji: '🍓', use: 'eat' },
  { id: 'cookie', name: 'Cookie', emoji: '🍪', use: 'eat' },
  { id: 'shake', name: 'Milk Shake', emoji: '🥤', use: 'drink' },
  { id: 'cocoa', name: 'Hot Cocoa', emoji: '☕', use: 'drink' },
  { id: 'balloon', name: 'Balloon', emoji: '🎈', use: 'hold' },
  { id: 'teddy', name: 'Teddy Bear', emoji: '🧸', use: 'hold' },
  { id: 'wand', name: 'Magic Wand', emoji: '🪄', use: 'hold' },
  { id: 'flower', name: 'Flower', emoji: '🌸', use: 'hold' },
];
// Super Mee (Dream House plan): lots more, page after page.
const SUPER = {
  eat: [
    ['donut', 'Donut', '🍩'], ['pizza', 'Pizza', '🍕'], ['burger', 'Burger', '🍔'], ['fries', 'Fries', '🍟'],
    ['taco', 'Taco', '🌮'], ['sushi', 'Sushi', '🍣'], ['noodles', 'Noodles', '🍜'], ['pancakes', 'Pancakes', '🥞'],
    ['waffle', 'Waffle', '🧇'], ['cake', 'Cake', '🎂'], ['pie', 'Pie', '🥧'], ['lollipop', 'Lollipop', '🍭'],
    ['candy', 'Candy', '🍬'], ['choc', 'Chocolate', '🍫'], ['popcorn', 'Popcorn', '🍿'], ['watermelon', 'Watermelon', '🍉'],
    ['banana', 'Banana', '🍌'], ['grapes', 'Grapes', '🍇'], ['apple', 'Apple', '🍎'], ['peach', 'Peach', '🍑'],
    ['cherries', 'Cherries', '🍒'], ['pineapple', 'Pineapple', '🍍'], ['corn', 'Corn', '🌽'], ['carrot', 'Carrot', '🥕'],
    ['pretzel', 'Pretzel', '🥨'], ['croissant', 'Croissant', '🥐'], ['dumpling', 'Dumpling', '🥟'], ['shaved', 'Shaved Ice', '🍧'],
  ],
  drink: [
    ['juice', 'Juice Box', '🧃'], ['milk', 'Milk', '🥛'], ['bubbletea', 'Bubble Tea', '🧋'], ['tea', 'Tea', '🍵'],
    ['coconut', 'Coconut', '🥥'], ['lemonade', 'Lemonade', '🍋'],
  ],
  hold: [
    ['unicorn', 'Toy Unicorn', '🦄'], ['star', 'Shooting Star', '🌟'], ['crystal', 'Crystal Ball', '🔮'], ['kite', 'Kite', '🪁'],
    ['ball', 'Beach Ball', '⚽'], ['robot', 'Toy Robot', '🤖'], ['dino', 'Toy Dino', '🦖'], ['bunny', 'Toy Bunny', '🐰'],
    ['umbrella', 'Umbrella', '☂️'], ['gift', 'Present', '🎁'], ['trophy', 'Trophy', '🏆'], ['guitar', 'Guitar', '🎸'],
    ['book', 'Story Book', '📖'], ['paint', 'Paint Brush', '🖌️'], ['sunflower', 'Sunflower', '🌻'], ['rose', 'Rose', '🌹'],
    ['bubbles', 'Bubble Wand', '🫧'], ['rainbow', 'Rainbow', '🌈'], ['butterfly', 'Butterfly', '🦋'], ['crown', 'Crown', '👑'],
    ['fish', 'Goldfish', '🐠'], ['puppy', 'Toy Puppy', '🐶'], ['ribbon', 'Ribbon', '🎀'], ['diamond', 'Diamond', '💎'],
  ],
};
export const SUPER_PROPS = Object.entries(SUPER).flatMap(([use, list]) =>
  list.map(([id, name, emoji]) => ({ id, name, emoji, use, super: true })));
export const ALL_PROPS = [...PROPS, ...SUPER_PROPS];

export const PROP_USE_WORDS = { eat: 'Eat it', drink: 'Drink it', hold: 'Hold it' };

export function propById(id) {
  return ALL_PROPS.find((p) => p.id === id) || null;
}

// Draws a prop (an emoji picture) centred on (x, y).
// Pictures are drawn like Mee (see prop-art.js); the emoji is only a
// stand-in for the moment before a picture has loaded.
export function drawProp(ctx, id, x, y, size, alpha = 1) {
  const p = propById(id);
  if (!p && !hasPropArt(id)) return; // (weapons have pictures but are not props)
  ctx.save();
  ctx.globalAlpha *= alpha;
  const pic = propPicture(id);
  if (pic) {
    const s = size * 1.1;
    ctx.drawImage(pic, x - s / 2, y - s / 2, s, s);
  } else if (p && !hasPropArt(id)) {
    ctx.font = `${Math.round(size)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.emoji, x, y);
  }
  ctx.restore();
}

// A held toy next to Mee's hand. A balloon floats up on its string.
//   cx, bottom: where Mee stands; T: her size unit; side: -1 left, 1 right
export function drawHeldProp(ctx, id, cx, bottom, T, side, time) {
  if (!propById(id) && !hasPropArt(id)) return;
  const hx = cx + side * T * 0.26;
  const hy = bottom - T * 0.42;
  if (id === 'balloon') {
    const bx = hx + Math.sin(time * 1.6) * T * 0.06;
    const by = hy - T * 0.95;
    ctx.strokeStyle = '#7a6a80';
    ctx.lineWidth = Math.max(1, T * 0.025);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.quadraticCurveTo(hx + side * T * 0.1, hy - T * 0.4, bx, by + T * 0.22);
    ctx.stroke();
    drawProp(ctx, id, bx, by, T * 0.55);
    return;
  }
  const wobble = Math.sin(time * 3) * 0.08;
  ctx.save();
  ctx.translate(hx, hy - T * 0.08);
  ctx.rotate(side * (0.2 + wobble));
  drawProp(ctx, id, 0, 0, T * 0.42);
  ctx.restore();
}

preloadPropArt();
