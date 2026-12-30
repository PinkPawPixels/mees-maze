// Lets the game work with no internet.
// tools/build_site.py fills in the three values below, so this file changes
// whenever any game file changes. That is how a phone notices a new version.
//
// Each version is kept as its own complete copy, so old and new files never
// mix. Opening the game uses the newest complete copy; a game that is already
// open keeps the copy it started with. None of this touches the player's
// progress (that is in localStorage).
const APP = 'mees-maze';
const VERSION = '9a8424e8f8';
const FILES = {
  "app.webmanifest": "77459cb68fb05708b75c5c5930684862581e540dc15f56a34deebdcbb4a9d26d",
  "assets/sprites/cat_ash.png": "855fccaf2ea85968a0dc25ce8437e8c195e0b57dcad9a00086ef0e3e8a87555e",
  "assets/sprites/cat_cocoa.png": "38f769a6f23f268d63fd29dedb4bc37caeddae7476a312ca56e84eac6fc3aff9",
  "assets/sprites/cat_mochi.png": "60d00b559be5f84222df14ea3532a1fd091e169975a90834de0b5873d34227ee",
  "assets/sprites/cat_peach.png": "29c44e1e643e0384c5fffe3e40691e48332e7d856335b6b2db8728150f3aa192",
  "assets/sprites/cat_snow.png": "6308e899e155f39903593ad6b1efbe3bf8f515c865b1abebb77cf8d47b6e137d",
  "assets/sprites/door.png": "b1285ad3b61745a062627b79481aad46382858b6f6058d99fa59003f1c854aaf",
  "assets/sprites/fireball.png": "ad2b50531833d94fec463ede0335096703a92998dbcbb7f25eb809e68f999ae2",
  "assets/sprites/icons.png": "25164dbcd701df55d7ae8a0856bb56c216a466e5f5bdb02f88c2226420af069c",
  "assets/sprites/mee.png": "49148e8def1ba333573c2d4840401b5d8c72641c53c08f14e0492914a9767d90",
  "assets/sprites/mee_boy.png": "39a88da14200ce1bf9776acb8ab37976a95e614eb4efbbfe61f49b59f2adfacf",
  "assets/sprites/mee_boy_bob.png": "09d1fbfbf9cd65557508e573797e8611afc6c8447f42fde91697bc3c849eecdc",
  "assets/sprites/mee_boy_bunches.png": "7329fb42356756cd8362ee93789f7d913ef984a9d9505e40008c6f673bec5f5f",
  "assets/sprites/mee_boy_curly.png": "8a268a3f2b22a0925c5cb8f2cda4315b038b124093f2208b4632a06d291641cb",
  "assets/sprites/mee_boy_long.png": "7eb5d66aa31d84978e2117902d9b24f00e3e7ee2fb733bcdaa25c83b76446d80",
  "assets/sprites/mee_boy_ponytail.png": "865b9e9ebf19cb587408f91f415a9e8bd242c121dd3a7aafad1c160e6159a534",
  "assets/sprites/mee_girl_bob.png": "48626884d12c2f21da92afddf63cdb559b81c21b8cdfe6fc7883488c27b11627",
  "assets/sprites/mee_girl_curly.png": "9fdbcb77c6b99dcdf4de70f62eae11d746292c06abcf54c92397be25dbc6a454",
  "assets/sprites/mee_girl_long.png": "73df1a06a8fa60f8d0ec5d03ec6d968c5195dd6591384aeb771b515a9dc1c285",
  "assets/sprites/mee_girl_ponytail.png": "61f47a9b63d1b4d9162fc65052bc01e2a54b40694cf8f934162b4f307e56eed9",
  "assets/sprites/mee_girl_spiky.png": "627eb6e2ce97ba564baf374462ea913f88e35477f6b8852a905a2232a8a78171",
  "assets/sprites/monster_blorp.png": "934e79f041caa40a0211880b7143a87e1adcafa0f9665156adcc402a2af2b73e",
  "assets/sprites/monster_fuzzbo.png": "dedbb8f210cb50dbc2147245d9f63bed621e8dfb530305ad51df9da18591a830",
  "assets/sprites/monster_grumple.png": "d94df6217d6f7ef2b76ec27243cb9930fe01b1b503fee4285ddcfcbb50035e32",
  "assets/sprites/monster_rumba.png": "0c4c87a4ace1ae48cabf5a7fa2be631211702af820f58f57b7eb1065e88255f8",
  "assets/sprites/monster_snaggle.png": "b4b99043d1fee55f527c91e90e37274dafda97ed0ec0c2974a9d8c20c188935c",
  "assets/sprites/sprites.json": "43a19a026374e89f7596294b1c286d2f3c5c79f19c15412fcac3adfbe5bdaabb",
  "icons/cat-180.png": "0ef93547e9af1bcea1c816ec0500a6f3e1db3f3fdd0717c27ea4544a58e2a793",
  "icons/cat-192.png": "be239fff7fdeeb564fe751d9b873ce75f25914918464215a662610b52ce448cf",
  "icons/cat-32.png": "5a38e8af587c26a105b439e3ba16871b0c5525a18baa53a918edea350b5010a7",
  "icons/cat-512.png": "2f06ace7efb2eaceb33696a149a4ff9f6ab3bde78461aa8f871d03cb492beedd",
  "icons/cat-maskable-192.png": "2ee8e92768c9e8bc6ccdfa43b630607d33a85faca4c4d7091dc9e2e8ec280e69",
  "icons/cat-maskable-512.png": "060fdf320921413433598a551746102c181c9bac85c590c24da57afb19f308c4",
  "index.html": "39f19b7d63629c361446518f4d91104d61b27fb3bed2c2f62f14e3ade94dbd26",
  "offline.css": "a1e898c4f04ca2191682e8a16c2a892d1093b653439a9737311c825fd3b746b3",
  "offline.js": "bc604d391793763101c598f3ff845c7027bd5d6406d072a300d0f33d5f8f5e89",
  "src/art/characters.js": "3e04b405a27a7809470b93d5221861c612ea9f8c053fea762b05ca6c0ba33f0e",
  "src/art/draw.js": "8fdb6f12145f7022de732fb38d5091bc93b4ca34107c73a89a933545871f9df4",
  "src/art/outfits.js": "22433dd41451bbdc38cb6abe306a912a1ea3f9dc2d89890f850e47ba5afa3fe2",
  "src/art/prop-art.js": "8a813241262ec356b5310227a5e0149562f568dba1d92615b7617707dbf4ca1b",
  "src/art/props.js": "80629c9ec9218965ea7092eec2065897b679192557a7af7f08cfc0b192801704",
  "src/art/rides.js": "78f65307ae0c2cc49601f799cee477bd72c9f0a3a4e95567b5dbcbce2cf0afc1",
  "src/art/sprites.js": "4e9015ae0f3ae7a73ff963152a8ceb9482ef669b66cce53b59a3825e42784a6a",
  "src/art/weapons.js": "e588b0dd4844e93b551cd832e66c40039dbef8aaf7408be152aa537f5aac16a1",
  "src/audio.js": "489e066b3010cedd828727eecf30cbd3e2cfca961cfd16c54ca9841ab516f125",
  "src/game/cat.js": "1a7f8c016186bbb5af15f10723c149f4b40090363a55569e0e248fea6b5961bb",
  "src/game/fireball.js": "2e5ba93ccf373064e10580f004b210871aa5c9b62a61f0bea1a5aa68bf780bbf",
  "src/game/levels.js": "e77de7ab0d66f5f6d154f758b34c017cfb21cbeea73ae318d8795ef823a1f0a4",
  "src/game/maze.js": "996fb3b297c52efc7ee3e4c139a076b2cf60f8428b202d9dfd886786c7d47916",
  "src/game/mee.js": "0804499b62829aa26ac63f5647c258c240154dbb24b8939afd74726890923309",
  "src/game/monster.js": "0120b323953a29e91b549add705c5ac190234fe32ae3f294611908d6a7fc59c4",
  "src/game/score.js": "69738616f6f1239899092c856ac52fa96ee9eb8f8603d8b24d1d1a84e547c042",
  "src/game/water.js": "d09a5e9ca9cd3e7d67329ee3276ea25202ff21ffb4b2b46dbb70a2789e161ad6",
  "src/game/worlds.js": "16637f275ced6b611f4c44fcbafc65a4aa9abfdcb053278b46f221d984fb5847",
  "src/input.js": "3bfe7971975725114ef7dcf75b214f515e66e7513bd07bca9393e62e80817198",
  "src/main.js": "0ddb59f74eed8fb76aa5f6a9e5a822282f32431d10e48d7c32c344096e81d950",
  "src/random.js": "89e840cd3a6c3f7c0034261be15634e18eb10aaecd316c72740dfafdb147f37f",
  "src/save.js": "4a61ab4d8d10e96a9d611458039efb516381f3ae3c735352b6051b3d26b8a258",
  "src/screens/cathouse.js": "e751a4964f07ced63dc453b71fa2c7645f63baf602c6de2880d06bb4479d9c1a",
  "src/screens/menus.js": "85c9cee4c88a0c1aa2fa8cf3515e4dccfe0f11d3133c80579897ca1025e0994e",
  "src/screens/pause.js": "4d42039b05420939c1b3b39e423a37edab3aa89a64c88395671f898ef9c124aa",
  "src/screens/studio.js": "6f6db09b40b87607160deddbd35b10b95f0d3407ba76ba04e6fbd8351a4af69c",
  "src/screens/title.js": "ecb972a70f440dcf39d954c575dd5fff0a75ca21b8e4ccb3ba15c1b9e8610272",
  "src/touch.js": "dda67da9b73a85b673e725316c5e10ba50d7ae9cb57e12f54612b96949f92f0a",
  "style.css": "7dc5c97a5283ed7d938641d413784b2679ca5d35ae74c5dc343c7ba5b5ee581a"
}; // every file of the game, with its fingerprint

// Every site on the same github.io address shares one storage, so all names
// start with the game's name and we only ever delete our own.
const PREFIX = `offline:${APP}:`;
const NOTES = `${PREFIX}notes`; // remembers the newest version, and who uses which
const urlOf = (path) => new URL(path, self.registration.scope).href;

async function readNote(name) {
  const found = await (await caches.open(NOTES)).match(urlOf(`__note/${name}`));
  return found ? found.text() : null;
}
async function writeNote(name, text) {
  await (await caches.open(NOTES)).put(urlOf(`__note/${name}`), new Response(text));
}

async function fingerprint(buffer) {
  const hash = await crypto.subtle.digest('SHA-256', buffer);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Download one file and make sure it belongs to this version. (Just after
// publishing, the web server can still hand out an old file for a moment.)
async function download(cache, path) {
  const response = await fetch(urlOf(path), { cache: 'reload' });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  const body = await response.arrayBuffer();
  if (await fingerprint(body) !== FILES[path]) throw new Error(`${path}: not this version yet`);
  const type = response.headers.get('Content-Type') || 'application/octet-stream';
  await cache.put(urlOf(path), new Response(body, { headers: { 'Content-Type': type } }));
}

// All files or nothing: if one fails, the old version stays in use and the
// browser tries again the next time the game is opened.
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const before = await readNote('newest');
    if (before === VERSION) return;
    const cache = await caches.open(PREFIX + VERSION);
    try {
      await Promise.all(Object.keys(FILES).map((path) => download(cache, path)));
    } catch (error) {
      await caches.delete(PREFIX + VERSION);
      throw error;
    }
    await writeNote('newest', VERSION);
    // Keep the version before this one: a game may be open with it right now.
    const keep = [NOTES, PREFIX + VERSION, PREFIX + before];
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && !keep.includes(name)) await caches.delete(name);
    }
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url.split(/[?#]/)[0];
  const scope = self.registration.scope;
  if (!url.startsWith(scope)) return;
  const opening = event.request.mode === 'navigate';
  event.respondWith((async () => {
    let version = opening ? null : await readNote(event.clientId);
    version ||= await readNote('newest');
    if (opening && event.resultingClientId) await writeNote(event.resultingClientId, version);
    const file = url === scope ? urlOf('index.html') : url;
    // look only if the copy exists (opening it would make an empty one)
    const saved = await caches.has(PREFIX + version) && await (await caches.open(PREFIX + version)).match(file);
    return saved || fetch(event.request);
  })());
});
