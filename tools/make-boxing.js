// Boxing Day: twelve letters, three to a side; consecutive letters must change side.
// Every box is built around a known two-word solution, at least one half of it festive.
'use strict';
const fs = require('fs'), path = require('path');
const { upTo } = require('./words');
const common = [...upTo(35)].filter(w => w.length >= 4), core = [...upTo(50)], wide = [...upTo(60)];
let seed = 20261225;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const FESTIVE = `snowman snowfall snowflake reindeer mistletoe chimney carols caroling wrapping presents turkey
stocking tinsel bauble baubles garland gingerbread nutcracker nutmeg cinnamon cranberry chestnut chestnuts
marzipan pudding brandy custard trifle sleigh sleighs sleds icicles frosty blizzard mittens scarves jumpers
antlers elves workshop delivery midnight shepherd shepherds manger stable donkey camels angel angels frankincense
myrrh nativity star candles candlelit fireplace yuletide merry festive jolly humbug miser ghosts haunting
crackers parcels ribbons unwrapped holiday holidays beaches sunburnt cricket surfboard pavlova prawns barbecue
mangoes thongs sandcastle ornaments wreaths poinsettia evergreen conifers spruce pinecone logs hampers
sherry port mulled eggnog cookies shortbread fruitcake parsnips sprouts potatoes gravy stuffing roasted
trumpets heralds choir hymns tidings comfort joyful partridge turtle doves drummers pipers lords dancers maids swans
geese rings hens skating toboggan snowball igloo penguins robin holly ivy grotto toymaker wishlist naughty nice
gremlins skeleton pumpkin nightmare hostage skyscraper detective burglars paint tarantula aftershave
candy canes fudge toffee nougat satsuma clementine walnuts almonds twinkling sparkling glittery jingle bells
`.trim().split(/\s+/);

const ok = w => { for (let i = 1; i < w.length; i++) if (w[i] === w[i - 1]) return false; return true; };
const uniq = w => new Set(w).size;
function pairs(w) { const p = []; for (let i = 1; i < w.length; i++) p.push(w[i - 1] + w[i]); return p; }

// Put twelve letters on four sides so that neither seed word stays on one side.
function box(letters, words) {
  const bad = new Set(); words.flatMap(pairs).forEach(p => { bad.add(p); bad.add(p[1] + p[0]); });
  for (let t = 0; t < 400; t++) {
    const order = shuffle([...letters]), sides = [[], [], [], []];
    let good = true;
    for (const c of order) {
      const opts = shuffle([0, 1, 2, 3]).filter(s => sides[s].length < 3 && sides[s].every(d => !bad.has(c + d)));
      if (!opts.length) { good = false; break; }
      sides[opts[0]].push(c);
    }
    if (good) return sides;
  }
  return null;
}
function playable(list, sides) {
  const at = {}; sides.forEach((s, i) => s.forEach(c => { at[c] = i; }));
  return list.filter(w => { if (w.length < 3) return false; let prev = -1; for (const c of w) { const s = at[c]; if (s === undefined || s === prev) return false; prev = s; } return true; });
}

const used = new Set(), out = [];
for (const f of shuffle(FESTIVE.filter(w => ok(w) && uniq(w) >= 6))) {
  if (used.has(f)) continue;
  const cands = [];
  for (const w of common) {
    if (!ok(w) || used.has(w) || w === f) continue;
    if (new Set(f + w).size !== 12) continue;
    if (f[f.length - 1] === w[0]) cands.push([f, w]);
    if (w[w.length - 1] === f[0]) cands.push([w, f]);
  }
  if (!cands.length) continue;
  // Prefer a partner that is festive too, then a shorter one.
  cands.sort((a, b) => score(a) - score(b));
  function score(p) { const o = p[0] === f ? p[1] : p[0]; return (FESTIVE.includes(o) ? -100 : 0) + o.length + (o.endsWith('s') ? 2 : 0) + (o.endsWith('ing') || o.endsWith('ed') || o.endsWith('ly') ? 2 : 0); }
  let done = null;
  for (const pr of cands.slice(0, 12)) {
    const letters = [...new Set(pr.join(''))];
    for (let k = 0; k < 6 && !done; k++) {
      const sides = box(letters, pr);
      if (!sides) break;
      const words = [...new Set(playable(wide, sides).concat(pr))], easy = playable(core, sides);
      if (easy.length < 60) continue;
      done = { id: pr.join('-'), sides: sides.map(s => s.join('').toUpperCase()), sol: pr.map(w => w.toUpperCase()), words, easy: easy.length };
    }
    if (done) break;
  }
  if (!done) continue;
  done.sol.forEach(w => used.add(w.toLowerCase()));
  out.push(done);
}
console.log(out.length, 'boxes');
out.forEach(o => console.log(o.sol.join(' + '), o.sides.join(' '), o.words.length, o.easy));
module.exports = out;
// Hand-picked from the candidates above, gentlest first (more playable words = easier).
const KEEP = `ornaments-sleigh camels-stocking candles-sprouts almonds-spruce snowman-neurotic conifers-stable hampers-skating
candlelit-thongs haunting-gremlins burglars-skeleton gingerbread-dusty crackers-shotgun custard-donkey potatoes-sandwich
presents-surfboard sandcastle-equip frosty-yelping hymns-shortbread rings-snowflake wishlist-tragedy walnuts-shepherd
festive-embargo husband-detective holidays-scarves chestnuts-skyscraper french-holiday mistletoe-expand angels-security
workshop-penguins brandy-yourself flight-trumpets jingle-exhaust sunburnt-typical fruitcake-elves chimney-yogurt
pumpkin-nightmare hostage-expiry beaches-springy barbecue-exploit fireplace-ebony joyful-largest clump-partridge
aftershave-enjoy midnight-turkey built-toymaker roughen-nativity broken-naughty marzipan-nutcracker comfort-twinkling`.split(/\s+/);
if (process.argv[2] === '--write') {
  const keep = KEEP.map(id => { const o = out.find(x => x.id === id); if (!o) throw new Error('missing ' + id); return o; });
  fs.writeFileSync(path.join(__dirname, '../data/boxing.js'),
    '/* Generated by tools/make-boxing.js. words = everything that can legally be drawn on the box. */\n' +
    'CM_DATA.boxing = [\n' + keep.map(o => '  ' + JSON.stringify({ id: o.id, sides: o.sides, sol: o.sol, words: o.words.sort().join(' ').toUpperCase() })).join(',\n') + '\n];\n');
  console.log('wrote', keep.length);
}
