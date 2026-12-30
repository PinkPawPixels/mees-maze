// The Design Studio: the player designs her own outfits for Mee and her own
// furniture for Mee's House. Pick colours, a pattern and an extra, then
// press Save and give it a name. Outfits go to the wardrobe; furniture goes
// straight into Mee's House.

import { sfx } from '../audio.js';
import { writeSave } from '../save.js';
import { drawSprite, spritesReady, frameAt } from '../art/sprites.js';
import {
  SWATCHES, swatchFill, PATTERNS, PATTERN_NAMES, EXTRAS, EXTRA_NAMES, swatch, buildOutfitSheet, setCustomOutfits, meeSheetFor,
  HAIRSTYLES, HAIRSTYLE_NAMES, HAIR_COLOURS, currentHairStyle, currentHairColour, setLook,
} from '../art/outfits.js';
import {
  SHAPES, SHAPE_NAMES, FURNITURE_PATTERNS, STICKERS, drawCustomFurniture,
  WALL_PATTERNS, WALL_PATTERN_NAMES, WALL_STICKERS, drawWallpaper,
} from './cathouse.js';

const MAX_OUTFITS = 10;
const MAX_FURNITURE = Infinity; // as many as you like
const PER_PAGE = 6;            // designs shown at once in the strip
const PINK = '#7a2b55';

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function newOutfit() {
  return { color: 'sky', color2: 'white', pattern: 'dots', extra: 'crown' };
}
function newFurniture() {
  return { shape: 'sofa', color: 'pink', color2: 'white', pattern: 'stripes', sticker: '❤️' };
}

export function openStudio(menu) {
  if (!menu.studio) {
    menu.studio = { tab: 'outfit', outfit: newOutfit(), furniture: newFurniture(), editing: null, dirty: true };
  }
}

function draft(st) {
  return st.tab === 'outfit' ? st.outfit : st.furniture;
}

function changed(st) {
  st.dirty = true;
  sfx('tick');
}

// "Surprise me": a random design.
function surprise(st) {
  const colours = SWATCHES.map((c) => c.id);
  if (st.tab === 'outfit') {
    st.outfit = { ...st.outfit, color: pick(colours), color2: pick(colours), pattern: pick(PATTERNS), extra: pick(EXTRAS) };
  } else {
    st.furniture = {
      ...st.furniture, shape: pick(SHAPES), color: pick(colours), color2: pick(colours),
      pattern: pick(FURNITURE_PATTERNS), sticker: pick(STICKERS),
    };
  }
  changed(st);
}

function saveDesign(st, save, flash) {
  const outfit = st.tab === 'outfit';
  const list = outfit ? save.myOutfits : save.myDecor;
  const existing = st.editing && list.find((d) => d.id === st.editing);
  if (!existing && list.length >= (outfit ? MAX_OUTFITS : MAX_FURNITURE)) {
    return flash(`You have ${list.length} designs! Pick one below and press Delete to make room.`, 'nope');
  }
  const suggestion = existing ? existing.name : outfit ? 'My Outfit' : `My ${SHAPE_NAMES[st.furniture.shape]}`;
  const typed = window.prompt('Give your design a name:', suggestion);
  if (typed === null) return null;
  const name = typed.trim().slice(0, 16) || suggestion;
  const design = { ...draft(st), name };
  if (existing) {
    Object.assign(existing, design);
  } else {
    design.id = `${outfit ? 'my' : 'myf'}-${Date.now()}`;
    list.push(design);
    st.editing = design.id;
    st[outfit ? 'outfitPage' : 'furniturePage'] = 1e9; // show the page with the new one
  }
  const id = existing ? existing.id : design.id;
  if (outfit) {
    const item = list.find((d) => d.id === id);
    item.custom = true;
    if (!save.outfits.includes(id)) save.outfits.push(id);
    save.wearing = id;
    setCustomOutfits(save.myOutfits);
    flash(`${name} is in the wardrobe, and Mee is wearing it!`, 'buy');
  } else {
    flash(`${name} is in Mee's House!`, 'buy');
  }
  writeSave(save);
  return null;
}

function deleteDesign(st, save, flash) {
  const outfit = st.tab === 'outfit';
  const key = outfit ? 'myOutfits' : 'myDecor';
  const gone = save[key].find((d) => d.id === st.editing);
  if (!gone) return null;
  save[key] = save[key].filter((d) => d.id !== st.editing);
  if (outfit) {
    save.outfits = save.outfits.filter((id) => id !== gone.id);
    if (save.wearing === gone.id) save.wearing = 'pink';
    setCustomOutfits(save.myOutfits);
  }
  st.editing = null;
  writeSave(save);
  flash(`${gone.name} was deleted`, 'pause');
  return null;
}

function loadDesign(st, design) {
  const { id, name, custom, ...look } = design;
  if (st.tab === 'outfit') st.outfit = look;
  else st.furniture = look;
  st.editing = id;
  changed(st);
}

function startNew(st) {
  if (st.tab === 'outfit') st.outfit = newOutfit();
  else st.furniture = newFurniture();
  st.editing = null;
  changed(st);
}

// ui: { drawPanel, roundRect, flash } from the menu screen.
export function drawStudio(ctx, menu, save, ui) {
  openStudio(menu);
  const st = menu.studio;
  const flash = (text, sound) => ui.flash(menu, text, sound);
  const hit = (x, y, w, h, action) => menu.hitAreas.push({ x, y, w, h, action: () => { action(); return null; } });
  const panel = ui.drawPanel(ctx, menu, '');
  const left = panel.x + 20;
  const top = panel.y + 70;
  // the title on the left, so the tabs fit on the right
  ctx.fillStyle = PINK;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎨 Design', left, panel.y + 38);

  // tabs
  let tx = panel.x + panel.w - 66 - (84 + 94 + 64 + 98 + 12);
  [['outfit', '👗 Outfits', 84], ['furniture', '🛋️ Furniture', 94], ['hair', '💇 Hair', 64], ['wall', '🖼️ Wallpaper', 98]].forEach(([id, label, tw]) => {
    const x = tx;
    tx += tw + 4;
    const y = panel.y + 22;
    const on = st.tab === id;
    ctx.fillStyle = on ? '#ff6fa8' : '#ffe3ef';
    ui.roundRect(ctx, x, y, tw, 32, 16);
    ctx.fill();
    ctx.fillStyle = on ? '#ffffff' : PINK;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + tw / 2, y + 17);
    hit(x, y, tw, 32, () => { if (st.tab !== id) { st.tab = id; st.editing = null; changed(st); } });
  });
  if (st.tab === 'hair') return drawHairTab(ctx, menu, save, ui, st, left, top, hit, flash);
  if (st.tab === 'wall') return drawWallTab(ctx, menu, save, ui, left, top, hit, flash);

  // preview box
  const pw = 240;
  const ph = 262;
  ctx.fillStyle = st.tab === 'outfit' ? '#ffeef6' : '#fff1d6';
  ui.roundRect(ctx, left, top, pw, ph, 18);
  ctx.fill();
  if (st.tab === 'outfit') {
    if (st.dirty) {
      buildOutfitSheet({ ...st.outfit, id: 'studio', custom: true }, 'mee_studio');
      st.dirty = false;
    }
    if (spritesReady()) {
      const anim = Math.floor(menu.time / 3) % 2 ? 'walk_down' : 'idle_down';
      const frame = anim === 'walk_down' ? frameAt('mee', anim, menu.time) : 0;
      drawSprite(ctx, 'mee_studio', anim, frame, left + pw / 2, top + ph - 14, 250);
    }
  } else {
    st.dirty = false;
    ctx.fillStyle = '#e8c39a';
    ctx.fillRect(left, top + ph * 0.68, pw, ph * 0.32 - 18);
    ctx.beginPath();
    ctx.roundRect(left, top + ph - 30, pw, 30, [0, 0, 18, 18]);
    ctx.fill();
    drawCustomFurniture(ctx, st.furniture, left + pw / 2, top + ph - 40, 190, menu.time);
  }

  // the choices, one row each
  const ox = left + pw + 24;
  let oy = top + 2;
  const label = (text) => {
    ctx.fillStyle = PINK;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, ox, oy + 8);
  };
  const swatchRow = (title, key) => {
    label(title);
    SWATCHES.forEach((c, i) => {
      const cx = ox + 15 + i * 35;
      const cy = oy + 38;
      const on = draft(st)[key] === c.id;
      ctx.fillStyle = swatchFill(ctx, c, cx - 14, cy - 14, cx + 14, cy + 14);
      ctx.strokeStyle = on ? '#ff3d8b' : '#e6cbd8';
      ctx.lineWidth = on ? 4 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, on ? 15 : 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      hit(cx - 17, cy - 17, 34, 34, () => { draft(st)[key] = c.id; changed(st); });
    });
    oy += 64;
  };
  const chipRow = (title, key, options, names, chipW) => {
    label(title);
    options.forEach((opt, i) => {
      const per = Math.floor(420 / (chipW + 6));
      const x = ox + (i % per) * (chipW + 6);
      const y = oy + 22 + Math.floor(i / per) * 30;
      const on = draft(st)[key] === opt;
      ctx.fillStyle = on ? '#ff6fa8' : '#ffffff';
      ctx.strokeStyle = on ? '#ff6fa8' : '#f0c9da';
      ctx.lineWidth = 2;
      ui.roundRect(ctx, x, y, chipW, 26, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = on ? '#ffffff' : PINK;
      ctx.font = `${names ? 'bold 12px "Trebuchet MS", ' : '15px '}sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(names ? names[opt] : opt === 'none' ? '✖' : opt, x + chipW / 2, y + 14);
      hit(x, y, chipW, 26, () => { draft(st)[key] = opt; changed(st); });
    });
    const per = Math.floor(420 / (chipW + 6));
    oy += 26 + Math.ceil(options.length / per) * 30;
  };

  if (st.tab === 'outfit') {
    swatchRow('Dress colour', 'color');
    swatchRow('Pattern colour', 'color2');
    chipRow('Pattern', 'pattern', PATTERNS, PATTERN_NAMES, 74);
    chipRow('Extra', 'extra', EXTRAS, EXTRA_NAMES, 74);
  } else {
    chipRow('Shape', 'shape', SHAPES, SHAPE_NAMES, 78);
    swatchRow('Colour', 'color');
    swatchRow('Pattern colour', 'color2');
    chipRow('Pattern', 'pattern', FURNITURE_PATTERNS, PATTERN_NAMES, 74);
    chipRow('Sticker', 'sticker', STICKERS, null, 52);
  }

  // buttons under the preview
  const buttons = [
    ['🎲 Surprise me', () => surprise(st)],
    ['💾 Save', () => saveDesign(st, save, flash)],
    ['✨ New', () => startNew(st)],
  ];
  if (st.editing) buttons.push(['🗑 Delete', () => deleteDesign(st, save, flash)]);
  buttons.forEach(([text, action], i) => {
    const bw = 116;
    const x = left + (i % 2) * (bw + 8);
    const y = top + ph + 10 + Math.floor(i / 2) * 40;
    ctx.fillStyle = i === 1 ? '#ff6fa8' : '#ffe3ef';
    ui.roundRect(ctx, x, y, bw, 34, 17);
    ctx.fill();
    ctx.fillStyle = i === 1 ? '#ffffff' : PINK;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + bw / 2, y + 18);
    hit(x, y, bw, 34, action);
  });

  // my designs: click one to change it
  const list = st.tab === 'outfit' ? save.myOutfits : save.myDecor;
  const sy = panel.y + 472;
  ctx.fillStyle = PINK;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(list.length ? 'My designs (click to change):' : 'Your saved designs will show up here.', left, sy + 4);
  // pages of designs, with arrows when there are more than fit
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const key = st.tab === 'outfit' ? 'outfitPage' : 'furniturePage';
  st[key] = Math.min(st[key] || 0, pages - 1);
  if (pages > 1) {
    [[-1, '◀', left + 210], [1, '▶', left + 232 + PER_PAGE * 48]].forEach(([d, arrow, ax]) => {
      const can = st[key] + d >= 0 && st[key] + d < pages;
      ctx.save();
      ctx.globalAlpha = can ? 1 : 0.3;
      ctx.fillStyle = PINK;
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(arrow, ax + 8, sy + 2);
      ctx.restore();
      if (can) hit(ax - 4, sy - 22, 26, 44, () => { st[key] += d; sfx('tick'); });
    });
  }
  list.slice(st[key] * PER_PAGE, (st[key] + 1) * PER_PAGE).forEach((design, n) => {
    const i = st[key] * PER_PAGE + n;
    const x = left + 230 + n * 48;
    const y = sy - 22;
    const on = st.editing === design.id;
    ctx.fillStyle = on ? '#ffe3ef' : '#ffffff';
    ctx.strokeStyle = on ? '#ff6fa8' : '#f0c9da';
    ctx.lineWidth = 2;
    ui.roundRect(ctx, x, y, 44, 44, 10);
    ctx.fill();
    ctx.stroke();
    if (st.tab === 'outfit') {
      if (spritesReady()) drawSprite(ctx, meeSheetFor(design.id), 'idle_down', 0, x + 22, y + 46, 50);
    } else {
      drawCustomFurniture(ctx, design, x + 22, y + 38, 36, menu.time);
    }
    hit(x, y, 44, 44, () => loadDesign(st, design));
  });
  ctx.textAlign = 'left';
}

// ---- The Hair tab: pick a hairstyle and a hair colour. Mee changes
// right away (no need to press Save).
function drawHairTab(ctx, menu, save, ui, st, left, top, hit, flash) {
  const pw = 240;
  const ph = 262;
  ctx.fillStyle = '#eef4ff';
  ui.roundRect(ctx, left, top, pw, ph, 18);
  ctx.fill();
  const sheet = meeSheetFor(save.wearing);
  if (spritesReady()) {
    // Mee turns around so you can see the hair from every side
    const turn = ['idle_down', 'idle_right', 'idle_up', 'idle_left'][Math.floor(menu.time / 1.5) % 4];
    drawSprite(ctx, sheet, turn, 0, left + pw / 2, top + ph - 14, 250);
  }
  const apply = (change, words) => {
    if (change.hair !== undefined) save.hairStyle = change.hair;
    if (change.colour !== undefined) save.hairColour = change.colour;
    setLook({ hair: save.hairStyle, colour: save.hairColour });
    writeSave(save);
    sfx('tick');
    if (words) flash(words);
  };
  const ox = left + pw + 24;
  const label = (text, y) => {
    ctx.fillStyle = PINK;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, ox, y + 8);
  };
  // hairstyles: a button for each, with a little picture
  label('Hairstyle', top + 2);
  HAIRSTYLES.forEach((style, i) => {
    const x = ox + (i % 3) * 140;
    const y = top + 26 + Math.floor(i / 3) * 44;
    const on = currentHairStyle() === style;
    ctx.fillStyle = on ? '#ff6fa8' : '#ffffff';
    ctx.strokeStyle = on ? '#ff6fa8' : '#f0c9da';
    ctx.lineWidth = 2;
    ui.roundRect(ctx, x, y, 132, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = on ? '#ffffff' : PINK;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(HAIRSTYLE_NAMES[style], x + 66, y + 20);
    hit(x, y, 132, 38, () => apply({ hair: style }));
  });
  // hair colours
  label('Hair colour', top + 128);
  HAIR_COLOURS.forEach((c, i) => {
    const cx = ox + 20 + i * 44;
    const cy = top + 170;
    const on = currentHairColour() === c.id;
    ctx.fillStyle = swatchFill(ctx, c, cx - 18, cy - 18, cx + 18, cy + 18);
    ctx.strokeStyle = on ? '#ff3d8b' : '#e6cbd8';
    ctx.lineWidth = on ? 4 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, on ? 19 : 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    hit(cx - 21, cy - 21, 42, 42, () => apply({ colour: c.id }));
  });
  ctx.fillStyle = PINK;
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Mee changes right away. It works with every outfit!', ox, top + 222);
  // surprise button
  const bx = left;
  const by = top + ph + 10;
  ctx.fillStyle = '#ffe3ef';
  ui.roundRect(ctx, bx, by, 240, 34, 17);
  ctx.fill();
  ctx.fillStyle = PINK;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🎲 Surprise me', bx + 120, by + 18);
  hit(bx, by, 240, 34, () => apply({ hair: pick(HAIRSTYLES), colour: pick(HAIR_COLOURS).id }, 'A brand new hairdo!'));
  ctx.textAlign = 'left';
}

// ---- The Wallpaper tab: design the wallpaper for Mee's House. It changes
// right away, and Undo puts the last wallpaper back.
function newWallpaper() {
  return { color: 'pink', color2: 'white', pattern: 'stripes', sticker: 'none' };
}

function drawWallTab(ctx, menu, save, ui, left, top, hit, flash) {
  const pw = 240;
  const ph = 262;
  const wp = save.wallpaper || newWallpaper();
  // preview: a bit of wall with a floor
  ctx.save();
  ui.roundRect(ctx, left, top, pw, ph, 18);
  ctx.clip();
  if (save.wallpaper) drawWallpaper(ctx, wp, left, top, pw, ph * 0.7, menu.time);
  else {
    ctx.fillStyle = '#fff1d6';
    ctx.fillRect(left, top, pw, ph * 0.7);
  }
  ctx.fillStyle = '#e8c39a';
  ctx.fillRect(left, top + ph * 0.7, pw, ph * 0.3);
  ctx.restore();
  if (spritesReady()) drawSprite(ctx, meeSheetFor(save.wearing), 'idle_down', 0, left + pw / 2, top + ph - 16, 150);

  const set = (change, words) => {
    save.wallpaper = { ...wp, ...change };
    writeSave(save);
    sfx('tick');
    if (words) flash(words);
  };
  const ox = left + pw + 24;
  let oy = top + 2;
  const label = (text) => {
    ctx.fillStyle = PINK;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, ox, oy + 8);
  };
  const swatchRow = (title, key) => {
    label(title);
    SWATCHES.forEach((c, i) => {
      const cx = ox + 15 + i * 35;
      const cy = oy + 38;
      const on = save.wallpaper && wp[key] === c.id;
      ctx.fillStyle = swatchFill(ctx, c, cx - 14, cy - 14, cx + 14, cy + 14);
      ctx.strokeStyle = on ? '#ff3d8b' : '#e6cbd8';
      ctx.lineWidth = on ? 4 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, on ? 15 : 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      hit(cx - 17, cy - 17, 34, 34, () => set({ [key]: c.id }));
    });
    oy += 64;
  };
  const chipRow = (title, key, options, names, chipW) => {
    label(title);
    const per = Math.floor(420 / (chipW + 6));
    options.forEach((opt, i) => {
      const x = ox + (i % per) * (chipW + 6);
      const y = oy + 22 + Math.floor(i / per) * 30;
      const on = save.wallpaper && wp[key] === opt;
      ctx.fillStyle = on ? '#ff6fa8' : '#ffffff';
      ctx.strokeStyle = on ? '#ff6fa8' : '#f0c9da';
      ctx.lineWidth = 2;
      ui.roundRect(ctx, x, y, chipW, 26, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = on ? '#ffffff' : PINK;
      ctx.font = `${names ? 'bold 12px "Trebuchet MS", ' : '15px '}sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(names ? names[opt] : opt === 'none' ? '✖' : opt, x + chipW / 2, y + 14);
      hit(x, y, chipW, 26, () => set({ [key]: opt }));
    });
    oy += 26 + Math.ceil(options.length / per) * 30;
  };
  swatchRow('Wall colour', 'color');
  swatchRow('Pattern colour', 'color2');
  chipRow('Pattern', 'pattern', WALL_PATTERNS, WALL_PATTERN_NAMES, 74);
  chipRow('Sticker', 'sticker', WALL_STICKERS, null, 40);
  ctx.fillStyle = PINK;
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("It goes on the wall in Mee's House right away!", ox, oy + 8);

  // buttons under the preview
  const colours = SWATCHES.map((c) => c.id);
  const buttons = [
    ['🎲 Surprise me', () => set({ color: pick(colours), color2: pick(colours), pattern: pick(WALL_PATTERNS), sticker: pick(WALL_STICKERS) }, 'Brand new wallpaper!')],
    ['↩️ Undo', () => ui.undo()],
    ['🧽 Plain wall', () => { save.wallpaper = null; writeSave(save); sfx('tick'); flash('Back to the plain wall'); }],
  ];
  buttons.forEach(([text, action], i) => {
    const bw = 116;
    const x = left + (i % 2) * (bw + 8);
    const y = top + ph + 10 + Math.floor(i / 2) * 40;
    ctx.save();
    if (i === 1 && !ui.canUndo()) ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#ffe3ef';
    ui.roundRect(ctx, x, y, bw, 34, 17);
    ctx.fill();
    ctx.fillStyle = PINK;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + bw / 2, y + 18);
    ctx.restore();
    hit(x, y, bw, 34, action);
  });
  ctx.textAlign = 'left';
}

export { swatch };
