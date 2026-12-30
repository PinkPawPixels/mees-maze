// The main screen (a path of the 100 levels) and the three panels opened
// from the icons in the top right corner:
//   cat           -> profile (name, points, coins, cats rescued)
//   shirt         -> wardrobe (choose which outfit Mee wears)
//   shopping bag  -> shop (buy outfits and extra heart slots)
//   gear          -> settings (sound effects and music on or off)
//   infinity      -> Super Mee Plans
//   little house  -> Mee's House (Mee and her rescued cats live here)

import { forTouch } from '../touch.js';
import { wasPressed, takeClicks, takeWheel } from '../input.js';
import { LAST_LEVEL } from '../game/levels.js';
import {
  writeSave, highestUnlocked, levelsDone, totalStars, MAX_HEARTS,
} from '../save.js';
import { OUTFITS, outfitById, meeSheetFor, outfitName, setHero, swatchFill } from '../art/outfits.js';
import { drawSprite, drawIcon, spritesReady, frameAt } from '../art/sprites.js';
import { sfx, setSoundOn, setMusicOn } from '../audio.js';
import { WORLDS, SUPER_LANDS } from '../game/worlds.js';
import { RIDES, drawRidePreview } from '../art/rides.js';
import { WEAPONS, drawWeapon } from '../art/weapons.js';
import { DECOR, DECOR_TABS, drawDecor, drawRoom, roomFurnitureSpots, sendMeeTo, giveMeeTreat, meeIsBusy, meeGetUp, mover, moveClick } from './cathouse.js';
import { PROPS, ALL_PROPS, SUPER_PROPS, PROP_USE_WORDS, drawProp } from '../art/props.js';
import { drawShield, drawFreezeStar, drawMaze } from '../art/draw.js';
import { drawStudio } from './studio.js';

const SUPER_COUNT = SUPER_PROPS.length; // extra treats & toys in Super Mee

const W = 960;
const H = 640;
const HEADER = 104;           // height of the top bar
const COLUMNS = 10;           // levels in each row of the path
const ROW_GAP = 112;
const NODE_RADIUS = 24;

const PINK = '#7a2b55';

export function createMenu(save) {
  const unlocked = highestUnlocked(save);
  return {
    screen: 'map',            // 'map', 'profile', 'wardrobe', 'shop' or 'settings'
    selected: unlocked,       // level picked on the path
    scroll: 0,
    scrollTarget: null,
    card: 0,                  // picked card in the wardrobe or shop
    flash: null,              // { text, time } short message in a panel
    time: 0,
    hitAreas: [],             // clickable rectangles drawn this frame
  };
}

// ---------- extra heart slots ----------

export function heartPrice(save) {
  // 4th heart 300 coins, 5th 600, 6th 1000.
  return [300, 600, 1000][save.hearts - 3] ?? null;
}

// ---------- update ----------

// Mee's House remembers each change (buying things, new colours), so the
// Undo button can put the last one back, and give the coins back too.
const houseState = (save) => JSON.stringify({ decor: save.decor, decorHue: save.decorHue, coins: save.coins, wallpaper: save.wallpaper || null, decorPos: save.decorPos || {} });

function undoHouse(menu, save) {
  const last = (menu.houseUndo || []).pop();
  if (!last) return flash(menu, 'Nothing to undo yet', 'nope');
  const old = JSON.parse(last);
  save.decor = old.decor;
  save.decorHue = old.decorHue;
  save.wallpaper = old.wallpaper;
  save.decorPos = old.decorPos;
  if (!save.plans.infcoins) save.coins = old.coins;
  writeSave(save);
  flash(menu, '↩️ Undone! Mee\'s House is back how it was.');
}

function toggleMover(menu) {
  mover.on = !mover.on;
  mover.picked = null;
  meeGetUp();
  sfx('tick');
  if (mover.on) flash(menu, 'Click a piece of furniture to pick it up');
}

// Reset: takes every piece of furniture out of Mee's House and gives all
// the coins back. (Undo can bring it all back.)
function resetFurniture(menu, save) {
  if (!save.decor.length) return flash(menu, 'The house is already empty!', 'nope');
  const back = save.decor.reduce((sum, id) => sum + ((DECOR.find((d) => d.id === id) || {}).price || 0), 0);
  save.decor = [];
  save.decorHue = {};
  save.decorPos = {};
  if (!save.plans.infcoins) save.coins += back;
  writeSave(save);
  flash(menu, back ? `🧹 All furniture is out! You got ${back} coins back.` : '🧹 All furniture is out!', 'buy');
}

// Returns a level number when the player chooses to play one, otherwise null.
export function updateMenu(menu, save, dt) {
  if (menu.screen !== 'house' && menu.screen !== 'studio') return updateMenuInner(menu, save, dt);
  const before = houseState(save);
  menu.undoing = false;
  const result = updateMenuInner(menu, save, dt);
  if (!menu.undoing && houseState(save) !== before) {
    menu.houseUndo = [...(menu.houseUndo || []), before].slice(-30);
  }
  return result;
}

function updateMenuInner(menu, save, dt) {
  menu.time += dt;
  if (save.plans.infcoins) save.coins = INFINITE_COINS; // coins never run out
  if (menu.flash) {
    menu.flash.time += dt;
    if (menu.flash.time > 1.8) menu.flash = null;
  }
  const clicks = takeClicks();
  const wheel = takeWheel();

  // Clicks: find what was clicked from last frame's drawing.
  for (const click of clicks) {
    const hit = [...menu.hitAreas].reverse().find((a) =>
      click.x >= a.x && click.x <= a.x + a.w && click.y >= a.y && click.y <= a.y + a.h);
    if (hit) {
      const result = hit.action(click);
      if (result) return result;
    }
  }

  if (menu.screen === 'map') {
    const unlocked = highestUnlocked(save);
    const move = (n) => {
      const before = menu.selected;
      menu.selected = clamp(menu.selected + n, 1, LAST_LEVEL);
      if (menu.selected !== before) sfx('tick');
      followSelected(menu);
    };
    if (wasPressed('ArrowRight')) move(1);
    if (wasPressed('ArrowLeft')) move(-1);
    if (wasPressed('ArrowUp')) move(COLUMNS);
    if (wasPressed('ArrowDown')) move(-COLUMNS);
    if (wheel) {
      menu.scrollTarget = null;
      menu.scroll = clamp(menu.scroll + wheel, 0, maxScroll());
    }
    if (wasPressed(' ') || wasPressed('Enter')) {
      if (menu.selected <= unlocked) return menu.selected;
      sfx('nope');
    }
    if (wasPressed('p') || wasPressed('P')) openPanel(menu, 'profile', save);
    if (wasPressed('w') || wasPressed('W')) openPanel(menu, 'wardrobe', save);
    if (wasPressed('s') || wasPressed('S')) openPanel(menu, 'shop', save);
    if (wasPressed('o') || wasPressed('O')) openPanel(menu, 'settings', save);
  } else {
    if (wasPressed('Escape')) closePanel(menu);
    if (menu.screen === 'house' && wasPressed('Tab')) {
      const i = DECOR_TABS.findIndex((t) => t.id === (menu.houseTab || 'mee'));
      switchHouseTab(menu, DECOR_TABS[(i + 1) % DECOR_TABS.length].id);
    }
    if (menu.screen === 'house' && (wasPressed('r') || wasPressed('R'))) surpriseColors(menu, save);
    if (menu.screen === 'house' && (wasPressed('g') || wasPressed('G')) && meeIsBusy()) { meeGetUp(); sfx('pop'); }
    if (menu.screen === 'house' && (wasPressed('m') || wasPressed('M'))) toggleMover(menu);
    if (menu.screen === 'house' && (wasPressed('u') || wasPressed('U') || wasPressed('z') || wasPressed('Z'))) { menu.undoing = true; undoHouse(menu, save); }
    if (menu.screen === 'shop' && wasPressed('Tab')) switchShopTab(menu, (menu.shopTab || 'stuff') === 'stuff' ? 'outfits' : 'stuff');
    const cards = panelCards(menu, save);
    if (cards.length) {
      const pickCard = (n) => {
        const before = menu.card;
        menu.card = clamp(menu.card + n, 0, cards.length - 1);
        if (menu.card !== before) sfx('tick');
      };
      if (wasPressed('ArrowRight')) pickCard(1);
      if (wasPressed('ArrowLeft')) pickCard(-1);
      if (wasPressed('ArrowDown')) pickCard(menu.columns || 4);
      if (wasPressed('ArrowUp')) pickCard(-(menu.columns || 4));
      if (wasPressed(' ') || wasPressed('Enter')) cards[menu.card].action();
    }
    if (menu.screen === 'profile' && (wasPressed(' ') || wasPressed('Enter'))) renamePlayer(save);
    if (menu.screen === 'gift' && (wasPressed(' ') || wasPressed('Enter'))) {
      if (menu.gift && !menu.gift.opened) openGift(menu, save);
      else closePanel(menu);
    }
  }

  // Smooth scrolling toward the picked level.
  if (menu.scrollTarget !== null) {
    menu.scroll += (menu.scrollTarget - menu.scroll) * Math.min(1, dt * 10);
  }
  return null;
}

function openPanel(menu, screen, save) {
  if (screen === 'map') return closePanel(menu);
  sfx('pop');
  menu.screen = screen;
  // In the wardrobe, start on the outfit Mee is wearing.
  menu.card = screen === 'wardrobe' ? Math.max(0, OUTFITS.findIndex((o) => o.id === save.wearing)) : 0;
  menu.flash = null;
}

function closePanel(menu) {
  if (menu.screen !== 'map') sfx('pause');
  mover.on = false;
  mover.picked = null;
  menu.screen = 'map';
  return null;
}

function renamePlayer(save) {
  const name = window.prompt('What is your name?', save.name);
  if (name && name.trim()) {
    save.name = name.trim().slice(0, 16);
    writeSave(save);
  }
}

function flash(menu, text, sound = 'pop') {
  menu.flash = { text, time: 0 };
  sfx(sound);
}

// The cards in the wardrobe or shop, each with what happens when picked.
function panelCards(menu, save) {
  if (menu.screen === 'wardrobe') {
    // the shop's outfits, then the ones the player designed
    return [...OUTFITS, ...save.myOutfits].map((outfit) => ({
      outfit,
      action: () => {
        if (!save.outfits.includes(outfit.id)) {
          if (outfit.special) flash(menu, `${outfitName(outfit)} comes with the Super Mee Outfits plan`, 'nope');
          else flash(menu, `Buy ${outfitName(outfit)} in the shop first`, 'nope');
          return;
        }
        save.wearing = outfit.id;
        writeSave(save);
        flash(menu, `Mee is wearing ${outfitName(outfit)}!`);
      },
    }));
  }
  if (menu.screen === 'shop' && menu.shopTab === 'outfits') {
    return OUTFITS.filter((o) => o.price > 0).map((outfit) => ({
      outfit,
      price: outfit.price,
      action: () => {
        if (save.outfits.includes(outfit.id)) return flash(menu, 'You already have this one', 'nope');
        if (save.coins < outfit.price) return flash(menu, `You need ${outfit.price - save.coins} more coins`, 'nope');
        save.coins -= outfit.price;
        save.outfits.push(outfit.id);
        save.wearing = outfit.id;
        writeSave(save);
        flash(menu, `${outfitName(outfit)} unlocked! Mee is wearing it now.`, 'buy');
      },
    }));
  }
  if (menu.screen === 'shop') {
    const cards = [];
    const price = heartPrice(save);
    cards.push({
      heart: true,
      price,
      action: () => {
        if (price === null) return flash(menu, `Mee already has ${MAX_HEARTS} hearts!`, 'nope');
        if (save.coins < price) return flash(menu, `You need ${price - save.coins} more coins`, 'nope');
        save.coins -= price;
        save.hearts += 1;
        writeSave(save);
        flash(menu, `Mee now has ${save.hearts} hearts!`, 'buy');
      },
    });
    // rides: buy one, then click it to hop on or off
    for (const ride of RIDES) {
      cards.push({
        ride,
        price: ride.price,
        action: () => {
          if (!save.rides.includes(ride.id)) {
            if (save.coins < ride.price) return flash(menu, `You need ${ride.price - save.coins} more coins`, 'nope');
            save.coins -= ride.price;
            save.rides.push(ride.id);
            save.riding = ride.id;
            writeSave(save);
            return flash(menu, `${ride.name}! Mee rides it in the mazes now.`, 'buy');
          }
          save.riding = save.riding === ride.id ? null : ride.id;
          writeSave(save);
          flash(menu, save.riding ? `Mee is riding the ${ride.name}!` : 'Mee is walking again.');
        },
      });
    }
    // toy weapons: buy one, then click it to carry it (X swings it)
    for (const weapon of WEAPONS) {
      cards.push({
        weapon,
        price: weapon.price,
        action: () => {
          if (!save.weapons.includes(weapon.id)) {
            if (save.coins < weapon.price) return flash(menu, `You need ${weapon.price - save.coins} more coins`, 'nope');
            save.coins -= weapon.price;
            save.weapons.push(weapon.id);
            save.weapon = weapon.id;
            writeSave(save);
            return flash(menu, `${weapon.name}! In a level, ${forTouch('tap ⚔️', 'press X')} to swing it.`, 'buy');
          }
          save.weapon = save.weapon === weapon.id ? null : weapon.id;
          writeSave(save);
          flash(menu, save.weapon ? `Mee carries the ${weapon.name}. ${forTouch('Tap ⚔️', 'Press X')} to swing!` : `Mee put the ${weapon.name} away.`);
        },
      });
    }
    return cards;
  }
  if (menu.screen === 'house') {
    const tab = menu.houseTab || 'mee';
    if (tab === 'treats') {
      // free treats to eat or drink, and toys to hold. Super Mee gets page
      // after page more of them.
      const all = superTreats(save) ? ALL_PROPS : PROPS;
      const pages = Math.ceil(all.length / 10);
      menu.treatPage = clamp(menu.treatPage || 0, 0, pages - 1);
      return all.slice(menu.treatPage * 10, menu.treatPage * 10 + 10).map((prop) => ({
        prop,
        action: () => {
          return useTreat(menu, save, prop);
        },
      }));
    }
    return DECOR.filter((item) => item.group === tab).map((item) => ({
      item,
      action: () => {
        if (save.decor.includes(item.id)) {
          // Super Mee: click a thing you have to give it a new colour, again and again
          if (superHouse(save)) {
            save.decorHue = save.decorHue || {};
            save.decorHue[item.id] = Math.floor(Math.random() * 360);
            writeSave(save);
            return flash(menu, `New colour for the ${item.name}! Click again for another.`, 'buy');
          }
          return flash(menu, `Mee and the cats love the ${item.name}!`);
        }
        if (item.group === 'super' && !superHouse(save)) {
          return flash(menu, 'Get the Dream House plan in Super Mee to unlock this!', 'nope');
        }
        const price = save.plans.house ? 0 : item.price; // free with the Dream House plan
        if (save.coins < price) return flash(menu, `You need ${price - save.coins} more coins`, 'nope');
        save.coins -= price;
        save.decor.push(item.id);
        writeSave(save);
        flash(menu, `${item.name} added to Mee's House!`, 'buy');
      },
    }));
  }
  if (menu.screen === 'plans') {
    const pages = Math.ceil(PLANS.length / PLANS_PER_PAGE);
    menu.planPage = clamp(menu.planPage || 0, 0, pages - 1);
    return PLANS.slice(menu.planPage * PLANS_PER_PAGE, (menu.planPage + 1) * PLANS_PER_PAGE).map((plan) => ({
      plan,
      action: () => {
        if (plan.id === 'lands' && save.plans.lands === true) return openPanel(menu, 'lands', save);
        if (save.plans[plan.id] === true) return flash(menu, `You already have ${plan.name}!`, 'nope');
        const price = planPrice(plan, save);
        if (save.coins < price) return flash(menu, `You need ${price - save.coins} more coins`, 'nope');
        save.coins -= price;
        if (plan.id === 'outfits') {
          save.plans.outfits = true;
          for (const o of OUTFITS.filter((x) => x.special)) if (!save.outfits.includes(o.id)) save.outfits.push(o.id);
          save.wearing = 'rainbow';
          flash(menu, 'Special outfits unlocked! Mee is wearing Rainbow Magic.', 'buy');
        } else if (plan.id === 'house') {
          save.plans.house = true;
          flash(menu, "Dream House! Everything for Mee's House is free now.", 'buy');
        } else if (plan.id === 'magic') {
          save.plans.magic = true;
          flash(menu, `Magic Spray! In a level, ${forTouch('tap 🎨', 'press C')} to change your spray.`, 'buy');
        } else if (plan.id === 'infcoins') {
          save.plans.infcoins = true;
          save.coins = INFINITE_COINS;
          flash(menu, 'Infinite Coins! Buy anything you like, forever.', 'buy');
        } else if (plan.id === 'shield') {
          save.plans.shield = true;
          flash(menu, 'Forever Shield! Mee is always safe now.', 'buy');
        } else if (plan.id === 'lands') {
          save.plans.lands = true;
          flash(menu, 'Magic Lands! Press 🗺️ Lands on the map.', 'buy');
        } else if (plan.id === 'treats') {
          save.plans.treats = true;
          flash(menu, "Infinite Treats! Find them in Mee's House, Treats & toys.", 'buy');
        } else {
          save.plans[plan.id] = true; // on forever
          flash(menu, `${plan.name} is on forever!`, 'buy');
        }
        writeSave(save);
      },
    }));
  }
  if (menu.screen === 'lands') {
    return LAND_CHOICES.map((land) => ({
      land,
      action: () => {
        if (land.id !== 'normal' && !save.plans.lands) {
          return flash(menu, 'Get Magic Lands in Super Mee to play in this land!', 'nope');
        }
        save.land = land.id;
        writeSave(save);
        flash(menu, land.id === 'normal' ? 'Back to the normal lands!' : `Every level is in ${land.name} now!`, 'buy');
      },
    }));
  }
  if (menu.screen === 'settings') {
    return [
      {
        setting: 'sound',
        label: 'Sound effects',
        action: () => {
          save.sound = !save.sound;
          setSoundOn(save.sound);
          writeSave(save);
          flash(menu, `Sound effects ${save.sound ? 'on' : 'off'}`);
        },
      },
      {
        setting: 'music',
        label: 'Music',
        action: () => {
          save.music = !save.music;
          setMusicOn(save.music);
          writeSave(save);
          flash(menu, `Music ${save.music ? 'on' : 'off'}`);
        },
      },
    ];
  }
  return [];
}

// ---------- Cat house ----------

// Super Mee house things: with the Dream House plan.
// Mee eats, drinks or holds a treat or toy.
function useTreat(menu, save, prop) {
  if (prop.use === 'hold') {
    save.holding = save.holding === prop.id ? null : prop.id;
    writeSave(save);
    return flash(menu, save.holding ? `Mee is holding the ${prop.name}! She takes it into the mazes too.` : `Mee put the ${prop.name} away.`, 'buy');
  }
  giveMeeTreat(prop.id);
  return flash(menu, prop.use === 'drink' ? `Mee drinks the ${prop.name}!` : `Mee eats the ${prop.name}!`, 'buy');
}

function superHouse(save) {
  return save.plans.house;
}
// Super Mee treats & toys: the Infinite Treats plan (or Dream House).
function superTreats(save) {
  return save.plans.treats || superHouse(save);
}

function switchHouseTab(menu, id) {
  if ((menu.houseTab || 'mee') === id) return;
  menu.houseTab = id;
  menu.card = 0;
  sfx('tick');
}

// Super Mee "Surprise me!": every thing in the house gets a new colour.
// There are endless mixes to find.
function surpriseColors(menu, save) {
  if (!superHouse(save)) return flash(menu, 'Get the Dream House plan in Super Mee for endless colours!', 'nope');
  if (!save.decor.length) return flash(menu, 'Get some things for the house first!', 'nope');
  save.decorHue = {};
  for (const id of save.decor) save.decorHue[id] = Math.floor(Math.random() * 360);
  writeSave(save);
  return flash(menu, 'Surprise! A brand new look for Mee\'s House!', 'buy');
}

function drawHouse(ctx, menu, save) {
  const panel = drawPanel(ctx, menu, "Mee's House");
  drawRoom(ctx, panel.x + 20, panel.y + 62, panel.w - 40, 200, save, menu.time);
  // click a bed, bath or chair and Mee goes to use it
  // (in Move mode, clicks pick things up and put them down instead)
  if (mover.on && mover.room) {
    menu.hitAreas.push({
      ...mover.room,
      action: (click) => {
        const what = moveClick(save, click.x, click.y);
        if (what === 'picked') flash(menu, 'Now click where it should go!');
        else if (what === 'moved') { writeSave(save); sfx('pop'); }
        else if (what === 'nothing') flash(menu, 'Click a piece of furniture to pick it up', 'nope');
        return null;
      },
    });
  } else {
    for (const spot of roomFurnitureSpots()) {
      menu.hitAreas.push({ ...spot, action: () => { sendMeeTo(spot.key); return null; } });
    }
  }

  // Get up: when Mee is sleeping, sitting or bathing (G key too)
  if (meeIsBusy() && !mover.on) {
    const gw = 120;
    const gx = W / 2 - gw / 2;
    const gy = panel.y + 70;
    ctx.fillStyle = '#ff6fa8';
    roundRect(ctx, gx, gy, gw, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⬆️ Get up', W / 2, gy + 16);
    menu.hitAreas.push({ x: gx, y: gy, w: gw, h: 30, action: () => { meeGetUp(); sfx('pop'); return null; } });
  }

  // tabs: For Mee, For the cats, Super Mee (Tab key or click to switch)
  const tab = menu.houseTab || 'mee';
  const tabW = DECOR_TABS.length > 3 ? 160 : 170;
  const tabStart = W / 2 - (tabW * DECOR_TABS.length + 10 * (DECOR_TABS.length - 1)) / 2;
  DECOR_TABS.forEach((t, i) => {
    const tx = tabStart + i * (tabW + 10);
    const ty = panel.y + 270;
    const on = t.id === tab;
    ctx.fillStyle = on ? '#ff6fa8' : '#ffe3ef';
    roundRect(ctx, tx, ty, tabW, 28, 14);
    ctx.fill();
    ctx.fillStyle = on ? '#ffffff' : PINK;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.name, tx + tabW / 2, ty + 15);
    menu.hitAreas.push({ x: tx, y: ty, w: tabW, h: 28, action: () => { switchHouseTab(menu, t.id); return null; } });
  });

  // Undo: puts back the last change (top right, next to the close button)
  {
    const has = (menu.houseUndo || []).length > 0;
    const bw = 110;
    const bx = panel.x + panel.w - 72 - bw;
    const by = panel.y + 22;
    ctx.save();
    ctx.globalAlpha = has ? 1 : 0.45;
    ctx.fillStyle = '#ffe3ef';
    roundRect(ctx, bx, by, bw, 32, 16);
    ctx.fill();
    ctx.fillStyle = PINK;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('↩️ Undo', bx + bw / 2, by + 17);
    ctx.restore();
    menu.hitAreas.push({ x: bx, y: by, w: bw, h: 32, action: () => { menu.undoing = true; undoHouse(menu, save); return null; } });
    // Reset all furniture: bottom left corner
    const rw = 96;
    const rx = panel.x + 16;
    const ry = panel.y + panel.h - 44;
    ctx.save();
    ctx.globalAlpha = save.decor.length ? 1 : 0.45;
    ctx.fillStyle = '#ffe3ef';
    roundRect(ctx, rx, ry, rw, 32, 16);
    ctx.fill();
    ctx.fillStyle = PINK;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧹 Reset', rx + rw / 2, ry + 17);
    ctx.restore();
    menu.hitAreas.push({ x: rx, y: ry, w: rw, h: 32, action: () => { resetFurniture(menu, save); return null; } });
    // Move: pick things up and put them somewhere else (M key too)
    const mw = 104;
    const mx = rx + rw + 8;
    ctx.fillStyle = mover.on ? '#ff6fa8' : '#ffe3ef';
    roundRect(ctx, mx, ry, mw, 32, 16);
    ctx.fill();
    ctx.fillStyle = mover.on ? '#ffffff' : PINK;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mover.on ? '✓ Done' : '✋ Move', mx + mw / 2, ry + 17);
    menu.hitAreas.push({ x: mx, y: ry, w: mw, h: 32, action: () => { toggleMover(menu); return null; } });
  }

  // Super Mee: "Surprise me!" gives everything new colours
  if (tab === 'treats' ? superTreats(save) : superHouse(save)) {
    const bx = panel.x + 28;
    const by = panel.y + 22;
    ctx.fillStyle = '#ffe3ef';
    roundRect(ctx, bx, by, 150, 32, 16);
    ctx.fill();
    ctx.fillStyle = PINK;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎲 Surprise me!', bx + 75, by + 17);
    menu.hitAreas.push({
      x: bx, y: by, w: 150, h: 32,
      action: () => {
        if (tab === 'treats') useTreat(menu, save, ALL_PROPS[Math.floor(Math.random() * ALL_PROPS.length)]);
        else surpriseColors(menu, save);
        return null;
      },
    });
  }

  // two rows of four things to buy (treats & toys: two rows of five)
  const cards = panelCards(menu, save);
  if (tab === 'treats') return drawTreatCards(ctx, menu, save, panel, cards);
  const columns = 4;
  const cardW = 164;
  const cardH = 78;
  const gap = 8;
  const startX = W / 2 - (cardW * columns + gap * (columns - 1)) / 2;
  menu.columns = columns;
  cards.forEach((card, i) => {
    const { item } = card;
    const x = startX + (i % columns) * (cardW + gap);
    const y = panel.y + 306 + Math.floor(i / columns) * (cardH + 6);
    const owned = save.decor.includes(item.id);
    const picked = i === menu.card;
    ctx.fillStyle = picked ? '#ffe3ef' : '#ffffff';
    ctx.strokeStyle = picked ? '#ff6fa8' : '#f0c9da';
    ctx.lineWidth = picked ? 3 : 2;
    roundRect(ctx, x, y, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();
    // picture on the left, name and price on the right
    const iconSize = { tree: 50, window: 54, meebed: 70, lamp: 58, mirror: 64, dresser: 64, castle: 58,
      chandelier: 70, rainbow: 70, throne: 64, lollipop: 66, rug: 56 }[item.id] || 60;
    const iconBottom = { chandelier: y + 12, rainbow: y + 54 }[item.id] || y + cardH - 8;
    drawDecor(ctx, item.id, x + 40, iconBottom, iconSize, owned ? (save.decorHue || {})[item.id] : 0);
    const tx = x + 112;
    ctx.fillStyle = PINK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(item.name, tx, y + 30);
    ctx.font = '12px "Trebuchet MS", sans-serif';
    if (owned && superHouse(save)) {
      ctx.fillStyle = '#2e9e5b';
      ctx.fillText('🎨 New colour', tx, y + 52);
    } else if (owned) {
      ctx.fillStyle = '#2e9e5b';
      ctx.fillText('✓ In the house', tx, y + 52);
    } else if (item.group === 'super' && !superHouse(save)) {
      ctx.fillStyle = '#9b7aa8';
      ctx.fillText('🔒 Dream House', tx, y + 52);
    } else if (save.plans.house || item.group === 'super') {
      ctx.fillStyle = '#ff4f8b';
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.fillText('Free!', tx, y + 52);
    } else {
      ctx.fillStyle = save.coins >= item.price ? PINK : '#b9a9b2';
      ctx.fillText(`${item.price} coins`, tx + 8, y + 52);
      drawIconOrEmoji(ctx, 'coin', tx - 28, y + 52, 16);
    }
    ctx.textAlign = 'left';
    menu.hitAreas.push({ x, y, w: cardW, h: cardH, action: () => { menu.card = i; card.action(); return null; } });
    // Super Mee: a little rainbow button makes it rainbow coloured
    if (owned && superHouse(save)) {
      const rx = x + 14;
      const ry = y + 14;
      const on = (save.decorHue || {})[item.id] === 'rainbow';
      ctx.fillStyle = swatchFill(ctx, { rainbow: true }, rx - 12, ry - 12, rx + 12, ry + 12);
      ctx.strokeStyle = on ? '#ff3d8b' : '#ffffff';
      ctx.lineWidth = on ? 3 : 2;
      ctx.beginPath();
      ctx.arc(rx, ry, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      menu.hitAreas.push({
        x: rx - 12, y: ry - 12, w: 24, h: 24,
        action: () => {
          menu.card = i;
          save.decorHue = { ...(save.decorHue || {}), [item.id]: 'rainbow' };
          writeSave(save);
          flash(menu, `🌈 Rainbow ${item.name}!`, 'buy');
          return null;
        },
      });
    }
  });
}

// The Treats & toys cards: a big picture, the name, and what Mee does.
function drawTreatCards(ctx, menu, save, panel, cards) {
  // Super Mee: pages of treats and toys, with arrows
  const all = superTreats(save) ? ALL_PROPS : PROPS;
  const pages = Math.ceil(all.length / 10);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (pages > 1) {
    const py = panel.y + 482;
    [[-1, '◀', W / 2 - 150], [1, '▶', W / 2 + 150]].forEach(([d, arrow, ax]) => {
      ctx.fillStyle = '#ffd3e6';
      ctx.beginPath();
      ctx.arc(ax, py, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PINK;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(arrow, ax + d, py + 1);
      menu.hitAreas.push({ x: ax - 18, y: py - 16, w: 36, h: 32, action: () => {
        menu.treatPage = ((menu.treatPage || 0) + d + pages) % pages;
        menu.card = 0;
        sfx('tick');
        return null;
      } });
    });
    ctx.fillStyle = '#9b6bff';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(`✨ Super Mee: page ${(menu.treatPage || 0) + 1} of ${pages}`, W / 2, panel.y + 482);
  } else {
    ctx.fillStyle = '#9b7aa8';
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.fillText(`✨ ${SUPER_COUNT} more treats & toys with Infinite Treats in Super Mee`, W / 2, panel.y + 482);
  }
  const columns = 5;
  const cardW = 128;
  const cardH = 78;
  const gap = 8;
  const startX = W / 2 - (cardW * columns + gap * (columns - 1)) / 2;
  menu.columns = columns;
  cards.forEach((card, i) => {
    const { prop } = card;
    const x = startX + (i % columns) * (cardW + gap);
    const y = panel.y + 306 + Math.floor(i / columns) * (cardH + 6);
    const holding = save.holding === prop.id;
    const picked = i === menu.card;
    ctx.fillStyle = holding ? '#e6f7ec' : picked ? '#ffe3ef' : '#ffffff';
    ctx.strokeStyle = holding ? '#2e9e5b' : picked ? '#ff6fa8' : '#f0c9da';
    ctx.lineWidth = picked || holding ? 3 : 2;
    roundRect(ctx, x, y, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();
    drawProp(ctx, prop.id, x + 32, y + cardH / 2, 50);
    ctx.fillStyle = PINK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(prop.name, x + 88, y + 30);
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = holding ? '#2e9e5b' : '#ff4f8b';
    ctx.fillText(holding ? '✓ Holding' : PROP_USE_WORDS[prop.use], x + 88, y + 52);
    ctx.textAlign = 'left';
    menu.hitAreas.push({ x, y, w: cardW, h: cardH, action: () => { menu.card = i; card.action(); return null; } });
  });
}

// A little pink house with a cat face in the window.
function drawHouseIcon(ctx, cx, cy, size) {
  const s = size;
  ctx.fillStyle = '#ffb3d1';
  ctx.fillRect(cx - s * 0.28, cy - s * 0.05, s * 0.56, s * 0.36);
  ctx.fillStyle = '#ff5f9e';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.38, cy - s * 0.02);
  ctx.lineTo(cx, cy - s * 0.36);
  ctx.lineTo(cx + s * 0.38, cy - s * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a2b55';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeRect(cx - s * 0.28, cy - s * 0.05, s * 0.56, s * 0.36);
  // cat face in the round window
  ctx.fillStyle = '#ffd59e';
  ctx.beginPath();
  ctx.arc(cx, cy + s * 0.12, s * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.1, cy + s * 0.07);
  ctx.lineTo(cx - s * 0.08, cy - s * 0.01);
  ctx.lineTo(cx - s * 0.03, cy + s * 0.04);
  ctx.moveTo(cx + s * 0.1, cy + s * 0.07);
  ctx.lineTo(cx + s * 0.08, cy - s * 0.01);
  ctx.lineTo(cx + s * 0.03, cy + s * 0.04);
  ctx.fill();
  ctx.fillStyle = '#7a2b55';
  ctx.beginPath();
  ctx.arc(cx - s * 0.04, cy + s * 0.11, s * 0.015, 0, Math.PI * 2);
  ctx.arc(cx + s * 0.04, cy + s * 0.11, s * 0.015, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- Daily gift ----------
// Once a day a gift box pops up on the main screen. Coming back on
// following days makes the gift bigger (up to 7 days in a row).

function dayString(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Opens the gift panel if today's gift hasn't been opened yet.
export function checkDailyGift(menu, save) {
  if (save.lastGiftDay === dayString(new Date())) return;
  menu.screen = 'gift';
  menu.gift = { opened: false, time: 0, prize: null };
  sfx('pop');
}

function openGift(menu, save) {
  if (!menu.gift || menu.gift.opened) return;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  save.giftStreak = save.lastGiftDay === dayString(yesterday) ? save.giftStreak + 1 : 1;
  save.lastGiftDay = dayString(today);
  const day = Math.min(save.giftStreak, 7);
  const coins = 50 + (day - 1) * 25; // 50 coins on day 1, up to 200 on day 7
  save.coins += coins;
  const lines = [`+${coins} coins`];
  // every third day in a row: a little taste of a Super Mee plan too
  if (save.giftStreak % 3 === 0) {
    // (only plans you don't have forever yet; otherwise extra coins)
    const choices = ['hearts', 'coins', 'freeze'].filter((p) => save.plans[p] !== true);
    if (choices.length) {
      const plan = choices[Math.floor(Math.random() * choices.length)];
      save.plans[plan] = (save.plans[plan] || 0) + 2;
      lines.push(`+2 levels of ${{ hearts: 'Infinite Hearts', coins: 'Double Coins', freeze: 'Freeze Spray' }[plan]}`);
    } else {
      save.coins += 50;
      lines.push('+50 bonus coins');
    }
  }
  writeSave(save);
  menu.gift.opened = true;
  menu.gift.time = 0;
  menu.gift.prize = lines;
  sfx('buy');
}

function drawGift(ctx, menu, save) {
  const panel = drawPanel(ctx, menu, 'Daily Gift');
  const gift = menu.gift || { opened: true, time: 0, prize: [] };
  gift.time += 1 / 60;
  const cx = W / 2;
  const cy = panel.y + 190;
  if (!gift.opened) {
    const wobble = Math.sin(menu.time * 6) * 0.06;
    drawGiftBox(ctx, cx, cy, 150, wobble, false);
    ctx.fillStyle = PINK;
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.fillText('A present for you!', cx, panel.y + 320);
    ctx.font = '17px "Trebuchet MS", sans-serif';
    ctx.fillText(forTouch('Tap the gift to open it', 'Click the gift or press Space to open it'), cx, panel.y + 352);
    ctx.textAlign = 'left';
    menu.hitAreas.push({ x: cx - 100, y: cy - 110, w: 200, h: 200, action: () => { openGift(menu, save); return null; } });
  } else {
    drawGiftBox(ctx, cx, cy + 20, 120, 0, true);
    // sparkles bursting out
    const t = Math.min(1, gift.time * 1.5);
    const colors = ['#ff6fa8', '#ffcc3d', '#3fb4ff', '#9b6bff', '#2ecc71'];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 40 + t * 110;
      ctx.globalAlpha = 1 - t * 0.6;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy - 20 + Math.sin(a) * r * 0.7, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = PINK;
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
    (gift.prize || []).forEach((line, i) => ctx.fillText(line, cx, panel.y + 310 + i * 34));
    ctx.font = '16px "Trebuchet MS", sans-serif';
    const streak = save.giftStreak;
    ctx.fillText(streak > 1 ? `${streak} days in a row! Come back tomorrow for an even bigger gift.`
      : 'Come back tomorrow for a bigger gift!', cx, panel.y + 400);
    ctx.textAlign = 'left';
  }
}

// A wrapped present. When open, the lid sits tilted on top.
function drawGiftBox(ctx, cx, cy, size, tilt, open) {
  const w = size;
  const h = size * 0.7;
  ctx.save();
  ctx.translate(cx, cy + h / 2);
  ctx.rotate(tilt);
  // box
  ctx.fillStyle = '#ff6fa8';
  roundRect(ctx, -w / 2, -h, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd84d';
  ctx.fillRect(-w * 0.08, -h, w * 0.16, h);
  // lid
  ctx.save();
  if (open) {
    ctx.translate(-w * 0.35, -h - size * 0.35);
    ctx.rotate(-0.5);
  } else {
    ctx.translate(0, -h);
  }
  ctx.fillStyle = '#ff4f8b';
  roundRect(ctx, -w * 0.56, -size * 0.2, w * 1.12, size * 0.22, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd84d';
  ctx.fillRect(-w * 0.08, -size * 0.2, w * 0.16, size * 0.22);
  // bow
  ctx.fillStyle = '#ffd84d';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * size * 0.14, -size * 0.27, size * 0.14, size * 0.08, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// ---------- Super Mee Plans ----------
function planPrice(plan) {
  return plan.price;
}

// Bought with game coins, and every plan lasts forever once bought.
// (A number instead of true means a few free levels from the daily gift.)
export const PLANS = [
  { id: 'hearts', name: 'Infinite Hearts', price: 400, icon: 'heart', forever: true,
    about: ['Hearts never run', 'out, forever'] },
  { id: 'coins', name: 'Double Coins', price: 300, icon: 'coin', forever: true,
    about: ['Twice the coins', 'on every level'] },
  { id: 'freeze', name: 'Freeze Spray', price: 350, icon: 'water', forever: true,
    about: ['Sprayed monsters', 'freeze, forever'] },
  { id: 'outfits', name: 'Special Outfits', price: 750, icon: 'shirt', forever: true,
    about: ['Rainbow, Gold and', 'Snow dresses'] },
  { id: 'house', name: 'Dream House', price: 600, icon: 'house', forever: true,
    about: ['All house things', 'free, forever'] },
  { id: 'magic', name: 'Magic Spray', price: 750, icon: 'water', forever: true,
    about: ['Bubbles, glitter,', 'paint, wall magic'] },
  { id: 'infcoins', name: 'Infinite Coins', price: 1500, icon: 'coin', forever: true,
    about: ['Coins never', 'run out, forever'] },
  { id: 'shield', name: 'Forever Shield', price: 1000, icon: 'shield', forever: true,
    about: ['Fireballs and monsters', "can't hurt Mee"] },
  { id: 'treats', name: 'Infinite Treats', price: 500, icon: 'house', forever: true,
    about: ['58 more treats and', 'toys for Mee'] },
  { id: 'lands', name: 'Magic Lands', price: 1000, emojis: ['🐠', '🚀', '🌈'], forever: true,
    about: ['5 new lands for', 'every level'] },
  { id: 'speed', name: 'Super Speed', price: 600, emojis: ['⚡', '👟'], forever: true,
    about: ['Mee runs', 'super fast'] },
  { id: 'megaspray', name: 'Mega Spray', price: 600, emojis: ['💦', '💦'], forever: true,
    about: ['Spray reaches', 'twice as far'] },
  { id: 'magnet', name: 'Cat Magnet', price: 750, emojis: ['🧲', '🐱'], forever: true,
    about: ['Cats close by', 'jump to Mee'] },
  { id: 'radar', name: 'Cat Radar', price: 500, emojis: ['📡', '🐱'], forever: true,
    about: ['Arrows show where', 'the cats are'] },
  { id: 'monradar', name: 'Monster Radar', price: 500, emojis: ['📡', '👾'], forever: true,
    about: ['Arrows show where', 'the monsters are'] },
];
const PLANS_PER_PAGE = 10;

// Infinite Coins plan: the coin count is kept this high, and shows as ∞.
const INFINITE_COINS = 999999;
function coinText(save) {
  return save.plans.infcoins ? '∞' : String(save.coins);
}
// Writes the coin count; ∞ is drawn bigger so it is easy to see.
function fillCoins(ctx, save, x, y) {
  if (!save.plans.infcoins) return ctx.fillText(String(save.coins), x, y);
  ctx.save();
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillText('∞', x, y - 2);
  ctx.restore();
}

// ---------- the level path ----------

function nodePosition(level) {
  const index = level - 1;
  const row = Math.floor(index / COLUMNS);
  const col = index % COLUMNS;
  const x = 105 + (row % 2 === 0 ? col : COLUMNS - 1 - col) * 83;
  const y = (9 - row) * ROW_GAP + HEADER + 80; // level 1 is at the bottom
  return { x, y };
}

function maxScroll() {
  return nodePosition(1).y + 90 - H;
}

function followSelected(menu) {
  const { y } = nodePosition(menu.selected);
  menu.scrollTarget = clamp(y - (H + HEADER) / 2, 0, maxScroll());
}

export function scrollToSelected(menu) {
  followSelected(menu);
  menu.scroll = menu.scrollTarget;
}

// ---------- drawing ----------

export function drawMenu(ctx, menu, save) {
  menu.hitAreas = [];
  drawMap(ctx, menu, save);
  drawHeader(ctx, menu, save);
  if (menu.screen === 'profile') drawProfile(ctx, menu, save);
  if (menu.screen === 'wardrobe') drawWardrobe(ctx, menu, save);
  if (menu.screen === 'shop') drawShop(ctx, menu, save);
  if (menu.screen === 'settings') drawSettings(ctx, menu, save);
  if (menu.screen === 'plans') drawPlans(ctx, menu, save);
  if (menu.screen === 'gift') drawGift(ctx, menu, save);
  if (menu.screen === 'house') drawHouse(ctx, menu, save);
  if (menu.screen === 'lands') drawLands(ctx, menu, save);
  if (menu.screen === 'studio') drawStudio(ctx, menu, save, { drawPanel, roundRect, flash, undo: () => { menu.undoing = true; undoHouse(menu, save); }, canUndo: () => (menu.houseUndo || []).length > 0 });
}

function drawMap(ctx, menu, save) {
  const unlocked = highestUnlocked(save);
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, '#ffe3f0');
  gradient.addColorStop(1, '#ffd9c9');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(0, -menu.scroll);

  // soft clouds / dots for decoration
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 197) % W;
    const y = HEADER + ((i * 131) % 1200);
    ctx.beginPath();
    ctx.arc(x, y, 6 + (i % 5) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // the winding path
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [width, color] of [[22, '#e9b8cf'], [14, '#fff3d9']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let level = 1; level <= LAST_LEVEL; level++) {
      const p = nodePosition(level);
      if (level === 1) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  // the level dots
  for (let level = 1; level <= LAST_LEVEL; level++) {
    const { x, y } = nodePosition(level);
    const screenY = y - menu.scroll;
    if (screenY < HEADER - 60 || screenY > H + 60) continue;
    const stars = save.stars[level] || 0;
    const isNext = level === unlocked && !stars;
    const locked = level > unlocked;

    if (isNext) {
      ctx.fillStyle = `rgba(255, 210, 80, ${0.35 + 0.2 * Math.sin(menu.time * 4)})`;
      ctx.beginPath();
      ctx.arc(x, y, NODE_RADIUS + 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = locked ? '#d9ccd3' : stars ? '#ff6fa8' : '#ffc93c';
    ctx.strokeStyle = locked ? '#b9a9b2' : PINK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, NODE_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = locked ? '#9b8a94' : '#ffffff';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(locked ? '🔒' : String(level), x, y + 1);

    // stars earned
    if (stars) {
      const freeze = save.freezeStars && save.freezeStars[level];
      const shift = freeze ? -7 : 0;
      for (let i = 0; i < 3; i++) {
        drawStarShape(ctx, x + shift + (i - 1) * 15, y + NODE_RADIUS + 10, 7, i < stars ? '#ffc93c' : '#ecdde5');
      }
      if (freeze) drawFreezeStar(ctx, x + shift + 30, y + NODE_RADIUS + 10, 8);
    }

    // picked level: a ring
    if (level === menu.selected) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, NODE_RADIUS + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    const pick = level;
    menu.hitAreas.push({
      x: x - NODE_RADIUS, y: screenY - NODE_RADIUS, w: NODE_RADIUS * 2, h: NODE_RADIUS * 2,
      action: () => {
        if (pick > unlocked) { sfx('nope'); return null; }
        if (menu.selected === pick) return pick; // second click plays it
        menu.selected = pick;
        sfx('tick');
        return null;
      },
    });
  }

  // a sign at the start of each world
  for (const world of WORLDS) {
    const { x, y } = nodePosition(world.from);
    const sy = y - 44; // (the path is already shifted by the scroll)
    if (sy - menu.scroll < HEADER - 20 || sy - menu.scroll > H + 20) continue;
    const text = `${world.emoji} ${world.name}`;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(text).width + 22;
    const lx = Math.min(W - tw - 8, Math.max(8, x - tw / 2));
    ctx.fillStyle = world.wall;
    roundRect(ctx, lx, sy - 13, tw, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, lx + tw / 2, sy + 1);
    ctx.textAlign = 'left';
  }

  // Mee standing on the picked level
  const p = nodePosition(menu.selected);
  const hop = Math.abs(Math.sin(menu.time * 3)) * 4;
  if (spritesReady()) {
    const sheet = meeSheetFor(save.wearing);
    drawSprite(ctx, sheet, 'idle_down', frameAt(sheet, 'idle_down', menu.time), p.x + 34, p.y + 6 - hop, 78);
  }
  ctx.restore();
  ctx.textAlign = 'left';

  // help line
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  roundRect(ctx, W / 2 - 300, H - 40, 600, 30, 15);
  ctx.fill();
  ctx.fillStyle = PINK;
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const selectedText = menu.selected <= unlocked
    ? `Level ${menu.selected}: ${forTouch('tap it again', 'press Space (or click it again)')} to play`
    : `Level ${menu.selected} is locked. Finish level ${unlocked} first!`;
  ctx.fillText(selectedText, W / 2, H - 25);

  // Magic Lands button (Super Mee): pick the land the levels are in
  if (save.plans.lands) {
    const land = LAND_CHOICES.find((l) => l.id === (save.land || 'normal')) || LAND_CHOICES[0];
    const bx = W / 2 + 310;
    const by = H - 40;
    ctx.fillStyle = land.wall;
    roundRect(ctx, bx, by, 132, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🗺️ Lands: ${land.emoji}`, bx + 66, H - 25);
    menu.hitAreas.push({ x: bx, y: by, w: 132, h: 30, action: () => { openPanel(menu, 'lands', save); return null; } });
  }
  ctx.textAlign = 'left';
}

function drawHeader(ctx, menu, save) {
  ctx.fillStyle = 'rgba(255, 247, 251, 0.95)';
  ctx.fillRect(0, 0, W, HEADER);
  ctx.fillStyle = '#f3c6da';
  ctx.fillRect(0, HEADER - 3, W, 3);

  ctx.fillStyle = PINK;
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText(`Hi, ${save.name}!`, 24, 36);
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillText(`Levels ${levelsDone(save)}/100`, 24, 74);
  drawIconOrEmoji(ctx, 'star', 160, 74, 26);
  ctx.fillText(`${totalStars(save)}`, 176, 74);
  drawIconOrEmoji(ctx, 'coin', 236, 74, 26);
  fillCoins(ctx, save, 252, 74);

  menu.hitAreas.push({ x: 0, y: 0, w: W, h: HEADER, action: () => null }); // the bar covers the path

  // the three icons in the top right corner
  const icons = [
    { name: 'cat', label: 'Profile', screen: 'profile' },
    { name: 'shirt', label: 'Wardrobe', screen: 'wardrobe' },
    { name: 'bag', label: 'Shop', screen: 'shop' },
    { name: 'gear', label: 'Settings', screen: 'settings' },
    { name: 'infinity', label: 'Super Mee', screen: 'plans' },
    { name: 'house', label: "Mee's House", screen: 'house' },
    { name: 'palette', label: 'Design', screen: 'studio' },
  ];
  icons.forEach((icon, i) => {
    const cx = W - 556 + i * 84;
    const cy = 42;
    const active = menu.screen === icon.screen;
    ctx.fillStyle = active ? '#ffd6e7' : '#ffffff';
    ctx.strokeStyle = '#f0b6cf';
    ctx.lineWidth = 2;
    roundRect(ctx, cx - 32, cy - 32, 64, 64, 18);
    ctx.fill();
    ctx.stroke();
    drawIconOrEmoji(ctx, icon.name, cx, cy, 54);
    ctx.fillStyle = PINK;
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(icon.label, cx, cy + 46);
    ctx.textAlign = 'left';
    menu.hitAreas.push({
      x: cx - 32, y: cy - 32, w: 64, h: 64,
      action: () => { openPanel(menu, active ? 'map' : icon.screen, save); return null; },
    });
  });
}

// A big card in the middle of the screen with a title and a close button.
function drawPanel(ctx, menu, title) {
  ctx.fillStyle = 'rgba(122, 43, 85, 0.35)';
  ctx.fillRect(0, 0, W, H);
  menu.hitAreas.push({ x: 0, y: 0, w: W, h: H, action: () => null }); // block clicks behind
  const x = 110;
  const y = 70;
  const w = W - 220;
  const h = H - 120;
  ctx.fillStyle = '#fff7fb';
  roundRect(ctx, x, y, w, h, 26);
  ctx.fill();
  ctx.fillStyle = PINK;
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, y + 40);

  // close button
  ctx.fillStyle = '#ffd6e7';
  ctx.beginPath();
  ctx.arc(x + w - 34, y + 34, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PINK;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText('✕', x + w - 34, y + 35);
  menu.hitAreas.push({ x: x + w - 52, y: y + 16, w: 36, h: 36, action: () => closePanel(menu) });

  // short message
  if (menu.flash) {
    ctx.fillStyle = PINK;
    roundRect(ctx, W / 2 - 220, y + h - 52, 440, 36, 18);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillText(menu.flash.text, W / 2, y + h - 34);
  }
  ctx.textAlign = 'left';
  return { x, y, w, h };
}

function drawProfile(ctx, menu, save) {
  const p = drawPanel(ctx, menu, 'Profile');
  // Mee as the player picked (girl or boy) in the outfit being worn
  if (spritesReady()) {
    const t = menu.time || 0;
    drawSprite(ctx, meeSheetFor(save.wearing), 'idle_down', t % 3 > 2.85 ? 1 : 0, p.x + 150, p.y + 300, 220);
  } else {
    drawIconOrEmoji(ctx, 'cat', p.x + 150, p.y + 190, 150);
  }
  ctx.fillStyle = PINK;
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillText(save.name, p.x + 290, p.y + 110);
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillText(forTouch('(tap your name to change it)', '(click your name or press Space to change it)'), p.x + 290, p.y + 140);
  menu.hitAreas.push({ x: p.x + 290, y: p.y + 85, w: 300, h: 50, action: () => { renamePlayer(save); return null; } });

  const rows = [
    ['star', 'Total points', save.totalPoints],
    ['coin', 'Coins', coinText(save)],
    ['cat', 'Cats rescued', save.catsRescued],
    ['star', 'Stars', `${totalStars(save)} / 300`],
    ['heart', 'Hearts', `${save.hearts} / ${MAX_HEARTS}`],
  ];
  ctx.font = '20px "Trebuchet MS", sans-serif';
  rows.forEach(([icon, label, value], i) => {
    const y = p.y + 190 + i * 44;
    drawIconOrEmoji(ctx, icon, p.x + 305, y, 32);
    ctx.fillStyle = PINK;
    ctx.fillText(label, p.x + 330, y);
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(String(value), p.x + 500, y);
    ctx.font = '20px "Trebuchet MS", sans-serif';
  });
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillText(`Levels finished: ${levelsDone(save)} of 100`, p.x + 120, p.y + 330);
  drawHeroChoice(ctx, menu, save, p);
  drawProfileSuperMee(ctx, menu, save, p);
}

// Play as a girl or a boy: two buttons under the picture.
function drawHeroChoice(ctx, menu, save, p) {
  const y = p.y + 362;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PINK;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText('Play as:', p.x + 64, y + 16);
  [['girl', '👧 Girl'], ['boy', '👦 Boy']].forEach(([id, label], i) => {
    const bx = p.x + 104 + i * 96;
    const on = (save.hero || 'girl') === id;
    ctx.fillStyle = on ? '#ff6fa8' : '#ffe3ef';
    roundRect(ctx, bx, y, 88, 32, 16);
    ctx.fill();
    ctx.fillStyle = on ? '#ffffff' : PINK;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText(label, bx + 44, y + 17);
    menu.hitAreas.push({
      x: bx, y, w: 88, h: 32,
      action: () => {
        if (on) return null;
        save.hero = id;
        setHero(id);
        writeSave(save);
        flash(menu, id === 'boy' ? 'Mee is a boy now!' : 'Mee is a girl now!', 'buy');
        return null;
      },
    });
  });
  ctx.textAlign = 'left';
}

const PROFILE_BADGES = {
  hearts: ['❤️', 'Hearts'], coins: ['💰', 'x2 Coins'], freeze: ['❄️', 'Freeze'], outfits: ['👗', 'Outfits'],
  house: ['🏠', 'House'], magic: ['🫧', 'Magic'], infcoins: ['🪙', 'All Coins'], shield: ['🛡️', 'Shield'], treats: ['🍩', 'Treats'],
  lands: ['🗺️', 'Lands'], speed: ['⚡', 'Speed'], megaspray: ['💦', 'Mega'], magnet: ['🧲', 'Magnet'], radar: ['📡', 'Radar'], monradar: ['👾', 'Monsters'],
};

// The Super Mee part of the profile: a badge and every plan you own.
function drawProfileSuperMee(ctx, menu, save, p) {
  const owned = PLANS.filter((plan) => save.plans[plan.id]);
  const y = p.y + 448;
  const x = p.x + 40;
  const w = p.w - 80;
  ctx.fillStyle = owned.length ? '#fff4d6' : '#ffe3ef';
  roundRect(ctx, x, y - 34, w, 68, 18);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (!owned.length) {
    ctx.fillStyle = PINK;
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillText('✨ Super Mee: no plans yet. Click here to see them!', x + 20, y);
    menu.hitAreas.push({ x, y: y - 34, w, h: 68, action: () => { openPanel(menu, 'plans', save); return null; } });
    return;
  }
  const t = performance.now() / 1000;
  ctx.fillStyle = `hsl(${(t * 60) % 360}, 75%, 45%)`;
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText(owned.length === PLANS.length ? '🌟 Super Mee (all plans!)' : '✨ Super Mee', x + 20, y);
  const startX = x + 300;
  ctx.textAlign = 'center';
  if (owned.length > 9) {
    // lots of plans: two rows of badges, no names
    const perRow = Math.ceil(owned.length / 2);
    const g = (x + w - 10 - startX) / perRow;
    ctx.font = '22px sans-serif';
    owned.forEach((plan, i) => {
      const [emoji] = PROFILE_BADGES[plan.id] || ['⭐'];
      ctx.fillText(emoji, startX + (i % perRow) * g + g / 2, y - 14 + Math.floor(i / perRow) * 28);
    });
    ctx.textAlign = 'left';
    menu.hitAreas.push({ x, y: y - 34, w, h: 68, action: () => { openPanel(menu, 'plans', save); return null; } });
    return;
  }
  const gap = Math.min(60, (x + w - 10 - startX) / owned.length);
  owned.forEach((plan, i) => {
    const cx = startX + i * gap + gap / 2;
    const [emoji, short] = PROFILE_BADGES[plan.id] || ['⭐', plan.name];
    ctx.font = '26px sans-serif';
    ctx.fillText(emoji, cx, y - 8);
    const trial = save.plans[plan.id] !== true;
    ctx.fillStyle = trial ? '#3a9a5b' : PINK;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(trial ? `${save.plans[plan.id]} left` : short, cx, y + 20);
  });
  ctx.textAlign = 'left';
  menu.hitAreas.push({ x, y: y - 34, w, h: 68, action: () => { openPanel(menu, 'plans', save); return null; } });
}

function drawCards(ctx, menu, save, panel, cards, drawCard, top = null) {
  // More than 8 cards: make them narrower so they still fit in two rows.
  // More than 12: three smaller rows of 7.
  const many = cards.length > 12;
  const columns = many ? 7 : cards.length > 8 ? 6 : Math.min(4, cards.length);
  const cardW = many ? 94 : columns === 6 ? 112 : 150;
  const cardH = many ? 128 : 170;
  const gap = many ? 8 : columns === 6 ? 10 : 18;
  menu.columns = columns;
  const startX = W / 2 - (cardW * columns + gap * (columns - 1)) / 2;
  cards.forEach((card, i) => {
    const x = startX + (i % columns) * (cardW + gap);
    const y = panel.y + (top ?? (many ? 66 : 80)) + Math.floor(i / columns) * (cardH + gap);
    const picked = i === menu.card;
    ctx.fillStyle = picked ? '#ffe3ef' : '#ffffff';
    ctx.strokeStyle = picked ? '#ff6fa8' : '#f0c9da';
    ctx.lineWidth = picked ? 4 : 2;
    roundRect(ctx, x, y, cardW, cardH, 16);
    ctx.fill();
    ctx.stroke();
    drawCard(card, x, y, cardW, cardH);
    menu.hitAreas.push({
      x, y, w: cardW, h: cardH,
      action: () => { menu.card = i; card.action(); return null; },
    });
  });
}

function drawOutfitPreview(ctx, outfitId, cx, bottom, size, greyed) {
  if (!spritesReady()) return;
  ctx.save();
  if (greyed) ctx.globalAlpha = 0.45;
  drawSprite(ctx, meeSheetFor(outfitId), 'idle_down', 0, cx, bottom, size);
  ctx.restore();
}

function drawWardrobe(ctx, menu, save) {
  const panel = drawPanel(ctx, menu, 'Wardrobe');
  drawCards(ctx, menu, save, panel, panelCards(menu, save), (card, x, y, w, h) => {
    const owned = save.outfits.includes(card.outfit.id);
    const small = h < 150;
    drawOutfitPreview(ctx, card.outfit.id, x + w / 2, y + (small ? 86 : 120), small ? 86 : 120, !owned);
    ctx.fillStyle = PINK;
    ctx.textAlign = 'center';
    ctx.font = `bold ${small ? 11 : w < 150 ? 13 : 14}px "Trebuchet MS", sans-serif`;
    ctx.fillText(outfitName(card.outfit), x + w / 2, y + h - (small ? 26 : 34));
    ctx.font = '13px "Trebuchet MS", sans-serif';
    if (small) ctx.font = '11px "Trebuchet MS", sans-serif';
    const locked = card.outfit.special ? '∞ Super Mee' : '🔒 In the shop';
    const status = save.wearing === card.outfit.id ? '✓ Wearing' : owned ? (small ? 'Wear it' : 'Click to wear') : locked;
    ctx.fillText(status, x + w / 2, y + h - (small ? 10 : 14));
    ctx.textAlign = 'left';
  });
}

function drawShop(ctx, menu, save) {
  const panel = drawPanel(ctx, menu, 'Shop');
  // coins in the corner of the panel
  drawIconOrEmoji(ctx, 'coin', panel.x + 40, panel.y + 40, 34);
  ctx.fillStyle = PINK;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'middle';
  fillCoins(ctx, save, panel.x + 62, panel.y + 41);

  // two tabs: things (hearts, rides, toy weapons) and outfits
  const tab = menu.shopTab || 'stuff';
  [['stuff', '🛹 Hearts, rides & toys'], ['outfits', '👗 Outfits']].forEach(([id, name], i) => {
    const tw = 200;
    const tx = W / 2 - tw - 5 + i * (tw + 10);
    const ty = panel.y + 60;
    const on = id === tab;
    ctx.fillStyle = on ? '#ff6fa8' : '#ffe3ef';
    roundRect(ctx, tx, ty, tw, 28, 14);
    ctx.fill();
    ctx.fillStyle = on ? '#ffffff' : PINK;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, tx + tw / 2, ty + 15);
    ctx.textAlign = 'left';
    menu.hitAreas.push({ x: tx, y: ty, w: tw, h: 28, action: () => { switchShopTab(menu, id); return null; } });
  });

  drawCards(ctx, menu, save, panel, panelCards(menu, save), (card, x, y, w, h) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = PINK;
    if (card.ride) {
      const r = card.ride;
      drawRidePreview(ctx, r.id, x + w / 2, y + 70, Math.min(w, 120) * 0.7, menu.time || 0);
      ctx.fillStyle = PINK;
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.fillText(r.name, x + w / 2, y + h - 52);
      ctx.font = '11px "Trebuchet MS", sans-serif';
      ctx.fillText(r.about, x + w / 2, y + h - 34);
      if (save.rides.includes(r.id)) {
        ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
        ctx.fillStyle = save.riding === r.id ? '#3a9a5b' : PINK;
        ctx.fillText(save.riding === r.id ? '✓ Riding!' : 'Click to ride', x + w / 2, y + h - 14);
        ctx.textAlign = 'left';
        return;
      }
    } else if (card.weapon) {
      const wp = card.weapon;
      drawWeapon(ctx, wp.id, x + w / 2, y + 58, Math.min(w, 120) * 0.85, Math.sin((menu.time || 0) * 2) * 0.15);
      ctx.fillStyle = PINK;
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.fillText(wp.name, x + w / 2, y + h - 52);
      ctx.font = '11px "Trebuchet MS", sans-serif';
      ctx.fillText(wp.about, x + w / 2, y + h - 34);
      if (save.weapons.includes(wp.id)) {
        ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
        ctx.fillStyle = save.weapon === wp.id ? '#3a9a5b' : PINK;
        ctx.fillText(save.weapon === wp.id ? '✓ Carrying' : 'Click to carry', x + w / 2, y + h - 14);
        ctx.textAlign = 'left';
        return;
      }
    } else if (card.heart) {
      drawIconOrEmoji(ctx, 'heart_plus', x + w / 2, y + 66, 90);
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.fillText('Extra heart', x + w / 2, y + h - 34);
    } else {
      const owned = save.outfits.includes(card.outfit.id);
      drawOutfitPreview(ctx, card.outfit.id, x + w / 2, y + 120, 120, false);
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.fillStyle = PINK;
      ctx.fillText(outfitName(card.outfit), x + w / 2, y + h - 34);
      if (owned) {
        ctx.font = '13px "Trebuchet MS", sans-serif';
        ctx.fillText('✓ You have it', x + w / 2, y + h - 14);
        ctx.textAlign = 'left';
        return;
      }
    }
    const price = card.price;
    ctx.font = '13px "Trebuchet MS", sans-serif';
    if (price === null) {
      ctx.fillText('Max hearts!', x + w / 2, y + h - 14);
    } else {
      ctx.fillStyle = save.coins >= price ? PINK : '#b9a9b2';
      ctx.fillText(`${price} coins`, x + w / 2 + 8, y + h - 14);
      drawIconOrEmoji(ctx, 'coin', x + w / 2 - 34, y + h - 14, 20);
    }
    ctx.textAlign = 'left';
  }, 100);
}

function switchShopTab(menu, id) {
  if ((menu.shopTab || 'stuff') === id) return;
  menu.shopTab = id;
  menu.card = 0;
  sfx('tick');
}

function drawSettings(ctx, menu, save) {
  const panel = drawPanel(ctx, menu, 'Settings');
  drawCards(ctx, menu, save, panel, panelCards(menu, save), (card, x, y, w, h) => {
    const on = save[card.setting];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = on ? 1 : 0.4;
    ctx.font = '56px sans-serif';
    ctx.fillText(card.setting === 'sound' ? (on ? '🔊' : '🔇') : '🎵', x + w / 2, y + 62);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PINK;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText(card.label, x + w / 2, y + h - 52);
    // a little on/off switch
    const sx = x + w / 2 - 28;
    const sy = y + h - 34;
    ctx.fillStyle = on ? '#ff6fa8' : '#d9c7d0';
    ctx.beginPath();
    ctx.roundRect(sx, sy, 56, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(on ? sx + 44 : sx + 12, sy + 12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = PINK;
  ctx.textAlign = 'center';
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillText(forTouch('Arrows move  ·  💦 sprays water  ·  II pauses', 'Keys: arrows move  ·  Space sprays water  ·  Esc or P pauses'), W / 2, panel.y + 320);
  ctx.textAlign = 'left';
}

// Super Mee Plans: bought with game coins.
function drawPlans(ctx, menu, save) {
  const panel = drawPanel(ctx, menu, 'Super Mee Plans');
  drawInfinity(ctx, panel.x + 60, panel.y + 40, 70);
  drawIconOrEmoji(ctx, 'coin', panel.x + panel.w - 150, panel.y + 40, 34);
  ctx.fillStyle = PINK;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'middle';
  fillCoins(ctx, save, panel.x + panel.w - 128, panel.y + 41);

  // two rows of cards
  const cards = panelCards(menu, save);
  const columns = PLANS.length > 8 ? 5 : 4;
  const gap = columns > 4 ? 8 : 10;
  const cardW = columns > 4 ? 136 : 168;
  const cardH = 150;
  const startX = W / 2 - (cardW * columns + gap * (columns - 1)) / 2;
  menu.columns = columns;
  cards.forEach((card, i) => {
    const { plan } = card;
    const x = startX + (i % columns) * (cardW + gap);
    const y = panel.y + 72 + Math.floor(i / columns) * (cardH + 10);
    const picked = i === menu.card;
    ctx.fillStyle = picked ? '#ffe3ef' : '#ffffff';
    ctx.strokeStyle = picked ? '#ff6fa8' : '#f0c9da';
    ctx.lineWidth = picked ? 4 : 2;
    roundRect(ctx, x, y, cardW, cardH, 16);
    ctx.fill();
    ctx.stroke();
    menu.hitAreas.push({ x, y, w: cardW, h: cardH, action: () => { menu.card = i; card.action(); return null; } });

    // picture
    const cx = x + cardW / 2;
    ctx.textBaseline = 'middle';
    if (plan.id === 'outfits') {
      drawOutfitPreview(ctx, 'rainbow', cx - 24, y + 66, 58, false);
      drawOutfitPreview(ctx, 'gold', cx, y + 66, 58, false);
      drawOutfitPreview(ctx, 'snow', cx + 24, y + 66, 58, false);
    } else if (plan.id === 'house') {
      drawHouseIcon(ctx, cx, y + 38, 64);
    } else if (plan.id === 'shield') {
      drawShield(ctx, cx, y + 44, 50, { time: 1, kind: 'glitter' }, menu.time);
      ctx.font = '30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛡️', cx, y + 38);
    } else if (plan.emojis) {
      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      const n = plan.emojis.length;
      plan.emojis.forEach((em, k) => ctx.fillText(em, cx + (k - (n - 1) / 2) * 32, y + 38));
    } else if (plan.id === 'treats') {
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🍩', cx - 30, y + 36);
      ctx.fillText('🧋', cx, y + 36);
      ctx.fillText('🦄', cx + 30, y + 36);
    } else if (plan.id === 'magic') {
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🫧', cx - 30, y + 36);
      ctx.fillText('🎨', cx, y + 36);
      ctx.fillText('✨', cx + 30, y + 36);
    } else {
      drawIconOrEmoji(ctx, plan.icon, cx - 12, y + 38, 48);
      ctx.fillStyle = PINK;
      ctx.font = `bold ${{ hearts: 38, freeze: 30, infcoins: 38 }[plan.id] || 24}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'left';
      const mark = { hearts: '∞', coins: '×2', freeze: '❄', infcoins: '∞' }[plan.id];
      ctx.fillText(mark, cx + 16, y + (plan.id === 'hearts' || plan.id === 'infcoins' ? 36 : 39));
    }

    // name and what it does
    ctx.textAlign = 'center';
    ctx.fillStyle = PINK;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText(plan.name, cx, y + 78);
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillText(plan.about[0], cx, y + 95);
    ctx.fillText(plan.about[1], cx, y + 109);

    // price, or what is left of the plan
    if (save.plans[plan.id] === true) {
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#2e9e5b';
      ctx.fillText('✓ You have it', cx, y + 132);
    } else {
      const left = typeof save.plans[plan.id] === 'number' && save.plans[plan.id] > 0 ? save.plans[plan.id] : 0;
      if (left) {
        // levels left, in the top corner of the card
        ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
        ctx.fillStyle = '#2e9e5b';
        ctx.textAlign = 'right';
        ctx.fillText(`${left} left`, x + cardW - 10, y + 14);
        ctx.textAlign = 'center';
      }
      const price = planPrice(plan, save);
      ctx.fillStyle = save.coins >= price ? '#ff6fa8' : '#d9c7d0';
      roundRect(ctx, cx - 60, y + 120, 120, 24, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.fillText(`Buy: ${price}`, cx + 9, y + 133);
      drawIconOrEmoji(ctx, 'coin', cx - 42, y + 132, 16);
    }
    ctx.textAlign = 'left';
  });

  const by = panel.y + 396; // the row with the More buttons

  // more plans on the next page
  const pages = Math.ceil(PLANS.length / PLANS_PER_PAGE);
  if (pages > 1) {
    [[-1, '◀ More', W / 2 - 200], [1, 'More ▶', W / 2 + 200]].forEach(([d, label, ax]) => {
      ctx.fillStyle = '#ffd3e6';
      roundRect(ctx, ax - 50, by + 2, 100, 30, 15);
      ctx.fill();
      ctx.fillStyle = PINK;
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, ax, by + 18);
      ctx.textAlign = 'left';
      menu.hitAreas.push({ x: ax - 50, y: by + 2, w: 100, h: 30, action: () => {
        menu.planPage = ((menu.planPage || 0) + d + pages) % pages;
        menu.card = 0;
        sfx('tick');
        return null;
      } });
    });
    ctx.fillStyle = '#9b7aa8';
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Page ${(menu.planPage || 0) + 1} of ${pages}`, W / 2, by + 48);
    ctx.textAlign = 'left';
  }
}

// ---------- Magic Lands: pick the land every level is in ----------

const LAND_CHOICES = [
  { ...WORLDS[0], id: 'normal', name: 'Normal Lands', emoji: '🗺️', about: 'Changes every 25 levels' },
  ...SUPER_LANDS.map((l) => ({ ...l, about: '✨ Super Mee' })),
];

function drawLands(ctx, menu, save) {
  const panel = drawPanel(ctx, menu, 'Magic Lands');
  ctx.fillStyle = PINK;
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(save.plans.lands ? 'Pick a land, and every level is in it!' : 'Get Magic Lands in Super Mee to unlock these lands.', W / 2, panel.y + 62);
  const cards = panelCards(menu, save);
  const columns = 3;
  const cardW = 214;
  const cardH = 160;
  const gap = 12;
  const startX = W / 2 - (cardW * columns + gap * (columns - 1)) / 2;
  menu.columns = columns;
  const current = save.plans.lands ? save.land || 'normal' : 'normal';
  cards.forEach((card, i) => {
    const { land } = card;
    const x = startX + (i % columns) * (cardW + gap);
    const y = panel.y + 84 + Math.floor(i / columns) * (cardH + 12);
    const on = current === land.id;
    const locked = land.id !== 'normal' && !save.plans.lands;
    ctx.fillStyle = on ? '#e6f7ec' : i === menu.card ? '#ffe3ef' : '#ffffff';
    ctx.strokeStyle = on ? '#2e9e5b' : i === menu.card ? '#ff6fa8' : '#f0c9da';
    ctx.lineWidth = on || i === menu.card ? 3 : 2;
    roundRect(ctx, x, y, cardW, cardH, 14);
    ctx.fill();
    ctx.stroke();
    // a little bit of maze in the land's colours
    const mx = x + 14;
    const my = y + 12;
    ctx.save();
    roundRect(ctx, mx, my, cardW - 28, 92, 10);
    ctx.clip();
    ctx.fillStyle = land.background;
    ctx.fillRect(mx, my, cardW - 28, 92);
    drawMaze(ctx, LAND_PREVIEW_MAZE, -mx + 4, -my + 2, 22, land, menu.time);
    ctx.restore();
    if (locked) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      roundRect(ctx, mx, my, cardW - 28, 92, 10);
      ctx.fill();
      ctx.font = '30px sans-serif';
      ctx.fillText('🔒', x + cardW / 2, my + 46);
    }
    ctx.fillStyle = PINK;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText(`${land.emoji} ${land.name}`, x + cardW / 2, y + 122);
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = on ? '#2e9e5b' : '#9b7aa8';
    ctx.fillText(on ? '✓ Playing here' : land.about, x + cardW / 2, y + 143);
    menu.hitAreas.push({ x, y, w: cardW, h: cardH, action: () => { menu.card = i; card.action(); return null; } });
  });
  ctx.textAlign = 'left';
}

// A tiny maze for the land pictures: 1 = wall.
const LAND_PREVIEW_MAZE = (() => {
  const rows = ['111111111', '100010001', '101010101', '101000101', '111111111'];
  return { width: 9, height: 5, tiles: rows.map((r) => [...r].map(Number)) };
})();

// An infinity sign with a pink-to-purple rainbow (drawn with code).
function drawInfinity(ctx, cx, cy, size) {
  const a = size * 0.36; // half the width of the sign
  const gradient = ctx.createLinearGradient(cx - a, cy, cx + a, cy);
  gradient.addColorStop(0, '#ff6fa8');
  gradient.addColorStop(0.5, '#ffb347');
  gradient.addColorStop(1, '#9b6bff');
  const path = () => {
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      // a "lemniscate": the curve shaped like a sideways 8
      const t = (i / 64) * Math.PI * 2;
      const d = 1 + Math.sin(t) ** 2;
      ctx.lineTo(cx + (a * Math.cos(t)) / d, cy + (a * Math.sin(t) * Math.cos(t)) / d);
    }
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  path();
  ctx.strokeStyle = '#7a2b55';
  ctx.lineWidth = size * 0.17;
  ctx.stroke();
  path();
  ctx.strokeStyle = gradient;
  ctx.lineWidth = size * 0.11;
  ctx.stroke();
  // a little sparkle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - a * 0.62, cy - size * 0.1, size * 0.03, 0, Math.PI * 2);
  ctx.fill();
}

// A pink gear for the settings button (drawn with code).
function drawGear(ctx, cx, cy, size) {
  const r = size * 0.32;
  ctx.fillStyle = '#ff7eb3';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const radius = i % 2 === 0 ? r : r * 0.78;
    const a1 = (i * Math.PI) / 8 - Math.PI / 16;
    const a2 = a1 + Math.PI / 8;
    ctx.lineTo(cx + Math.cos(a1) * radius, cy + Math.sin(a1) * radius);
    ctx.lineTo(cx + Math.cos(a2) * radius, cy + Math.sin(a2) * radius);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a2b55';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// ---------- helpers ----------

const EMOJI = { palette: '🎨', cat: '🐱', shirt: '👗', bag: '🛍️', heart: '❤️', heart_plus: '💖', coin: '🪙', star: '⭐', water: '💧' };

function drawIconOrEmoji(ctx, name, cx, cy, size) {
  if (name === 'gear') return drawGear(ctx, cx, cy, size);
  if (name === 'infinity') return drawInfinity(ctx, cx, cy, size);
  if (name === 'house') return drawHouseIcon(ctx, cx, cy, size);
  if (drawIcon(ctx, name, cx, cy, size)) return;
  ctx.font = `${Math.round(size * 0.6)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI[name] || '?', cx, cy);
  ctx.textAlign = 'left';
}

function drawStarShape(ctx, cx, cy, r, color) {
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

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export { outfitById };
