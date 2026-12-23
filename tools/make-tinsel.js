// Tinsel: 6x8 grids where the theme words and one garland use all 48 letters.
// Method: random king's-move Hamiltonian path (backbite, no crossing diagonals), cut into words.
'use strict';
const fs = require('fs'), path = require('path');
const { upTo } = require('./words');
const W = 6, H = 8, N = 48;
let seed = 1225;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NB = [...Array(N).keys()].map(i => { const x = i % W, y = (i / W) | 0, r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) r.push((y + dy) * W + x + dx); return r; });

const THEMES = `
On the table|ROAST DINNER|TURKEY GRAVY SPROUTS PARSNIPS POTATOES STUFFING CRANBERRY CARROTS PEAS
Trimmings|DECORATIONS|TINSEL BAUBLE LIGHTS ANGEL STAR GARLAND RIBBON CANDLES PINECONE
Now, Dasher!|SLEIGH TEAM|DASHER DANCER PRANCER VIXEN COMET CUPID DONNER BLITZEN RUDOLPH
Slip, slop, slap|SUMMERTIME|PRAWNS PAVLOVA CRICKET SUNSCREEN BARBECUE THONGS MANGO ESKY SANDALS SURFING BEACH
Welcome to the party, pal|DIE HARD|MCCLANE HANS HOLLY POWELL ARGYLE NAKATOMI ELLIS TAKAGI ROOFTOP HOSTAGES
What’s this?|HALLOWEEN TOWN|JACK SALLY ZERO MAYOR OOGIE LOCK SHOCK BARREL SKELETON
Keep the change, ya filthy animal|HOME ALONE|KEVIN MARV HARRY BUZZ PAINT TARANTULA PIZZA IRON BURGLARS FULLER
God bless us, every one|SCROOGE|MARLEY CRATCHIT FEZZIWIG GHOST HUMBUG TINYTIM PAST FUTURE FRED MISER
Three sizes too small|WHOVILLE|GRINCH CINDY GREEN STEAL FEAST SLEIGH HEART MEAN MOUNTAIN ROOF
All together now|CAROLLING|HERALD SILENT NIGHT MANGER HOLY JINGLE BELLS FAITHFUL MERRY CHOIR
My true love gave to me|TWELVE DAYS|PARTRIDGE DOVES HENS RINGS GEESE SWANS MAIDS LADIES LORDS PIPERS DRUMMERS
No room at the inn|NATIVITY|MARY JOSEPH MANGER SHEPHERD DONKEY ANGEL STAR MAGI STABLE CAMEL
It’s a wrap|PRESENTS|PAPER RIBBON TAPE SCISSORS TISSUE LABEL TAGS BOWS STRING BOXES
Hung by the chimney with care|STOCKINGS|ORANGE COINS SOCKS PUZZLE CHOCOLATE YOYO CANDY PENCIL WALNUTS
Brrr!|WINTER WEAR|SCARF MITTENS BEANIE JUMPER EARMUFFS PARKA GLOVES THERMALS BOOTS
Do you want to build one?|SNOWMAN|CARROT COAL SCARF TOPHAT BUTTONS STICKS SNOWBALL PIPE TWIGS BROOM
Just desserts|SWEET TREATS|TRIFLE PAVLOVA STOLLEN PANETTONE YULELOG CUSTARD BRANDY MINCEPIE FUDGE
Kitchen construction|GINGERBREAD|FLOUR BUTTER SUGAR TREACLE CINNAMON CLOVES ICING EGGS SPICE NUTMEG SYRUP
Merry and bright|FAIRY LIGHTS|CANDLE LANTERN TWINKLE SPARKLE GLOW SHIMMER GLITTER FLICKER BULB BEAM FLASH NEON
Not after midnight|GREMLINS|GIZMO MOGWAI STRIPE BILLY KATE WATER SNACK SUNLIGHT MICROWAVE CHAOS
Cotton-headed ninny muggins|BUDDY THE ELF|SYRUP CANDY NARWHAL JOVIE WALTER SPAGHETTI ESCALATOR TIGHTS
Made by elves|TOY WORKSHOP|TEDDY TRAIN ROBOT DOLL PUZZLE BLOCKS ROCKET SCOOTER MARBLES KITE DRUM
Who’s on the good chairs?|RELATIVES|COUSIN UNCLE AUNT GRANNY NEPHEW NIECE SISTER BROTHER PARENTS INLAWS GRANDPA
After-lunch arguments|BOARD GAMES|MONOPOLY CLUEDO SCRABBLE RISK CHESS SORRY OPERATION TWISTER DRAUGHTS
Oh no it isn’t!|PANTOMIME|CINDERELLA ALADDIN DAME VILLAIN GENIE BEANSTALK SLIPPER HERO BOOING HORSE
What’s your poison?|GOOD CHEER|EGGNOG SHERRY MULLED BRANDY PORT CHAMPAGNE CIDER PUNCH WHISKY COCOA
Going downhill fast|WINTER SPORTS|SKIING SKATING LUGE BOBSLED CURLING HOCKEY SLALOM BIATHLON MOGULS SLED
Dear Santa|WISH LIST|PONY BICYCLE PUPPY DOLLHOUSE TRAIN GUITAR LEGO ROBOT CAMERA SKATES
Let it go|ARENDELLE|ELSA ANNA OLAF SVEN HANS KRISTOFF CASTLE SISTERS SNOWMAN FROZEN TROLLS
The day after|BOXING DAY|LEFTOVERS SALES CRICKET SANDWICH NAPS YACHTS FOOTBALL RETURNS SOFA
Should auld acquaintance|NEW YEARS EVE|FIREWORKS COUNTDOWN CHAMPAGNE MIDNIGHT KISS PARTY BUBBLES CHIMES
Needle work|EVERGREEN|SPRUCE PINE CEDAR LARCH CYPRESS REDWOOD JUNIPER HEMLOCK KAURI
Dressed for dinner at the South Pole|PENGUINS|EMPEROR KING MACARONI ROCKHOPPER GENTOO FAIRY ADELIE CHINSTRAP HUMBOLDT
Backyard Test|CRICKET|WICKET BAILS STUMPS BOUNCER SPINNER INNINGS ASHES BATSMAN UMPIRE GOOGLY SLIPS
Six o’clock on the verandah|AUSSIE ANIMALS|KOALA WOMBAT PLATYPUS ECHIDNA DINGO WALLABY GALAH KOOKABURRA QUOKKA POSSUM
Pull the other one|CRACKERS|JOKE BANG CROWN TRINKET PAPER RIDDLE SNAP TWEEZERS WHISTLE GROAN
Eight nights|HANUKKAH|MENORAH LATKES DREIDEL GELT CANDLES EIGHT MACCABEES DOUGHNUTS TEMPLE
Pucker up|MISTLETOE|KISS SMOOCH DOORWAY BERRIES DRUID ROMANCE PECK BLUSH CHEEK LIPS
Wake me in spring|HIBERNATE|BEAR DORMOUSE HEDGEHOG BATS SNAIL TORTOISE SQUIRREL BURROW BADGER
Bird watching|AVIARY|ROBIN TURKEY GOOSE PARTRIDGE DOVES SWANS PENGUIN SNOWYOWL WREN
Joe’s letter to Dan|HOW TO MAKE GRAVY|FLOUR SALT WINE TOMATO ANGUS FRANK DOLLY
`.trim().split('\n').map(l => { const [clue, span, pool] = l.split('|'); return { clue, span, pool: pool.split(' ') }; });

const crosses = (a, b, has) => { // would diagonal a-b cross an existing diagonal?
  const ax = a % W, bx = b % W, ay = (a / W) | 0, by = (b / W) | 0;
  if (ax === bx || ay === by) return false;
  return has(ay * W + bx, by * W + ax);
};
function hamiltonian() {
  let p = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p.push(y * W + (y % 2 ? W - 1 - x : x));
  const edges = new Set(); const k = (a, b) => a < b ? a * 64 + b : b * 64 + a;
  for (let i = 1; i < N; i++) edges.add(k(p[i - 1], p[i]));
  for (let t = 0; t < 2500; t++) {
    if (rnd() < 0.5) p.reverse();
    const e = p[N - 1], c = NB[e][ri(NB[e].length)], i = p.indexOf(c);
    if (i === N - 2) continue;
    edges.delete(k(p[i], p[i + 1]));
    if (crosses(e, c, (a, b) => edges.has(k(a, b)))) { edges.add(k(p[i], p[i + 1])); continue; }
    edges.add(k(e, c));
    p = p.slice(0, i + 1).concat(p.slice(i + 1).reverse());
  }
  return p;
}
function subsets(pool, target) { // word sets that fill the grid exactly
  const res = [];
  (function rec(i, left, acc) { if (!left) { if (acc.length >= 5 && acc.length <= 8) res.push(acc); return; } if (i === pool.length || left < 0) return; rec(i + 1, left - pool[i].length, acc.concat(pool[i])); rec(i + 1, left, acc); })(0, target, []);
  return res;
}
const spans = c => { const r = c.map(i => (i / W) | 0), k = c.map(i => i % W); return (r.includes(0) && r.includes(H - 1)) || (k.includes(0) && k.includes(W - 1)); };
function traces(grid, word) { // every distinct set of cells that spells the word
  const sets = new Set();
  (function go(cells) { if (cells.length === word.length) { sets.add(cells.slice().sort((a, b) => a - b).join()); return; }
    const opts = cells.length ? NB[cells[cells.length - 1]] : [...Array(N).keys()];
    for (const c of opts) if (grid[c] === word[cells.length] && !cells.includes(c)) go(cells.concat(c)); })([]);
  return sets.size;
}
const dict = [...upTo(50)].filter(w => w.length >= 4 && w.length <= 9).map(w => w.toUpperCase());
const trie = {}; dict.forEach(w => { let n = trie; for (const c of w) n = n[c] || (n[c] = {}); n.$ = 1; });
function findable(grid) {
  const out = new Set();
  function go(c, node, used, s) { const n = node[grid[c]]; if (!n) return; s += grid[c]; used.add(c); if (n.$) out.add(s); for (const d of NB[c]) if (!used.has(d)) go(d, n, used, s); used.delete(c); }
  for (let i = 0; i < N; i++) go(i, trie, new Set(), '');
  return out;
}

// Pass ids (t03 t19 ...) to regenerate just those grids and keep the rest.
const only = process.argv.slice(2), file = path.join(__dirname, '../data/tinsel.js');
let out = [];
if (only.length) { global.CM_DATA = {}; require(file); out = CM_DATA.tinsel.filter(p => !only.includes(p.id)); }
THEMES.forEach((t, ti) => {
  const tid = 't' + String(ti + 1).padStart(2, '0');
  if (only.length && !only.includes(tid)) return;
  seed = 1225 + ti * 7919;
  const span = t.span.replace(/ /g, ''), sets = shuffle(subsets(t.pool, N - span.length));
  if (!sets.length) { console.log('NO SUBSET', t.clue, t.span); return; }
  // Prefer the fuller word sets, but keep some variety.
  sets.sort((a, b) => Math.abs(a.length - 7) - Math.abs(b.length - 7));
  let made = null;
  for (let tries = 0; tries < 6000 && !made; tries++) {
    const p = hamiltonian(), words = sets[ri(Math.min(sets.length, 12))];
    for (let k = 0; k < 40 && !made; k++) {
      const order = shuffle([span].concat(words)); let at = 0, ok = true; const grid = Array(N), placed = [];
      for (const w of order) { let cells = p.slice(at, at + w.length); at += w.length; if (rnd() < 0.5) cells.reverse(); if (w === span && !spans(cells)) { ok = false; break; } cells.forEach((c, i) => { grid[c] = w[i]; }); placed.push({ w, p: cells }); }
      if (!ok) continue;
      // A word laid out in one straight line gives itself away; allow at most one.
      const straight = placed.filter(e => new Set(e.p.slice(1).map((c, i) => c - e.p[i])).size === 1).length;
      if (straight > 1) continue;
      if (order.some(w => traces(grid, w) !== 1)) continue;
      made = { id: tid, clue: t.clue, name: t.span, grid: grid.join(''), s: placed.find(e => e.w === span), w: placed.filter(e => e.w !== span) };
    }
  }
  if (!made) { console.log('FAILED', t.clue); return; }
  const theme = new Set(made.w.map(e => e.w).concat(span));
  const hints = [...findable(made.grid)].filter(w => !theme.has(w)).sort();
  made.hints = hints.join(' ');
  out.push(made);
  console.log(made.id, t.span, '|', made.w.map(e => e.w).join(' '), '| hints', hints.length);
});
out.sort((a, b) => a.id < b.id ? -1 : 1);
fs.writeFileSync(file,
  '/* Generated by tools/make-tinsel.js. grid is 6 wide by 8 deep; p = cell indexes; hints = other words that can be traced. */\nCM_DATA.tinsel = [\n' + out.map(o => '  ' + JSON.stringify(o)).join(',\n') + '\n];\n');
