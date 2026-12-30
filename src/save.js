// Saves the player's progress in the browser (localStorage), so levels,
// points, coins and outfits are still there next time.

const SAVE_KEY = 'mee-save-v1';

export const START_HEARTS = 3;
export const MAX_HEARTS = 6;

function freshSave() {
  return {
    name: 'Player',
    coins: 0,
    totalPoints: 0,
    catsRescued: 0,
    stars: {},              // level number -> best stars (1 to 3)
    bestTimes: {},          // level number -> best time in seconds
    outfits: ['pink'],      // outfits the player owns
    wearing: 'pink',
    hearts: START_HEARTS,   // heart slots (more can be bought in the shop)
    sound: true,            // sound effects on or off
    music: true,            // music on or off
    plans: { hearts: 0, coins: 0, freeze: 0, outfits: false, house: false, magic: false, infcoins: false, shield: false, treats: false, lands: false, speed: false, megaspray: false, magnet: false, radar: false, monradar: false }, // Super Mee Plans (levels left, or owned)
    land: 'normal',         // Magic Lands: which land the levels look like
    spray: 'water',         // which spray Mee uses (Magic Spray plan: bubbles, glitter, paint)
    pets: {},               // cats living in Mee's House: kind -> how many
    decor: [],              // things bought for Mee's House
    freezeStars: {},        // level number -> true: every monster was sprayed (a bonus star)
    decorHue: {},
    decorPos: {},           // where the player moved things in Mee's House (id -> 0..1 across the room)
    myOutfits: [],
    hero: 'girl',   // 'girl' or 'boy' Mee
    hairStyle: null, // null: the usual hairstyle (bunches or spiky)
    hairColour: 'brown',
    weapons: [],    // toy weapons bought in the shop
    weapon: null,   // the one Mee carries (press X to swing)
    holding: null,  // a toy Mee carries (balloon, teddy, wand, flower)
    rides: [],      // rides Mee owns (skates, skateboard, jet pack)
    riding: null,   // the ride Mee is on, or null for walking          // outfits the player designed in the Design Studio
    wallpaper: null,        // wallpaper made in the Design Studio: { color, color2, pattern, sticker }
    myDecor: [],            // furniture the player designed (it goes in Mee's House)           // Super Mee colours for house things (id -> degrees)
    lastGiftDay: null,      // the day the daily gift was last opened, like '2026-12-12'
    giftStreak: 0,          // days in a row the gift was opened
  };
}

export function loadSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    const fresh = freshSave();
    const save = { ...fresh, ...saved };
    save.plans = { ...fresh.plans, ...(saved && saved.plans) };
    // These plans used to last 10 levels. Now they last forever, so plans
    // bought before become forever plans (once).
    if (!save.plansForever) {
      for (const id of ['hearts', 'coins', 'freeze']) if (save.plans[id] > 0) save.plans[id] = true;
      save.plansForever = true;
    }
    return save;
  } catch {
    return freshSave();
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Saving can fail in private browsing. The game still works.
  }
}

// The highest level the player may play: one past the last one finished.
export function highestUnlocked(save) {
  const done = Object.keys(save.stars).map(Number);
  return Math.min(100, (done.length ? Math.max(...done) : 0) + 1);
}

export function levelsDone(save) {
  return Object.keys(save.stars).length;
}

export function totalStars(save) {
  return Object.values(save.stars).reduce((sum, s) => sum + s, 0) + Object.keys(save.freezeStars || {}).length;
}

// Every 10 points earned in a level becomes 1 coin to spend in the shop.
export function coinsFor(points) {
  return Math.floor(points / 10);
}

// Records a finished level. Returns the coins earned.
export function recordLevel(save, { level, stars, time, points, catsRescued }) {
  save.stars[level] = Math.max(save.stars[level] || 0, stars);
  save.bestTimes[level] = Math.min(save.bestTimes[level] ?? Infinity, Math.round(time));
  save.totalPoints += points;
  save.catsRescued += catsRescued;
  const coins = coinsFor(points);
  save.coins += coins;
  writeSave(save);
  return coins;
}
