// Pictures of Mee's treats and toys, drawn in the same style as Mee:
// a dark plum outline, bright flat colours, a shiny highlight, and cute
// faces on some of them. Each picture is an SVG in a 100 x 100 box.
const OUT = '#4a2340';
const S = `stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;

const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S}/>`;
const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${S}/>`;
const p = (d, f = 'none') => `<path d="${d}" fill="${f}" ${S}/>`;
const r = (x, y, w, h, rx, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S}/>`;
const l = (x1, y1, x2, y2, w = 2.6, col = OUT) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
// a thick coloured line with an outline (sticks, straws, stems)
const stick = (x1, y1, x2, y2, col, w = 5) => l(x1, y1, x2, y2, w + 5.2) + l(x1, y1, x2, y2, w, col);
// shiny spot
const hi = (x, y, rx, ry = rx, rot = -30) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".65" transform="rotate(${rot} ${x} ${y})"/>`;
// cute face: two eyes, a smile and pink cheeks
const face = (x, y, s = 1) =>
  `<circle cx="${x - 7 * s}" cy="${y}" r="${2.4 * s}" fill="${OUT}"/><circle cx="${x + 7 * s}" cy="${y}" r="${2.4 * s}" fill="${OUT}"/>` +
  `<path d="M${x - 3 * s} ${y + 3 * s} Q${x} ${y + 6 * s} ${x + 3 * s} ${y + 3 * s}" fill="none" stroke="${OUT}" stroke-width="${1.8 * s}" stroke-linecap="round"/>` +
  `<ellipse cx="${x - 11 * s}" cy="${y + 4 * s}" rx="${3 * s}" ry="${2 * s}" fill="#ff8db5" opacity=".8"/>` +
  `<ellipse cx="${x + 11 * s}" cy="${y + 4 * s}" rx="${3 * s}" ry="${2 * s}" fill="#ff8db5" opacity=".8"/>`;
const sprinkles = (list) => list.map(([x, y, a, col]) =>
  `<rect x="${x - 3}" y="${y - 1.2}" width="6" height="2.4" rx="1.2" fill="${col}" transform="rotate(${a} ${x} ${y})"/>`).join('');
const star = (x, y, R, f, rIn = R * 0.45) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rr = i % 2 ? rIn : R;
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
  }
  return p(d + 'Z', f);
};
const heart = (x, y, s, f) =>
  p(`M${x} ${y + 9 * s} C${x - 14 * s} ${y} ${x - 10 * s} ${y - 12 * s} ${x} ${y - 5 * s} C${x + 10 * s} ${y - 12 * s} ${x + 14 * s} ${y} ${x} ${y + 9 * s}Z`, f);
const petals = (x, y, n, R, pr, f) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return c((x + Math.cos(a) * R).toFixed(1), (y + Math.sin(a) * R).toFixed(1), pr, f);
}).join('');
const leaf = (x, y, a, f = '#5fc46b', s = 1) =>
  `<g transform="rotate(${a} ${x} ${y})">${p(`M${x} ${y} Q${x + 10 * s} ${y - 9 * s} ${x + 20 * s} ${y} Q${x + 10 * s} ${y + 9 * s} ${x} ${y}Z`, f)}</g>`;

const ART = {
  // ---------- to eat ----------
  icecream: () =>
    p('M32 48 L50 92 L68 48Z', '#f0b35e') + l(38, 56, 60, 56, 1.8) + l(41, 66, 58, 66, 1.8) + l(45, 76, 55, 76, 1.8) +
    c(50, 36, 19, '#ff9cc6') + p('M31 44 Q36 52 41 46 Q46 53 51 46 Q56 53 61 46 Q66 52 69 44', '#ff9cc6') +
    hi(43, 28, 5, 3) + face(50, 38, 0.8) + c(50, 15, 5, '#ff4f6d'),
  cupcake: () =>
    p('M27 56 L34 90 L66 90 L73 56Z', '#ff8ab8') + l(40, 58, 43, 89, 1.8) + l(50, 58, 50, 89, 1.8) + l(60, 58, 57, 89, 1.8) +
    p('M22 58 Q20 44 34 42 Q32 28 50 27 Q68 28 66 42 Q80 44 78 58Z', '#fff3d6') +
    sprinkles([[36, 46, 20, '#3cc4bf'], [52, 36, -30, '#ff5fa2'], [64, 50, 60, '#ffd23f'], [44, 52, -10, '#9b6bff']]) +
    c(50, 22, 6, '#ff4f6d') + hi(48, 20, 2),
  strawberry: () =>
    p('M50 92 C22 76 18 46 32 34 Q50 26 68 34 C82 46 78 76 50 92Z', '#ff4f6d') +
    [[36, 50], [62, 50], [44, 66], [58, 68], [50, 80], [34, 64], [66, 64]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="#ffe27a"/>`).join('') +
    p('M30 34 L40 22 L46 32 L50 16 L54 32 L60 22 L70 34 Q50 42 30 34Z', '#5fc46b') + hi(36, 46, 5, 3) + face(50, 54, 0.8),
  cookie: () =>
    c(50, 52, 34, '#e3a95c') + c(36, 40, 5, '#6b3a22') + c(60, 36, 4, '#6b3a22') + c(64, 58, 5, '#6b3a22') +
    c(42, 66, 4, '#6b3a22') + c(52, 52, 3, '#6b3a22') + c(30, 58, 3, '#6b3a22') + hi(38, 28, 6, 3),
  donut: () =>
    `<path d="M50 18 A34 32 0 1 1 49.9 18Z M50 42 A10 9 0 1 0 50.1 42Z" fill="#e3a95c" fill-rule="evenodd" ${S}/>` +
    `<path d="M20 46 Q22 22 50 21 Q78 22 80 46 Q76 58 70 52 Q64 62 58 54 Q55 46 50 43 Q42 44 40 54 Q34 62 30 54 Q24 58 20 46Z" fill="#ff8ab8" ${S}/>` +
    `<ellipse cx="50" cy="46" rx="10" ry="8" fill="#fff7fb" ${S}/>` +
    sprinkles([[32, 34, 30, '#3cc4bf'], [44, 28, -20, '#ffd23f'], [62, 30, 50, '#9b6bff'], [70, 42, -40, '#fff'], [28, 46, 70, '#ffd23f']]) + hi(36, 28, 6, 3),
  pizza: () =>
    p('M50 92 L20 22 Q50 10 80 22Z', '#ffd25e') + p('M18 22 Q50 6 82 22 Q84 30 78 30 Q50 18 22 30 Q16 30 18 22Z', '#d98a3d') +
    c(44, 40, 7, '#e8473f') + c(60, 52, 6, '#e8473f') + c(48, 66, 5, '#e8473f') + leaf(54, 36, 20, '#5fc46b', 0.5) + hi(36, 34, 4, 2),
  burger: () =>
    p('M20 48 Q20 18 50 18 Q80 18 80 48Z', '#f0a94e') + [[38, 28], [52, 26], [62, 34], [44, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.4" fill="#fff3d6"/>`).join('') +
    p('M16 50 Q26 58 34 50 Q42 58 50 50 Q58 58 66 50 Q74 58 84 50 L84 54 L16 54Z', '#6fd46b') +
    p('M22 54 L78 54 L72 64 L62 58 L54 66 L46 58 L36 64 L28 58Z', '#ffd23f') +
    r(18, 58, 64, 12, 6, '#8a4b2a') + p('M20 72 L80 72 Q80 86 66 86 L34 86 Q20 86 20 72Z', '#f0a94e') + hi(34, 26, 7, 3),
  fries: () =>
    [[30, 18, -10], [40, 12, -4], [50, 10, 0], [60, 12, 5], [70, 18, 10], [36, 22, -6], [64, 22, 6]].map(([x, y, a]) =>
      `<rect x="${x - 4}" y="${y}" width="8" height="42" rx="2" fill="#ffd23f" ${S} transform="rotate(${a} ${x} ${y + 40})"/>`).join('') +
    p('M22 44 L78 44 L70 92 L30 92Z', '#ff4f6d') + face(50, 66, 0.9),
  taco: () =>
    p('M14 76 Q14 30 50 30 Q86 30 86 76Z', '#ffd25e') +
    p('M18 58 Q26 40 34 50 Q40 36 50 46 Q58 34 66 48 Q74 38 82 58', '#6fd46b') + c(36, 48, 5, '#e8473f') + c(60, 46, 5, '#e8473f') +
    p('M14 76 Q14 42 50 42 Q86 42 86 76Z', '#ffd25e') + face(50, 60, 0.8) + hi(30, 54, 5, 3),
  sushi: () =>
    e(50, 62, 32, 20, '#fffaf2') + p('M18 54 Q20 30 50 30 Q80 30 82 54 Q50 64 18 54Z', '#ff8a5c') +
    l(34, 36, 40, 50, 2, '#ffd0b8') + l(50, 32, 54, 50, 2, '#ffd0b8') + l(66, 36, 68, 50, 2, '#ffd0b8') +
    r(44, 46, 12, 34, 2, '#2f4a3a') + face(50, 66, 0.7).replace(/#ff8db5/g, '#ffb3cf'),
  noodles: () =>
    stick(62, 10, 46, 52, '#e3a95c', 4) + stick(72, 14, 52, 52, '#e3a95c', 4) +
    p('M30 44 Q36 30 44 44 Q50 30 56 44 Q62 30 70 44', '#ffe9a6') + p('M16 46 L84 46 Q82 86 50 86 Q18 86 16 46Z', '#ff8ab8') +
    p('M28 62 Q50 70 72 62', 'none') + c(36, 40, 6, '#fffaf2') + face(50, 60, 0.9),
  pancakes: () =>
    e(50, 78, 34, 10, '#e3a95c') + e(50, 66, 32, 10, '#f0b35e') + e(50, 54, 30, 10, '#e3a95c') + e(50, 42, 28, 10, '#f0b35e') +
    p('M24 42 Q24 58 30 60 Q34 50 40 56 Q46 64 52 54 Q60 62 66 52 Q74 58 76 42', '#a8541e') + r(42, 30, 16, 10, 3, '#fff3a6') + hi(40, 38, 5, 2, 0),
  waffle: () =>
    r(20, 20, 60, 60, 12, '#f0b35e') +
    [32, 44, 56, 68].map((v) => l(v, 22, v, 78, 2) + l(22, v, 78, v, 2)).join('') +
    r(40, 40, 18, 12, 3, '#fff3a6'),
  cake: () =>
    r(18, 52, 64, 34, 6, '#ff9cc6') + r(28, 30, 44, 24, 6, '#fff3d6') +
    p('M18 58 Q26 66 34 58 Q42 66 50 58 Q58 66 66 58 Q74 66 82 58', 'none') + p('M28 36 Q36 44 44 36 Q52 44 60 36 Q68 44 72 36', 'none') +
    stick(50, 14, 50, 30, '#7fd3ff', 4) + p('M50 4 Q56 10 50 14 Q44 10 50 4Z', '#ffd23f') +
    c(30, 72, 3, '#ff4f6d') + c(50, 74, 3, '#3cc4bf') + c(70, 72, 3, '#9b6bff') + face(50, 44, 0.6),
  pie: () =>
    p('M14 52 L86 52 Q82 84 50 84 Q18 84 14 52Z', '#e3a95c') + e(50, 52, 36, 14, '#c2413f') +
    l(30, 44, 30, 62, 5, '#f0b35e') + l(50, 39, 50, 66, 5, '#f0b35e') + l(70, 44, 70, 62, 5, '#f0b35e') +
    l(18, 52, 82, 52, 5, '#f0b35e') + e(50, 52, 36, 14, 'none') + hi(32, 72, 5, 2, 0),
  lollipop: () =>
    stick(50, 54, 50, 94, '#fff', 4) + c(50, 36, 26, '#ff6fa8') +
    `<path d="M50 36 m0 0 a4 4 0 0 1 8 0 a8 8 0 0 1 -16 0 a12 12 0 0 1 24 0 a16 16 0 0 1 -32 0 a20 20 0 0 1 40 0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>` +
    c(50, 36, 26, 'none') + hi(38, 22, 5, 3),
  candy: () =>
    p('M30 50 L10 32 L14 50 L10 68Z', '#ffd23f') + p('M70 50 L90 32 L86 50 L90 68Z', '#ffd23f') +
    e(50, 50, 24, 20, '#ff5fa2') + l(36, 36, 44, 64, 4, '#fff') + l(50, 31, 58, 68, 4, '#fff') + e(50, 50, 24, 20, 'none') + hi(42, 40, 5, 2),
  choc: () =>
    r(24, 16, 52, 70, 6, '#7a3e22') + [32, 48].map((y) => l(26, y, 74, y, 2)).join('') + l(50, 18, 50, 50, 2) +
    p('M22 52 L78 52 L78 84 Q78 90 72 90 L28 90 Q22 90 22 84Z', '#ff5fa2') + r(30, 62, 40, 16, 4, '#fff3d6') + hi(34, 24, 5, 2),
  popcorn: () =>
    petals(50, 30, 7, 16, 11, '#fffaf2') + c(50, 30, 11, '#fffaf2') +
    p('M22 38 L78 38 L70 92 L30 92Z', '#fff') + p('M30 38 L36 92 L44 92 L42 38Z', '#ff4f6d') + p('M58 38 L56 92 L64 92 L70 38Z', '#ff4f6d') +
    p('M22 38 L78 38 L70 92 L30 92Z') + face(50, 64, 0.7),
  watermelon: () =>
    p('M10 36 L90 36 Q90 84 50 84 Q10 84 10 36Z', '#5fc46b') + p('M18 36 L82 36 Q82 76 50 76 Q18 76 18 36Z', '#ff5f7a') +
    [[34, 46], [50, 52], [66, 46], [42, 62], [58, 62]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3.2" fill="${OUT}"/>`).join(''),
  banana: () =>
    p('M20 26 Q14 64 44 80 Q72 92 86 74 Q60 78 46 62 Q32 46 32 24Z', '#ffd23f') + p('M20 26 L26 16 L32 24', '#8a6b2a') + hi(30, 50, 4, 8, -20),
  grapes: () =>
    [[38, 34], [56, 34], [30, 50], [48, 50], [66, 50], [38, 66], [56, 66], [47, 82]].map(([x, y]) => c(x, y, 10, '#9b6bff') + hi(x - 3, y - 3, 2.5)).join('') +
    stick(47, 24, 52, 12, '#8a6b2a', 3) + leaf(52, 20, -20, '#5fc46b', 1),
  apple: () =>
    p('M50 30 C70 18 92 34 84 60 C78 84 60 90 50 84 C40 90 22 84 16 60 C8 34 30 18 50 30Z', '#ff4f6d') +
    stick(50, 30, 52, 14, '#8a6b2a', 3) + leaf(52, 20, -30, '#5fc46b', 1) + hi(30, 42, 6, 4) + face(50, 58, 0.9),
  peach: () =>
    c(50, 56, 32, '#ffb48a') + p('M50 26 Q38 52 50 86', 'none') + leaf(50, 24, -40, '#5fc46b', 1.1) + hi(34, 44, 6, 4) + face(60, 60, 0.7),
  cherries: () =>
    `<path d="M30 70 Q40 30 64 14 M66 70 Q64 40 64 14" fill="none" stroke="#5c8a3a" stroke-width="3.5" stroke-linecap="round"/>` +
    leaf(64, 14, 10, '#5fc46b', 1) + c(30, 72, 15, '#e8304f') + c(66, 72, 15, '#e8304f') + hi(25, 66, 4, 3) + hi(61, 66, 4, 3),
  pineapple: () =>
    p('M50 36 L40 8 L50 20 L56 4 L60 22 L72 12 L62 36Z', '#5fc46b') + e(50, 64, 24, 30, '#ffc83d') +
    l(32, 48, 64, 88, 1.8) + l(36, 40, 70, 76, 1.8) + l(68, 48, 36, 88, 1.8) + l(64, 40, 30, 76, 1.8) + e(50, 64, 24, 30, 'none') + face(50, 62, 0.7),
  corn: () =>
    e(50, 50, 16, 36, '#ffd23f') +
    [26, 36, 46, 56, 66, 76].map((y) => l(38, y, 62, y, 1.5)).join('') + l(50, 16, 50, 84, 1.5) +
    p('M34 90 Q24 60 40 40 Q38 70 50 88Z', '#6fd46b') + p('M66 90 Q76 60 60 40 Q62 70 50 88Z', '#6fd46b'),
  carrot: () =>
    p('M30 30 Q50 22 70 30 L52 94 Q50 96 48 94Z', '#ff8a2e') + l(40, 46, 50, 46, 2) + l(52, 62, 60, 62, 2) + l(44, 76, 52, 76, 2) +
    p('M40 28 Q30 10 42 8 Q46 18 50 26 Q52 6 60 8 Q62 20 58 28Z', '#5fc46b') + face(50, 40, 0.6),
  pretzel: () =>
    `<path d="M24 74 Q10 50 30 30 Q50 16 62 40 Q70 60 44 78 M76 74 Q90 50 70 30 Q50 16 38 40 Q30 60 56 78" fill="none" stroke="${OUT}" stroke-width="17" stroke-linecap="round"/>` +
    `<path d="M24 74 Q10 50 30 30 Q50 16 62 40 Q70 60 44 78 M76 74 Q90 50 70 30 Q50 16 38 40 Q30 60 56 78" fill="none" stroke="#b9682a" stroke-width="11" stroke-linecap="round"/>` +
    [[28, 40], [70, 40], [50, 28], [36, 66], [64, 66]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="3" fill="#fff"/>`).join(''),
  croissant: () =>
    p('M10 64 Q14 48 26 50 Q24 72 10 64Z', '#f0b35e') + p('M90 64 Q86 48 74 50 Q76 72 90 64Z', '#f0b35e') +
    p('M24 48 Q30 34 40 38 Q40 66 30 68 Q22 62 24 48Z', '#e3a95c') + p('M76 48 Q70 34 60 38 Q60 66 70 68 Q78 62 76 48Z', '#e3a95c') +
    p('M38 38 Q50 24 62 38 Q64 60 50 70 Q36 60 38 38Z', '#f0b35e') + hi(46, 40, 4, 2) + face(50, 52, 0.6),
  dumpling: () =>
    p('M12 70 Q14 30 50 26 Q86 30 88 70 Q50 82 12 70Z', '#fffaf2') +
    [30, 40, 50, 60, 70].map((x) => `<path d="M${x} 30 Q${x + 3} 38 ${x} 44" fill="none" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/>`).join('') + face(50, 58, 0.9),
  shaved: () =>
    p('M20 40 Q20 10 50 10 Q80 10 80 40Z', '#7fd3ff') + p('M50 10 Q80 10 80 40 L50 40Z', '#ff8ab8') + p('M20 40 Q20 10 50 10 Q80 10 80 40Z') +
    p('M18 40 L82 40 L72 90 L28 90Z', '#ffd23f') + face(50, 62, 0.9) + c(50, 10, 5, '#ff4f6d'),

  // ---------- to drink ----------
  shake: () =>
    stick(54, 30, 70, 4, '#ff5fa2', 5) + p('M26 34 Q24 18 40 20 Q44 10 56 14 Q70 12 74 30Z', '#fffaf2') +
    p('M24 32 L76 32 L68 92 L32 92Z', '#ff9cc6') + r(22, 30, 56, 8, 4, '#fff') + c(48, 12, 5, '#ff4f6d') + face(50, 60, 0.9) + hi(32, 48, 3, 8, 0),
  cocoa: () =>
    `<path d="M76 46 Q92 48 90 62 Q88 76 72 74" fill="none" stroke="${OUT}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M76 46 Q92 48 90 62 Q88 76 72 74" fill="none" stroke="#ff8ab8" stroke-width="5" stroke-linecap="round"/>` +
    p('M18 36 L78 36 L72 86 Q70 92 64 92 L32 92 Q26 92 24 86Z', '#ff8ab8') + e(48, 38, 30, 6, '#8a4b2a') +
    r(32, 30, 10, 9, 3, '#fff') + r(50, 31, 10, 9, 3, '#fff3f8') +
    `<path d="M36 22 Q32 14 38 8 M52 24 Q48 16 54 8" fill="none" stroke="#d9c7d0" stroke-width="3" stroke-linecap="round"/>` + face(48, 62, 0.9),
  juice: () =>
    stick(58, 20, 66, 4, '#fff', 4) + r(28, 20, 44, 70, 5, '#ffa94d') + r(34, 40, 32, 34, 8, '#fff') +
    c(50, 54, 9, '#ffd23f') + leaf(50, 46, -40, '#5fc46b', 0.6) + face(50, 82, 0.6),
  milk: () =>
    p('M28 14 L72 14 L66 90 L34 90Z', '#ffffff') + p('M29 30 L71 30 L66 90 L34 90Z', '#fffaf2') + l(30, 30, 70, 30, 2.6) + face(50, 56, 0.9) + hi(36, 46, 2.5, 10, 0),
  bubbletea: () =>
    stick(58, 28, 64, 2, '#ff5fa2', 8) + p('M24 26 L76 26 L68 92 L32 92Z', '#e8c39e') + e(50, 26, 26, 6, '#fff') +
    [[38, 80], [48, 84], [58, 80], [43, 72], [55, 72], [50, 64]].map(([x, y]) => c(x, y, 4.5, '#4a2340')).join('') + face(50, 46, 0.9),
  tea: () =>
    e(50, 84, 38, 8, '#fff') + `<path d="M76 48 Q90 50 88 60 Q86 70 72 68" fill="none" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M76 48 Q90 50 88 60 Q86 70 72 68" fill="none" stroke="#7fd39a" stroke-width="4" stroke-linecap="round"/>` +
    p('M16 40 L80 40 Q78 80 48 80 Q18 80 16 40Z', '#7fd39a') + e(48, 41, 32, 5, '#b7e88a') +
    `<path d="M38 30 Q34 22 40 14 M56 30 Q52 22 58 14" fill="none" stroke="#d9c7d0" stroke-width="3" stroke-linecap="round"/>` + face(48, 58, 0.9),
  coconut: () =>
    stick(56, 30, 70, 6, '#ff5fa2', 4) + c(50, 58, 34, '#8a5a3a') + e(50, 40, 22, 7, '#fffaf2') +
    p('M70 34 L62 16 Q74 12 82 22Z', '#ffd23f') + hi(30, 54, 4, 6, 20) + face(50, 64, 0.9),
  lemonade: () =>
    stick(56, 20, 66, 2, '#3cc4bf', 4) + p('M24 18 L76 18 L70 92 L30 92Z', '#fff3a6') + l(25, 28, 75, 28, 2) +
    c(76, 20, 12, '#ffd23f') + c(76, 20, 7, '#fff3a6') + r(36, 40, 10, 10, 2, '#dff6ff') + r(52, 50, 10, 10, 2, '#dff6ff') + face(50, 70, 0.9),

  // ---------- to hold ----------
  balloon: () =>
    e(50, 42, 28, 34, '#ff4f6d') + p('M45 80 L55 80 L50 74Z', '#ff4f6d') + hi(38, 28, 6, 10, 20) + face(50, 46, 0.9),
  teddy: () =>
    c(30, 20, 10, '#c98a5a') + c(70, 20, 10, '#c98a5a') + c(30, 20, 4, '#ffb3a0') + c(70, 20, 4, '#ffb3a0') +
    e(50, 74, 24, 20, '#c98a5a') + c(24, 70, 9, '#c98a5a') + c(76, 70, 9, '#c98a5a') + c(36, 92, 8, '#c98a5a') + c(64, 92, 8, '#c98a5a') +
    c(50, 40, 24, '#c98a5a') + e(50, 48, 10, 7, '#f5d0a9') + e(50, 45, 4, 3, OUT) + face(50, 38, 0.9) + p('M42 62 L50 66 L58 62 L58 70 L50 66 L42 70Z', '#ff5fa2'),
  wand: () =>
    stick(36, 90, 56, 40, '#9b6bff', 5) + star(60, 30, 24, '#ffd23f') + face(60, 32, 0.6) +
    star(26, 24, 6, '#fff6a8') + star(86, 52, 5, '#fff6a8'),
  flower: () =>
    stick(50, 54, 50, 94, '#5fc46b', 4) + leaf(50, 78, -30, '#5fc46b', 1) + petals(50, 36, 5, 18, 13, '#ff8ab8') + c(50, 36, 11, '#ffd23f') + face(50, 36, 0.5),
  unicorn: () =>
    p('M38 34 L30 14 L46 28Z', '#fff') + p('M62 34 L70 14 L54 28Z', '#fff') +
    c(26, 54, 10, '#c9a0ff') + c(24, 72, 9, '#ff8ab8') + c(30, 86, 8, '#c9a0ff') +
    c(50, 58, 28, '#fff') + p('M44 32 L50 4 L56 32Z', '#ffd23f') + l(46, 22, 54, 20, 1.6) + l(47, 14, 53, 12, 1.6) +
    c(36, 34, 9, '#ff8ab8') + c(50, 30, 8, '#c9a0ff') + c(62, 34, 7, '#7fd3ff') +
    face(50, 60, 1) + e(50, 76, 12, 6, '#ffd0e4') + c(46, 76, 1.4, OUT) + c(54, 76, 1.4, OUT),
  star: () =>
    p('M10 86 Q30 70 44 56', 'none') + `<path d="M10 86 Q30 70 44 56" fill="none" stroke="#ff8ab8" stroke-width="8" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M20 92 Q40 78 50 64" fill="none" stroke="#7fd3ff" stroke-width="6" stroke-linecap="round" opacity=".7"/>` +
    star(60, 40, 32, '#ffd23f') + face(60, 42, 0.8),
  crystal: () =>
    p('M28 82 L72 82 L66 94 L34 94Z', '#c98a5a') + c(50, 48, 32, '#c9a0ff') +
    `<circle cx="50" cy="48" r="20" fill="#e8d6ff" opacity=".6"/>` + star(56, 52, 7, '#fff6a8') + hi(38, 34, 8, 5),
  kite: () =>
    `<path d="M50 80 Q40 88 48 92 Q60 94 54 100" fill="none" stroke="${OUT}" stroke-width="2"/>` +
    p('M50 6 L80 40 L50 80 L20 40Z', '#ff5fa2') + p('M50 6 L80 40 L50 40Z', '#ffd23f') + p('M50 40 L20 40 L50 80Z', '#3cc4bf') +
    l(50, 6, 50, 80) + l(20, 40, 80, 40) + face(50, 40, 0.6).replace(/<ellipse[^>]*>/g, ''),
  ball: () =>
    c(50, 50, 38, '#fff') + p('M50 12 Q30 50 50 88 Q20 80 12 50 Q20 20 50 12Z', '#ff4f6d') + p('M50 12 Q70 50 50 88 Q80 80 88 50 Q80 20 50 12Z', '#3a9bff') +
    p('M50 12 Q66 30 88 50 Q74 24 50 12Z', '#ffd23f') + c(50, 50, 38, 'none') + hi(34, 30, 7, 4),
  robot: () =>
    stick(50, 20, 50, 8, '#cfd5de', 3) + c(50, 8, 5, '#ff4f6d') +
    r(22, 20, 56, 42, 10, '#cfd5de') + r(30, 28, 40, 26, 7, '#4a6a8a') + c(41, 40, 5, '#7fffd4') + c(59, 40, 5, '#7fffd4') +
    r(30, 64, 40, 28, 6, '#9fb0c4') + r(14, 66, 14, 8, 4, '#cfd5de') + r(72, 66, 14, 8, 4, '#cfd5de') + heart(50, 76, 0.5, '#ff5fa2'),
  dino: () =>
    p('M14 74 Q24 76 36 66 L36 88 L46 88 L48 72 L60 72 L62 88 L72 88 L74 62 Q78 40 66 30 Q72 14 58 10 Q44 8 42 22 Q40 34 52 40 Q30 44 26 60 Q20 70 14 74Z', '#6fd46b') +
    [[46, 46], [40, 56], [34, 64]].map(([x, y]) => p(`M${x} ${y} L${x - 7} ${y - 6} L${x - 2} ${y + 3}Z`, '#ffd23f')).join('') +
    c(56, 20, 2.6, OUT) + `<path d="M48 28 Q52 32 56 28" fill="none" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/>` + `<ellipse cx="62" cy="26" rx="3" ry="2" fill="#ff8db5" opacity=".8"/>` + hi(64, 50, 3, 6, 0),
  bunny: () =>
    e(38, 22, 8, 20, '#fff') + e(62, 22, 8, 20, '#fff') + e(38, 24, 3.5, 13, '#ffb3cf') + e(62, 24, 3.5, 13, '#ffb3cf') +
    e(50, 78, 22, 18, '#fff') + c(50, 52, 22, '#fff') + face(50, 52, 0.9) + c(72, 84, 7, '#fff'),
  umbrella: () =>
    `<path d="M50 50 L50 84 Q50 94 40 92 Q34 90 36 84" fill="none" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M50 50 L50 84 Q50 94 40 92 Q34 90 36 84" fill="none" stroke="#c98a5a" stroke-width="4" stroke-linecap="round"/>` +
    p('M10 52 Q12 14 50 12 Q88 14 90 52 Q80 44 70 52 Q60 44 50 52 Q40 44 30 52 Q20 44 10 52Z', '#9b6bff') +
    p('M50 12 Q36 30 30 52 Q40 44 50 52 Q60 44 70 52 Q64 30 50 12Z', '#c9a0ff') + c(50, 10, 3, '#ffd23f'),
  gift: () =>
    r(18, 40, 64, 50, 6, '#ff5fa2') + r(14, 30, 72, 16, 5, '#ff8ab8') + r(44, 30, 12, 60, 2, '#ffd23f') +
    p('M50 30 Q30 8 26 22 Q26 32 50 30Z', '#ffd23f') + p('M50 30 Q70 8 74 22 Q74 32 50 30Z', '#ffd23f') + face(32, 66, 0.6),
  trophy: () =>
    `<path d="M28 26 Q8 26 12 42 Q16 54 34 52 M72 26 Q92 26 88 42 Q84 54 66 52" fill="none" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M28 26 Q8 26 12 42 Q16 54 34 52 M72 26 Q92 26 88 42 Q84 54 66 52" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>` +
    p('M24 14 L76 14 Q76 60 50 64 Q24 60 24 14Z', '#ffd23f') + r(44, 62, 12, 14, 2, '#e0a91a') + r(30, 76, 40, 14, 4, '#9b6bff') +
    star(50, 34, 10, '#fff6a8') + hi(32, 26, 3, 8, 0),
  guitar: () =>
    stick(56, 46, 80, 10, '#a8541e', 7) + r(74, 2, 14, 14, 4, '#8a4b2a') +
    p('M44 40 Q60 34 62 48 Q64 58 58 62 Q70 72 60 86 Q48 98 30 90 Q14 82 18 66 Q22 54 34 56 Q32 44 44 40Z', '#ff5fa2') +
    c(44, 66, 7, OUT) + r(28, 76, 16, 5, 2, '#8a4b2a') + l(50, 58, 78, 14, 1, '#fff') + hi(28, 64, 3, 6, 20),
  book: () =>
    p('M50 26 Q32 14 10 20 L10 80 Q32 74 50 86Z', '#fff') + p('M50 26 Q68 14 90 20 L90 80 Q68 74 50 86Z', '#fff') +
    p('M10 80 Q32 74 50 86 Q68 74 90 80 L90 86 Q68 80 50 92 Q32 80 10 86Z', '#ff5fa2') +
    [36, 46, 56].map((y) => l(18, y - 4, 42, y, 1.5, '#d9c7d0') + l(58, y, 82, y - 4, 1.5, '#d9c7d0')).join('') + heart(68, 64, 0.5, '#ff8ab8'),
  paint: () =>
    stick(30, 92, 56, 48, '#ffd23f', 7) + p('M52 52 L64 40 L68 44 L56 56Z', '#cfd5de') +
    p('M64 40 Q66 22 86 12 Q86 34 68 44Z', '#3cc4bf') + c(20, 30, 8, '#ff5fa2') + c(34, 18, 6, '#ffd23f') + c(80, 76, 7, '#9b6bff'),
  sunflower: () =>
    stick(50, 60, 50, 96, '#5fc46b', 4) + leaf(50, 82, 200, '#5fc46b', 1) +
    petals(50, 38, 12, 22, 9, '#ffd23f') + c(50, 38, 16, '#8a5a3a') + face(50, 38, 0.6),
  rose: () =>
    stick(50, 50, 50, 96, '#5fc46b', 4) + leaf(50, 72, -30, '#5fc46b', 1) + leaf(50, 82, 200, '#5fc46b', 0.9) +
    p('M28 30 Q26 56 50 60 Q74 56 72 30 Q62 38 50 26 Q38 38 28 30Z', '#e8304f') +
    p('M38 30 Q40 16 50 14 Q60 16 62 30 Q56 36 50 30 Q44 36 38 30Z', '#ff5f7a') + `<path d="M44 26 Q50 20 56 26" fill="none" stroke="${OUT}" stroke-width="2"/>`,
  bubbles: () =>
    stick(30, 92, 44, 54, '#ff8ab8', 5) + `<circle cx="50" cy="40" r="14" fill="none" stroke="${OUT}" stroke-width="9"/><circle cx="50" cy="40" r="14" fill="none" stroke="#ff8ab8" stroke-width="4"/>` +
    [[74, 22, 10], [82, 50, 7], [66, 8, 5], [24, 22, 6]].map(([x, y, rr]) =>
      `<circle cx="${x}" cy="${y}" r="${rr}" fill="#dff6ff" fill-opacity=".6" stroke="#7fb8e8" stroke-width="2"/>` + hi(x - rr * 0.35, y - rr * 0.35, rr * 0.25)).join(''),
  rainbow: () =>
    ['#ff4f6d', '#ffa94d', '#ffd23f', '#6fd46b', '#3a9bff', '#9b6bff'].map((col, i) =>
      `<path d="M${10 + i * 6} 70 A${40 - i * 6} ${40 - i * 6} 0 0 1 ${90 - i * 6} 70" fill="none" stroke="${col}" stroke-width="6.5"/>`).join('') +
    `<path d="M7 70 A43 43 0 0 1 93 70 M43 70 A7 7 0 0 1 57 70" fill="none" stroke="${OUT}" stroke-width="2.6"/>` +
    petals(16, 74, 5, 7, 8, '#fff') + c(16, 74, 8, '#fff') + petals(84, 74, 5, 7, 8, '#fff') + c(84, 74, 8, '#fff'),
  butterfly: () =>
    e(30, 34, 20, 20, '#ff8ab8') + e(70, 34, 20, 20, '#ff8ab8') + e(34, 68, 14, 16, '#c9a0ff') + e(66, 68, 14, 16, '#c9a0ff') +
    c(30, 34, 7, '#ffd23f') + c(70, 34, 7, '#ffd23f') + e(50, 52, 6, 30, '#4a2340') +
    `<path d="M48 24 Q42 10 36 8 M52 24 Q58 10 64 8" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/>`,
  crown: () =>
    p('M14 78 L10 30 L32 52 L50 20 L68 52 L90 30 L86 78Z', '#ffd23f') + r(12, 74, 76, 14, 4, '#e0a91a') +
    c(50, 20, 5, '#ff5fa2') + c(10, 30, 4, '#3cc4bf') + c(90, 30, 4, '#3cc4bf') + c(30, 81, 4, '#ff4f6d') + c(50, 81, 4, '#3cc4bf') + c(70, 81, 4, '#9b6bff') + hi(28, 60, 3, 8, 0),
  fish: () =>
    p('M72 50 L92 30 L90 70Z', '#ffa94d') + e(46, 50, 32, 24, '#ff8a2e') + p('M40 28 Q50 14 60 28', '#ffa94d') +
    `<path d="M56 34 Q50 50 56 66" fill="none" stroke="${OUT}" stroke-width="2"/>` + c(28, 46, 4, OUT) + c(27, 45, 1.4, '#fff') +
    `<path d="M18 56 Q22 60 26 56" fill="none" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/>` + hi(40, 38, 6, 3),
  puppy: () =>
    e(22, 46, 12, 22, '#a8541e') + e(78, 46, 12, 22, '#a8541e') + c(50, 52, 30, '#f0c48a') + e(50, 66, 12, 9, '#fff3e0') + e(50, 61, 5, 3.5, OUT) + face(50, 50, 0.95) + `<path d="M50 70 Q50 80 56 78" fill="#ff8ab8" stroke="${OUT}" stroke-width="1.8"/>`,
  ribbon: () =>
    p('M50 50 Q20 20 14 36 Q10 54 50 50Z', '#ff5fa2') + p('M50 50 Q80 20 86 36 Q90 54 50 50Z', '#ff5fa2') +
    p('M46 52 L32 90 L40 84 L46 92 L50 54Z', '#ff8ab8') + p('M54 52 L68 90 L60 84 L54 92 L50 54Z', '#ff8ab8') + c(50, 50, 8, '#ff8ab8') + hi(26, 38, 4, 2),
  // ---------- Mee's toy weapons (they only make monsters dizzy) ----------
  foamsword: () =>
    p('M46 14 Q50 4 54 14 L56 62 L44 62Z', '#7fd3ff') + l(50, 16, 50, 58, 2, '#dff6ff') +
    r(30, 60, 40, 9, 4, '#ff5fa2') + stick(50, 70, 50, 90, '#ffd23f', 7) + c(50, 93, 5, '#ff5fa2') + hi(47, 24, 1.6, 7, 0),
  toyaxe: () =>
    stick(40, 92, 58, 18, '#c98a5a', 7) +
    p('M52 16 Q76 4 86 20 Q80 40 60 40 Q56 30 52 16Z', '#cfd5de') + p('M80 18 Q84 26 80 34', 'none') +
    c(55, 26, 6, '#ff5fa2') + hi(72, 18, 4, 2),
  bonkhammer: () =>
    stick(50, 94, 50, 46, '#c98a5a', 7) + r(18, 18, 64, 34, 12, '#ff8ab8') + r(14, 22, 10, 26, 4, '#fff') + r(76, 22, 10, 26, 4, '#fff') +
    face(50, 34, 0.8) + hi(30, 24, 6, 3, 0),
  starstaff: () =>
    stick(50, 94, 50, 40, '#9b6bff', 6) + star(50, 28, 24, '#ffd23f') + c(50, 28, 6, '#ff8ab8') +
    star(22, 14, 6, '#fff6a8') + star(80, 44, 5, '#fff6a8') + star(78, 10, 4, '#fff6a8'),
  diamond: () =>
    p('M28 22 L72 22 L90 42 L50 90 L10 42Z', '#7fe0ff') + p('M10 42 L90 42', 'none') + p('M28 22 L38 42 L50 22 L62 42 L72 22', 'none') +
    p('M38 42 L50 90 L62 42', 'none') + `<path d="M28 22 L38 42 L10 42Z" fill="#c8f2ff"/>` + star(78, 16, 6, '#fff6a8'),
};

// Each picture is drawn once onto a small canvas, then copied when needed.
const PIX = 160;
const cache = {};

function svgFor(id) {
  const make = ART[id];
  return make ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${PIX}" height="${PIX}">${make()}</svg>` : null;
}

// Returns a canvas with the picture, or null while it is still loading.
export function propPicture(id) {
  if (id in cache) return cache[id];
  cache[id] = null;
  const svg = svgFor(id);
  if (!svg || typeof Image === 'undefined') return null;
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas');
    cv.width = PIX;
    cv.height = PIX;
    cv.getContext('2d').drawImage(img, 0, 0, PIX, PIX);
    cache[id] = cv;
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return null;
}

export function hasPropArt(id) {
  return id in ART;
}

export function preloadPropArt() {
  for (const id of Object.keys(ART)) propPicture(id);
}
