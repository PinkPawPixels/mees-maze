// Starts the game and runs the game loop: about 60 times a second we
// update everything a tiny bit, then draw it.

import { wasPressed, anyKeyPressed, endFrame, trackMouse, takeClicks, takeWheel } from './input.js';
import { updateTouch, forTouch } from './touch.js';
import { sfx, playMusic, setSoundOn, setMusicOn } from './audio.js';
import { makeRandom } from './random.js';
import { createMaze } from './game/maze.js';
import { getLevelSettings, LAST_LEVEL } from './game/levels.js';
import {
  createMee, updateMee, meePosition, meeTile, hurtMee, startHappyJumps, jumpsDone, WATER_PER_SPRAY,
  JUMP_TIME, HAPPY_JUMPS,
} from './game/mee.js';
import { createSpray, updateSprays, openWall, SPRAY_KINDS, SPRAY_NAMES, SPRAY_ICONS } from './game/water.js';
import { createCats, updateCats, countRescued, updateFollowers, recordTrail } from './game/cat.js';
import { rideById, rideLift } from './art/rides.js';
import { weaponById, swingTiles, drawSwing, SWING_TIME } from './art/weapons.js';

// Where the end of Mee's hose is when she sprays, in tiles from her middle.
// (Measured from her spray pictures: they are 1.6 tiles tall.)
const NOZZLE = {
  down: [-0.21, 0.32],
  up: [0.22, -0.51],
  right: [0.46, -0.04],
  left: [-0.46, -0.04],
};
import { createMonsters, updateMonsters, monsterPosition, monsterTile, sprayMonster, bumpMonster, isHarmless } from './game/monster.js';
import { updateFireballs, fireballTile } from './game/fireball.js';
import { scoreLevel } from './game/score.js';
import { worldFor, landById } from './game/worlds.js';
import { drawShield, drawMaze, drawSpray, drawHud, drawHint, drawSummary, drawBanner, drawChest } from './art/draw.js';
import {
  drawMeeCharacter, drawMonsterCharacter, drawCatCharacter, drawPetCat, drawDoorCharacter, drawFireballCharacter,
} from './art/characters.js';
import { loadSprites, spritesReady, spriteProblem, drawSprite } from './art/sprites.js';
import { setLook, setCustomOutfits } from './art/outfits.js';
import { loadSave, writeSave, recordLevel, highestUnlocked } from './save.js';
import { createMenu, updateMenu, drawMenu, scrollToSelected, checkDailyGift } from './screens/menus.js';
import { drawTitle } from './screens/title.js';
import { createPause, updatePause, drawPause } from './screens/pause.js';

const SHIELD_TIME = 1.5; // seconds the spray shield lasts after each spray
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// Shown in the corner of the game, so we can tell which version is running.
const GAME_VERSION = 'v12.3';

const TILE = 40; // size of one maze square in pixels
const HUD_HEIGHT = 64; // the top bar
const HINT_TIME = 2; // seconds a hint stays on screen
const TOUCH_DISTANCE = 0.6; // how close (in tiles) a monster or fireball must be to hit Mee

const save = loadSave();      // the player's progress, coins and outfits
const menu = createMenu(save);
window.save = save; // handy for peeking in the browser console
const pause = createPause();
setSoundOn(save.sound);
setMusicOn(save.music);

const game = {
  mode: 'title',     // 'title', 'menu' (main screen) or 'level' (playing a maze)
  paused: false,
  level: 1,
  maze: null,
  mee: null,
  settings: null,
  cats: [],
  monsters: [],
  fireballs: [],
  sprays: [],
  random: Math.random, // replaced with a seeded one for each level
  time: 0,           // total time, used for animations
  levelTime: 0,      // the level timer
  state: 'playing',  // 'playing', 'celebrating', 'levelDone' or 'lost'
  stateTime: 0,
  hint: null,        // { text, time } short message at the bottom
  summary: null,     // results shown when a level is finished
  atDoorBefore: false, // was Mee standing at the door last frame?
};
window.game = game; // handy for peeking at the game in the browser console

function startLevel(level) {
  const settings = getLevelSettings(level);
  game.mode = 'level';
  game.level = level;
  game.settings = settings;
  game.maze = createMaze(settings);
  game.mee = createMee(game.maze.start, save.hearts, save.wearing);
  // a ride from the shop: faster, and the jet pack flies over monsters
  const ride = save.rides.includes(save.riding) ? rideById(save.riding) : null;
  game.mee.ride = ride ? ride.id : null;
  game.mee.holding = save.holding || null; // a toy from Mee's House
  // a toy weapon from the shop: press X to swing it
  game.weapon = save.weapons.includes(save.weapon) ? weaponById(save.weapon) : null;
  if (game.weapon && !game.mee.holding) game.mee.holding = game.weapon.id;
  game.swing = null;
  if (ride) game.mee.speed *= ride.speed;
  // more Super Mee superpowers
  if (save.plans.speed) game.mee.speed *= 1.35;        // Super Speed
  game.sprayRange = save.plans.megaspray ? 6 : 3;      // Mega Spray
  game.catReach = save.plans.magnet ? 2 : 0;           // Cat Magnet
  game.radar = !!save.plans.radar;                     // Cat Radar
  game.monsterRadar = !!save.plans.monradar;           // Monster Radar
  game.cats = createCats(game.maze.catSpots, makeRandom(settings.seed + 1));
  game.random = makeRandom(settings.seed + 2);
  game.monsters = createMonsters(game.maze, settings, game.random);
  game.fireballs = [];
  game.sprays = [];
  game.levelTime = 0;
  game.state = 'playing';
  game.stateTime = 0;
  game.summary = null;
  game.atDoorBefore = false;
  game.paused = false;
  game.hits = 0; // times Mee got hurt (each one costs a star)
  game.infiniteHearts = save.plans.hearts > 0; // Super Mee plan
  game.settings.freeze = save.plans.freeze > 0;  // Super Mee Freeze Spray
  game.jumpsHeard = 0;
  game.wasScratching = false;
  game.world = worldFor(level);
  // Magic Lands: every level can look like a land Mee picked
  const land = save.plans.lands ? landById(save.land) : null;
  if (land) game.world = { ...land, from: 0, to: 0 };
  game.chests = game.maze.secrets.map(({ chest }) => ({ x: chest.x, y: chest.y, opened: false, openTime: 0 }));
  game.treasure = 0;       // coins found in treasure chests this level
  game.trail = [];         // where Mee has walked (rescued cats follow it)
  game.secretHinted = false;
  game.shield = null;
  game.sprayed = new Set(); // monsters sprayed at least once (all of them = a Freeze Star)
  game.foreverShield = !!save.plans.shield; // Super Mee Forever Shield
  game.magic = !!save.plans.magic; // Super Mee Magic Spray
  if (!game.magic) save.spray = 'water';
  const welcome = level === game.world.from ? `Welcome to ${game.world.name}! ` : '';
  if (game.magic && !save.magicHintSeen) {
    save.magicHintSeen = true;
    showHint(`Magic Spray! ${forTouch('Tap 🎨', 'Press C')} to change your spray. Spray a wall to open it!`);
  } else if (game.weapon && !save.weaponHintSeen) {
    save.weaponHintSeen = true;
    showHint(`${forTouch('Tap ⚔️', 'Press X')} to swing your ${game.weapon.name}! Bonked monsters get dizzy.`);
  } else {
    showHint(`${welcome}Rescue ${game.cats.length} cats, then find the door!`);
  }
}

function showHint(text) {
  game.hint = { text, time: 0 };
}

function allCatsRescued() {
  return countRescued(game.cats) === game.cats.length;
}

function backToMenu() {
  game.mode = 'menu';
  game.paused = false;
  menu.screen = 'map';
  menu.selected = Math.min(highestUnlocked(save), Math.max(1, game.level + (game.state === 'levelDone' ? 1 : 0)));
  scrollToSelected(menu);
  takeClicks();
  takeWheel();
}

function pauseGame() {
  if (game.mode !== 'level' || game.state !== 'playing' || game.paused) return;
  game.paused = true;
  pause.picked = 0;
  sfx('pause');
}

// When you switch to another window, the game pauses itself.
window.addEventListener('blur', pauseGame);
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); }); // phones

function update(dt) {
  if (game.mode === 'title') {
    game.time += dt;
    if (anyKeyPressed() || takeClicks().length) {
      game.mode = 'menu';
      sfx('start');
      checkDailyGift(menu, save);
    }
    return;
  }
  if (game.mode === 'menu') {
    playMusic('menu');
    const level = updateMenu(menu, save, dt);
    if (level) {
      sfx('start');
      startLevel(level);
    }
    return;
  }
  if (game.paused) {
    const choice = updatePause(pause, save);
    if (choice === 'resume') {
      game.paused = false;
      sfx('pause');
    } else if (choice === 'restart') {
      sfx('start');
      startLevel(game.level);
    } else if (choice === 'sound') {
      save.sound = !save.sound;
      setSoundOn(save.sound);
      writeSave(save);
      sfx('pop');
    } else if (choice === 'music') {
      save.music = !save.music;
      setMusicOn(save.music);
      writeSave(save);
      sfx('pop');
    } else if (choice === 'menu') {
      backToMenu();
    }
    return;
  }
  takeClicks(); // clicks do nothing while playing
  takeWheel();
  if (game.state === 'playing' && (wasPressed('Escape') || wasPressed('p') || wasPressed('P'))) {
    pauseGame();
    return;
  }
  if (wasPressed('Escape') && game.state !== 'celebrating') {
    backToMenu();
    return;
  }
  playMusic(game.state === 'playing' ? 'level' : null);
  game.time += dt;
  game.stateTime += dt;
  if (game.hint) {
    game.hint.time += dt;
    if (game.hint.time > HINT_TIME) game.hint = null;
  }
  const { mee, maze } = game;

  if (game.state === 'playing') {
    game.levelTime += dt;
    // Mee doesn't scratch her head at a dead end with a cat or the door in it.
    // (Nor next to a secret wall, or where a treasure chest is waiting.)
    const special = (x, y) =>
      (x === maze.door.x && y === maze.door.y) || game.cats.some((c) => !c.rescued && c.x === x && c.y === y)
      || maze.secretNear(x, y) || game.chests.some((c) => !c.opened && c.x === x && c.y === y);
    updateMee(mee, maze, dt, special);
    recordTrail(game.trail, meePosition(mee));
    updateFollowers(game.cats, game.trail, dt);

    // Treasure chests in secret rooms.
    const here = meeTile(mee);
    for (const chest of game.chests) {
      if (chest.opened) chest.openTime += dt;
      if (!chest.opened && chest.x === here.x && chest.y === here.y) {
        chest.opened = true;
        const coins = 20 + game.level * 2;
        game.treasure += coins;
        sfx('treasure');
        showHint(`You found a secret treasure! +${coins} coins`);
      }
    }
    if (!game.secretHinted && maze.secretNear(here.x, here.y) && game.chests.some((c) => !c.opened)) {
      game.secretHinted = true;
      showHint('This wall has a crack... maybe you can walk through it?');
    }
    const scratching = mee.scratchTime > 0;
    if (scratching && !game.wasScratching) sfx('hmm');
    game.wasScratching = scratching;

    // Magic Spray: the tank never runs out, and C changes the spray.
    if (game.magic) {
      mee.water = 1;
      if (wasPressed('c') || wasPressed('C')) {
        save.spray = SPRAY_KINDS[(SPRAY_KINDS.indexOf(save.spray) + 1) % SPRAY_KINDS.length];
        writeSave(save);
        sfx('pop');
        showHint(`${SPRAY_ICONS[save.spray]} ${SPRAY_NAMES[save.spray]} spray!`);
      }
    }

    // X: swing the toy weapon. Monsters it reaches get dizzy.
    if (game.weapon && (wasPressed('x') || wasPressed('X')) && !game.swing) {
      sfx('jump');
      const tiles = swingTiles(game.weapon, meeTile(mee), mee.facing, maze);
      game.swing = { time: 0, tiles, facing: mee.facing };
      for (const m of game.monsters) {
        const mt = monsterTile(m);
        if (tiles.some((t) => t.x === mt.x && t.y === mt.y)) {
          sprayMonster(m, 'bonk');
          sfx('shake');
          if (!game.sprayed.has(m)) game.sprayed.add(m);
        }
      }
    }
    if (game.swing) {
      game.swing.time += dt;
      if (game.swing.time > SWING_TIME) game.swing = null;
    }

    // Space bar: spray water if there is enough in the tank.
    if (wasPressed(' ') && mee.water < WATER_PER_SPRAY) sfx('empty');
    if (wasPressed(' ') && mee.water >= WATER_PER_SPRAY) {
      sfx('spray');
      mee.water -= WATER_PER_SPRAY;
      mee.sprayTime = 0.3;
      // the water goes only where the hose points: the way Mee is facing
      const spray = createSpray(maze, meeTile(mee), mee.facing, game.magic ? save.spray : 'water', game.sprayRange);
      // and it comes out of the end of the hose, not the middle of Mee
      const pos = meePosition(mee);
      const nozzle = NOZZLE[mee.facing];
      const lift = mee.ride ? rideLift(mee.ride, mee.idleTime + mee.walkTime) : 0;
      spray.fromX = pos.x + nozzle[0];
      spray.fromY = pos.y + nozzle[1] - lift;
      game.sprays.push(spray);
      // Spraying also puts a shield around Mee for a moment: it stops fireballs.
      game.shield = { time: game.foreverShield ? Infinity : SHIELD_TIME, kind: spray.kind };
      // Magic Spray: a wall right in front of Mee opens up into a path.
      if (game.magic && spray.length === 0 && openWall(maze, meeTile(mee), mee.facing)) {
        sfx('treasure');
        showHint('Magic! The wall opened up!');
      }
    }
    game.sprays = updateSprays(game.sprays, dt);
    const tile = meeTile(mee);

    // Monsters move and spit; fireballs fly.
    const closeBy = (p) => Math.abs(p.x - tile.x) + Math.abs(p.y - tile.y) <= 9;
    const warningBefore = game.monsters.filter((m) => m.state === 'spit').length;
    const fireballsBefore = game.fireballs.length;
    updateMonsters(game.monsters, {
      maze, meeAt: tile, settings: game.settings, fireballs: game.fireballs, random: game.random, dt,
    });
    const newWarning = game.monsters.filter((m) => m.state === 'spit').length > warningBefore;
    if (newWarning && game.monsters.some((m) => m.state === 'spit' && closeBy(monsterTile(m)))) sfx('warn');
    if (game.fireballs.slice(fireballsBefore).some((f) => closeBy(fireballTile(f)))) sfx('spit');
    game.fireballs = updateFireballs(game.fireballs, maze, dt);

    // Water: makes monsters shake dry, and puts out fireballs.
    for (const spray of game.sprays) {
      const wetTiles = [{ x: spray.startX, y: spray.startY }, ...spray.tiles];
      const isWet = (t) => wetTiles.some((w) => w.x === t.x && w.y === t.y);
      for (const m of game.monsters) {
        if (!spray.hit.has(m) && isWet(monsterTile(m))) {
          spray.hit.add(m);
          sprayMonster(m, spray.kind);
          if (!game.sprayed.has(m)) {
            game.sprayed.add(m);
            if (game.sprayed.size === game.monsters.length) {
              sfx('star');
              showHint('You froze every monster! Bonus Freeze Star!');
            }
          }
          sfx('splash');
        }
      }
      game.fireballs = game.fireballs.filter((f) => !isWet(fireballTile(f)));
    }

    // Ouch! Fireballs and monster bumps cost a heart.
    const pos = meePosition(mee);
    const near = (p) => Math.abs(p.x - pos.x) + Math.abs(p.y - pos.y) < TOUCH_DISTANCE;
    let hitBy = game.fireballs.find((f) => near(f));
    // Forever Shield: the shield is always on, in the colour of Mee's spray
    if (game.foreverShield && !game.shield) {
      game.shield = { time: Infinity, kind: game.magic ? save.spray : 'water' };
    }
    if (game.shield) {
      game.shield.time -= dt;
      if (game.shield.time <= 0) game.shield = null;
    }
    if (hitBy && game.shield) {
      // the shield pops the fireball: no ouch!
      game.fireballs = game.fireballs.filter((f) => f !== hitBy);
      hitBy = null;
      sfx('splash');
      if (!game.shieldHinted) {
        game.shieldHinted = true;
        showHint('Your spray shield stopped a fireball!');
      }
    }
    let bumped = game.monsters.find((m) => !isHarmless(m) && near(monsterPosition(m)));
    if (hitBy) game.fireballs = game.fireballs.filter((f) => f !== hitBy);
    if (bumped && game.mee.ride === 'jetpack') bumped = null; // flying over them
    if (bumped) bumpMonster(bumped);
    if (bumped && game.foreverShield) {
      // Forever Shield: monsters bounce off too
      sfx('pop');
      bumped = null;
    }
    if ((hitBy || bumped) && hurtMee(mee)) {
      game.hits += 1;
      if (game.infiniteHearts) mee.hearts = mee.maxHearts; // hearts never run out
      if (mee.hearts === 0) {
        sfx('lose');
        game.state = 'lost';
        game.stateTime = 0;
        game.hint = null;
        return;
      }
      sfx('hurt');
      showHint(hitBy ? 'Ouch, a fireball! Spray monsters to slow them down' : 'Ouch! Spray a monster, then you can walk right through it');
    }

    // Rescue cats Mee walks into.
    const rescuedNow = updateCats(game.cats, tile, dt, game.catReach);
    if (rescuedNow > 0) {
      const left = game.cats.length - countRescued(game.cats);
      showHint(left > 0 ? `Cat rescued! ${left} to go` : 'All cats rescued! The door is open!');
      sfx(left > 0 ? 'cat' : 'allCats');
    }

    // At the door: only works once every cat is safe.
    const atDoor = tile.x === maze.door.x && tile.y === maze.door.y;
    if (atDoor && allCatsRescued()) {
      // Made it! The timer stops and Mee does her happy jumps.
      game.state = 'celebrating';
      game.stateTime = 0;
      game.hint = null;
      game.fireballs = [];
      startHappyJumps(mee);
      // On the way to 3 stars? Then Mee does her special dance!
      const result = scoreLevel({
        catsRescued: countRescued(game.cats), time: game.levelTime, parTime: maze.parTime, heartsLost: game.hits,
      });
      mee.dance = result.stars === 3;
      sfx(mee.dance ? 'dance' : 'win');
      if (mee.dance) showHint('3 stars! Mee does a happy dance!');
    } else if (atDoor && !game.atDoorBefore) {
      sfx('locked');
      const left = game.cats.length - countRescued(game.cats);
      showHint(`The door is locked. Rescue ${left} more ${left === 1 ? 'cat' : 'cats'} first!`);
    }
    game.atDoorBefore = atDoor;
  } else if (game.state === 'celebrating') {
    updateMee(mee, maze, dt);
    updateCats(game.cats, { x: -1, y: -1 }, dt);
    updateFollowers(game.cats, game.trail, dt);
    // a boing for each happy jump (after the fanfare)
    const jumps = Math.floor(mee.jumpTime / JUMP_TIME) + 1;
    if (jumps > game.jumpsHeard && jumps <= HAPPY_JUMPS && mee.jumpTime > (mee.dance ? 1.8 : 0.7)) {
      game.jumpsHeard = jumps;
      sfx('jump');
    }
    if (jumpsDone(mee) && game.stateTime > 0) finishLevel();
  } else if (game.state === 'lost') {
    if (game.stateTime > 1 && (wasPressed(' ') || wasPressed('Enter'))) startLevel(game.level);
    if (wasPressed('m') || wasPressed('M')) backToMenu();
  } else if (game.state === 'levelDone') {
    updateCats(game.cats, { x: -1, y: -1 }, dt); // let the last hearts float away
    if (game.stateTime > 1.2 && (wasPressed(' ') || wasPressed('Enter'))) {
      if (game.level < LAST_LEVEL) startLevel(game.level + 1);
      else backToMenu();
    }
    if (wasPressed('m') || wasPressed('M')) backToMenu();
  }
}

function finishLevel() {
  const result = scoreLevel({
    catsRescued: countRescued(game.cats),
    time: game.levelTime,
    parTime: game.maze.parTime,
    heartsLost: game.hits,
  });
  game.summary = {
    level: game.level,
    time: game.levelTime,
    parTime: game.maze.parTime,
    catsRescued: countRescued(game.cats),
    ...result,
  };
  game.summary.coins = recordLevel(save, {
    level: game.level,
    stars: result.stars,
    time: game.levelTime,
    points: result.total,
    catsRescued: countRescued(game.cats),
  });
  // Freeze Star: a bonus star for spraying every monster in the level.
  if (game.monsters.length && game.sprayed.size >= game.monsters.length) {
    save.freezeStars[game.level] = true;
    game.summary.freezeStar = true;
  }
  // The rescued cats move into the cat house.
  for (const cat of game.cats) {
    if (cat.rescued) save.pets[cat.kind] = (save.pets[cat.kind] || 0) + 1;
  }
  // Treasure from secret rooms (not doubled).
  if (game.treasure > 0) {
    save.coins += game.treasure;
    game.summary.treasure = game.treasure;
  }
  // Super Mee Plans: double coins, and count down the levels left.
  if (save.plans.coins > 0) {
    game.summary.bonus = game.summary.coins;
    save.coins += game.summary.bonus;
    game.summary.coins *= 2;
    if (typeof save.plans.coins === 'number') save.plans.coins -= 1; // gift levels count down; bought plans are forever
  }
  for (const id of ['hearts', 'freeze']) {
    if (typeof save.plans[id] === 'number') save.plans[id] = Math.max(0, save.plans[id] - 1);
  }
  writeSave(save);
  game.state = 'levelDone';
  sfx('star');
  game.stateTime = 0;
  game.hint = null;
}

// Works out which part of the maze to show so Mee stays in view.
function camera(pos) {
  const mazeW = game.maze.width * TILE;
  const mazeH = game.maze.height * TILE;
  const follow = (center, mazeSize, screenSize) => {
    if (mazeSize <= screenSize) return -(screenSize - mazeSize) / 2; // small maze: center it
    const wanted = center * TILE + TILE / 2 - screenSize / 2;
    return Math.max(0, Math.min(mazeSize - screenSize, wanted));
  };
  // Leave room at the top for the bar with hearts, cats and timer.
  return {
    x: follow(pos.x, mazeW, canvas.width),
    y: follow(pos.y, mazeH, canvas.height - HUD_HEIGHT) - HUD_HEIGHT,
  };
}

function draw() {
  if (game.mode === 'title') drawTitle(ctx, game.time, save);
  else if (game.mode === 'menu') drawMenu(ctx, menu, save);
  else {
    drawLevel();
    if (game.paused) drawPause(ctx, pause, save);
  }
  drawVersion();
}

function drawVersion() {
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = spritesReady() ? 'rgba(122, 43, 85, 0.6)' : '#c0392b';
  const note = spritesReady() ? GAME_VERSION : `${GAME_VERSION} - pictures did not load (${spriteProblem()})`;
  ctx.fillText(note, canvas.width - 8, canvas.height - 6);
  ctx.textAlign = 'left';
}

// Radars (Super Mee): little arrows at the edge of the screen point to
// things you can't see. Cat Radar: cats not rescued yet (pink).
// Monster Radar: monsters (red), with a tiny picture of the monster.
function drawRadarArrow(ctx, sx, sy, colour, time, drawInside) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  if (sx > 20 && sx < canvas.width - 20 && sy > 70 && sy < canvas.height - 20) return; // on screen
  const a = Math.atan2(sy - cy, sx - cx);
  // where the line to it leaves the screen
  const k = Math.min((canvas.width / 2 - 34) / Math.abs(Math.cos(a) || 1e-6), (canvas.height / 2 - 50) / Math.abs(Math.sin(a) || 1e-6));
  const ax = cx + Math.cos(a) * k;
  const ay = cy + Math.sin(a) * k + 14;
  const bob = Math.sin(time * 5) * 3;
  ctx.save();
  ctx.translate(ax + Math.cos(a) * bob, ay + Math.sin(a) * bob);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawInside();
  ctx.rotate(a);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(18, -8);
  ctx.lineTo(18, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRadars(ctx, cam, time) {
  const toScreen = (x, y) => [x * TILE + TILE / 2 - cam.x, y * TILE + TILE / 2 - cam.y];
  if (game.monsterRadar) {
    for (const m of game.monsters) {
      const p = monsterPosition(m);
      const [sx, sy] = toScreen(p.x, p.y);
      drawRadarArrow(ctx, sx, sy, isHarmless(m) ? '#7fb8e8' : '#ff4d5e', time, () => {
        if (spritesReady()) drawSprite(ctx, `monster_${m.kind}`, 'walk_down', 0, 0, 13, 34);
        else { ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👾', 0, 1); }
      });
    }
  }
  if (game.radar) {
    for (const cat of game.cats) {
      if (cat.rescued) continue;
      const [sx, sy] = toScreen(cat.x, cat.y);
      drawRadarArrow(ctx, sx, sy, '#ff5fa2', time, () => {
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🐱', 0, 1);
      });
    }
  }
}

function drawLevel() {
  const { maze, mee } = game;
  const pos = meePosition(mee);
  const cam = camera(pos);
  const screenX = (tileX) => tileX * TILE + TILE / 2 - cam.x;
  const screenY = (tileY) => tileY * TILE + TILE / 2 - cam.y;

  ctx.fillStyle = game.world.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawMaze(ctx, maze, cam.x, cam.y, TILE, game.world, game.time);
  for (const chest of game.chests) {
    drawChest(ctx, screenX(chest.x), screenY(chest.y), TILE, chest, game.time);
  }
  drawDoorCharacter(ctx, screenX(maze.door.x), screenY(maze.door.y), TILE, game.time, !allCatsRescued());

  // Characters are taller than a tile, so draw them from the top of the
  // screen down: things lower down stand in front.
  const characters = [];
  for (const cat of game.cats) {
    if (!cat.rescued) characters.push({ y: cat.y, draw: () => drawCatCharacter(ctx, screenX(cat.x), screenY(cat.y), TILE, cat, game.time) });
    else characters.push({ y: cat.fy - 0.01, draw: () => drawPetCat(ctx, screenX(cat.fx), screenY(cat.fy), TILE, cat, game.time) });
  }
  for (const m of game.monsters) {
    const p = monsterPosition(m);
    characters.push({ y: p.y, draw: () => drawMonsterCharacter(ctx, screenX(p.x), screenY(p.y), TILE, m, game.time) });
  }
  // Mee blinks for a moment after getting hurt
  const blinkedOut = mee.safeTime > 0 && Math.floor(game.time * 12) % 2 === 0;
  // while swinging, the weapon is drawn by drawSwing instead of in her hand
  const meeShown = game.swing && mee.holding === (game.weapon && game.weapon.id) ? { ...mee, holding: null } : mee;
  if (!blinkedOut) characters.push({ y: pos.y, draw: () => drawMeeCharacter(ctx, screenX(pos.x), screenY(pos.y), TILE, meeShown) });
  characters.sort((a, b) => a.y - b.y);
  for (const c of characters) c.draw();

  for (const spray of game.sprays) drawSpray(ctx, spray, cam.x, cam.y, TILE, game.time);
  if (game.swing) {
    drawSwing(ctx, game.weapon, screenX(pos.x), screenY(pos.y) - TILE * 0.2, TILE, game.swing.facing,
      game.swing.time / SWING_TIME, game.swing.tiles, (t) => ({ x: screenX(t.x), y: screenY(t.y) }));
  }
  if (game.shield && game.state === 'playing') drawShield(ctx, screenX(pos.x), screenY(pos.y), TILE, game.shield, game.time);
  for (const f of game.fireballs) drawFireballCharacter(ctx, screenX(f.x), screenY(f.y), TILE, f, game.time);
  // rescued cats float up in front of everything
  for (const cat of game.cats) if (cat.rescued) drawCatCharacter(ctx, screenX(cat.x), screenY(cat.y), TILE, cat, game.time);

  if ((game.radar || game.monsterRadar) && game.state === 'playing') drawRadars(ctx, cam, game.time);

  drawHud(ctx, {
    level: game.level,
    hearts: mee.hearts,
    maxHearts: mee.maxHearts,
    water: mee.water,
    catsRescued: countRescued(game.cats),
    catsTotal: game.cats.length,
    time: game.levelTime,
    infinite: game.infiniteHearts,
    sprayIcon: game.magic ? SPRAY_ICONS[save.spray] : '💧',
    infiniteWater: game.magic,
  });

  if (game.hint) {
    const fade = Math.min(1, (HINT_TIME - game.hint.time) * 3);
    drawHint(ctx, game.hint.text, fade);
  }

  if (game.state === 'levelDone') drawSummary(ctx, game.summary, game.stateTime);
  if (game.state === 'lost') drawBanner(ctx, 'Oh no, out of hearts!', forTouch('▶ try again  ·  🏠 main screen', 'Space: try again  ·  M: main screen'));
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000); // seconds since last frame
  lastTime = now;
  update(dt);
  updateTouch(game);
  draw();
  endFrame();
  requestAnimationFrame(frame);
}

// For testing in the browser console: run the game forward by dt seconds.
window.startLevel = startLevel;
window.gameStep = (dt) => {
  update(dt);
  draw();
  endFrame();
};

// Load the character pictures first, then show the main screen.
// Add ?level=37 to the address to jump straight into a level (handy for testing).
function askedLevel() {
  const asked = parseInt(new URLSearchParams(location.search).get('level'), 10);
  return asked >= 1 && asked <= LAST_LEVEL ? asked : null;
}

trackMouse(canvas);
loadSprites().then(() => {
  setLook({ hero: save.hero, hair: save.hairStyle, colour: save.hairColour }); // girl or boy, and hair
  setCustomOutfits(save.myOutfits); // the player's own designs
  scrollToSelected(menu);
  const level = askedLevel();
  if (level) startLevel(level);
  requestAnimationFrame(frame);
});
