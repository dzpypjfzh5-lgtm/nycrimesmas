// Jingle Bee: seven letters, one compulsory. Each hive is seeded with a festive pangram.
'use strict';
const fs = require('fs'), path = require('path');
const { upTo, americanOnly } = require('./words');
const core50 = upTo(50), core35 = upTo(35), wide = upTo(70);
// Words worth having that SCOWL files under proper nouns or slang.
const EXTRA = ['santa', 'noel', 'xmas', 'elfin', 'yuletide', 'tinselled', 'pressie', 'prezzie', 'pavlova', 'esky', 'barbie'];
EXTRA.forEach(w => wide.add(w));
['girlie', 'bento', 'etude', 'toon', 'nano', 'haute', 'ahold'].forEach(w => wide.add(w));
// Everyday words SCOWL's smaller lists miss.
['tech', 'melee', 'clientele', 'tart', 'arty', 'paella'].forEach(w => { core50.add(w); core35.add(w); });
// In the dictionary, but nobody should need them for a full score. American spellings go the same way. They still count as bonus words.
const ODD = new Set(('pwning piing dunging duding tiffing gowning gooses anons baas barrener rottener wryer bani kenned kens rifer cark carked welkin legmen missilery reefer '
  + 'reefing reffing reemerge reemerging lite valor mold molds dike diked calk calked calking wiener appall limier liming limn limning lisle llano llanos lath helot chary cochlea cochleae calcine calcining '
  + 'gibing griming hafts hatted hennaed jell jells jelling leis limy madman madams messily mien miring modal modals mods newel nibs palling parring pepping pigging pilling pooh poohs phosphors rarefy raga ragas reeve '
  + 'ridding ridging riming sagest schuss schusses schussed secs skeet slake slakes slyer sops spoor spoors stiffing suffusing surrey surreys teed tiff tiffs tufting twigging twinging twitting unfits unfitting unhand unhanded '
  + 'unheeded ungrudging varlet verily vilely wanna gotta lemme wigging wight witting wittier wittiest woos wowing yeses yuks boobed boned boner drugging fingering botnet acacia backing doodad doodads emcee fief gabbing gases iffier '
  + 'adman agates bating boded bootee bounden budded bunted burgs cahoot careen centime clerked clime duded dunned ekes endue endued ewer falloff falloffs fierier gabs gonging gunrunning immuring inuring jape lagniappe licit lieges lividly mermen minim nacre negligees '
  + 'paining papilla papillae paean pealing pended pepped pieing piked pinked pipping prawning prig prows senselessness tabbing totting triter tritely trues usurer usurers uvula uvular weer wile ells emetic gelling haft finis minima pippin stutterer stutterers stenches '
  + 'inelegance inkwell lintel linnet lyres mimetic niacin overate rerun revere scenting stabbings stuffings swabs taffeta taffy theta tyke tykes vole whit whiting furring lugs lilting lilted keened keenest keens').split(' '));
americanOnly().forEach(w => ODD.add(w));
['swabs', 'vole', 'theta', 'inkwell', 'taffy', 'acacia', 'overate', 'revere', 'niacin', 'whiting', 'gases', 'rerun', 'lugs', 'madman'].forEach(w => ODD.delete(w)); // fair enough

// word : why it's here (shown when the player finds it)
const SEEDS = `
mistletoe|Kiss under it at your own risk
chimney|Santa's preferred entrance
decorate|What you do to halls
wrapping|Best done at 11pm on the 24th
snowball|A cocktail, a missile
snowfall|What the bookies take bets on
ornament|The one the cat gets
candles|Eight for Hanukkah, four for Advent
cranberry|The sauce that only appears once a year
holiday|From "holy day"
marzipan|Loved and loathed in equal measure
chestnut|Roasting on an open fire
jingles|What bells do, all the way
frosted|Like windows, cookies and tips in 1999
freezing|Cold enough for a carol
blizzard|Rudolph's big break
angelic|Like the top of the tree
workshop|Elf HQ
charity|Goodwill to all
generous|Scrooge, by the end
trifles|Layered desserts, or things of no importance
wreaths|Door furniture
trumpets|Hark!
drumming|What twelve arrived doing
leaping|Lords' chief occupation
dancers|Nine ladies, and one reindeer
glittery|Still in the carpet in July
twinkle|What little stars do
sparkle|Merry Christmas, everyone
tinselled|Fully dressed, for a tree
miserly|Scrooge, at the start
skeleton|Jack, the Pumpkin King
haunted|Scrooge's Christmas Eve
hostage|Nakatomi Plaza, Christmas Eve
elevator|Now I have a machine gun. Ho ho ho.
burglars|The Wet Bandits
gremlin|Don't feed it after midnight
roasted|How the potatoes should be
basting|The turkey's spa treatment
stuffing|Better than the bird, frankly
almonds|Marzipan's origin story
surfing|How Santa arrives at Bondi
beachgoer|Christmas lunch crowd, Down Under
wintery|Like December, in one hemisphere
turkeys|They don't vote for it
fireplace|Stockings hang here
lanterns|Lights for carolling
chocolate|The point of an advent calendar
yuletide|Troll the ancient carol
bicycle|The present that is impossible to wrap
magical|The feeling you're after
nightgown|What Mamma wore a kerchief with
clementine|The orange in your stocking
buttoned|How a snowman's coat is done up
crackled|What the fire did
carolled|Sang for mince pies
picnicked|Did Christmas lunch the Australian way
tropical|Christmas in Cairns
hamper|Posh picnic, or a charity prize
toymaker|Geppetto, or any elf
unwrapped|Tore into
applejack|A warming drop
feathery|Like an angel's wings
pageantry|Tea towels on heads
frolicked|Played in the snow
tobogganed|Went downhill fast
delivery|Overnight, worldwide
antlered|Like Dasher and Dancer
hibernate|What bears do instead of Christmas
flavour|What tomato sauce adds to Paul Kelly's gravy
`.trim().split('\n').map(l => l.split('|'));

const out = [], skipped = [];
for (const [w, note] of SEEDS) {
  const set = [...new Set(w)];
  if (set.length !== 7) { skipped.push(w + ':' + set.length); continue; }
  const inSet = x => x.length >= 4 && [...x].every(c => set.includes(c));
  const wideAll = [...new Set([...wide, ...core50])].filter(inSet);
  let best = null, coreAll;
  // A generous letter set (anything with S and E) falls back to commoner words
  // so that no hive asks for a hundred answers.
  for (const core of [core50, core35]) {
    coreAll = [...core].filter(x => inSet(x) && (x === w || !ODD.has(x)));
    if (best) break;
    for (const c of set) {
    const cw = coreAll.filter(x => x.includes(c));
    const pang = cw.filter(x => new Set(x).size === 7);
    const n = cw.length;
    if (n < 18 || n > 75) continue;
    const score = Math.abs(n - 38) + ('aeiou'.includes(c) ? 4 : 0) - pang.length;
    if (!best || score < best.score) best = { c, cw, score };
    }
  }
  if (!best) { skipped.push(w + ':count ' + set.map(c => coreAll.filter(x => x.includes(c)).length)); continue; }
  const answers = new Set(best.cw); answers.add(w);
  const bonus = wideAll.filter(x => x.includes(best.c) && !answers.has(x));
  out.push({ id: w, c: best.c.toUpperCase(), o: set.filter(x => x !== best.c).sort().join('').toUpperCase(), seed: w.toUpperCase(), note,
    a: [...answers].sort().join(' ').toUpperCase(), b: bonus.sort().join(' ').toUpperCase() });
}
console.log('hives', out.length, 'skipped', skipped.join(', '));
console.log(out.map(p => p.seed + ' ' + p.c + ' ' + p.a.split(' ').length + '+' + p.b.split(' ').length).join('\n'));
module.exports = out;
if (process.argv[2] === '--write') {
  const pts = w => (w.length === 4 ? 1 : w.length) + (new Set(w).size === 7 ? 7 : 0);
  const rows = out.map(p => ({ ...p, max: p.a.split(' ').reduce((s, w) => s + pts(w), 0) }));
  fs.writeFileSync(path.join(__dirname, '../data/bee.js'),
    '/* Generated by tools/make-bee.js. a = answers that count toward the maximum, b = rarer words accepted as a bonus. */\n' +
    'CM_DATA.bee = [\n' + rows.map(r => '  ' + JSON.stringify(r)).join(',\n') + '\n];\n');
}
