// Shared word lists for the offline generators, built from SCOWL
// (via the wordlist-english package). Nothing here ships to the browser.
'use strict';
const src = require('wordlist-english');

// Words nobody wants to meet in a Christmas game. Matching is by stem, so
// plurals and participles go too.
const BLOCK_STEMS = ['fuck','shit','cunt','nigg','fagg','slut','whor','wank','twat','bitch',
  'bastard','pussy','pussi','dildo','penis','vagin','vulva','clitor','anus','anal','orgas','orgi','porn','semen',
  'ejacul','erotic','masturb','testic','scrot','nipple','turd','piss','crap','queer','dyke','lesbo','lesbian','homo',
  'spastic','retard','cripple','negro','kike','spic','wop','dago','gook','chink','coon','darkie','honky','honkie',
  'gypsy','gypsi','jihad','nazi','fascis','genocid','lynch','molest','incest','pedo','paedo','suicid','abort',
  'boob','tits','titt','arse','ass','asses','cock','cocks','dick','dicks','bugger','sodom','prostit','brothel','hooker',
  'arsehole','cocksuck','asshole','dickhead','mongolism','orgy','tarty','tartie','pimp','horny','horni','bimbo','tranny','cocaine','enema','feces','faeces','rectum','rectal','boner',
  'bollock','goddam','damn','jism','jizz','smegma','cum','cums','tit','fag','fags','hag','sex',
  'sexy','sexed','sexes','sexing','raper','raping','hoer','hoes','hos','lez','pube','pubes','pubic','slag','skank'];
const EXACT = new Set(['ass','asses','tit','tits','cum','cums','fag','fags','hag','sex','sexy','sexed','sexes','sexing',
  'cock','cocks','dick','dicks','anal','anus','arse','arses','coon','coons','hos','hoer','slag','slags',
  'homo','homos','spic','spics','wop','wops','dago','rape','raped','rapes','rapist','rapists','raper','raping','turd','turds',
  'crap','craps','crappy','nazi','nazis','semen','boob','boobs','lez','pube','pubes','pubic','pimp','pimps','chink','chinks',
  'negro','negroes','kike','kikes','gook','gooks','queer','queers','dyke','dykes','incest','heroin','clit','clits','hymen','hymens','frig','frigs','frigged','frigging','fugs','dugs','bint','bints','wog','wogs','abo','abos','lynches','lynching','titties','titty','porn','porno','lynch','lynched',
  'labia','labial','penile','rimming','shag','shags','shagged','shagging','eunuch','eunuchs','toke','tokes','toked','toking','narc','narcs','sod','sods','terf','gyp','gyps','gypped','gypster','gypsters','arsed','rapers','sexting','sexts','sexted','cootch','nance','nancy','effing','haole','haoles',
  'ghetto','ghettos','sissy','sissies','moron','morons','wino','winos','hags','spaz','gimp','gimps','harlot','harlots','gash','gashes','lech','goy','goyim','redskin','redskins','squaw','squaws','papist','papists','mammy','fistula']);
const LOOSE = BLOCK_STEMS.filter(s => !EXACT.has(s) && s.length >= 4 && !['raper','sexed'].includes(s));
// Innocent words the stems above would catch, and one that SCOWL lacks.
const ALLOW = new Set(('niggle niggled niggles niggling titter tittered tittering titters tittle tittles whorl whorls whorled mishit mishits '
  + 'swank swanky swankier swankiest pedometer pedometers retardant retardants sawn').split(' '));
function clean(w) {
  if (ALLOW.has(w)) return true;
  if (EXACT.has(w)) return false;
  return !LOOSE.some(s => w.startsWith(s)) &&
    !['fuck','shit','cunt','nigg','wank','bitch','whore'].some(s => w.includes(s));
}

const DIALECTS = ['', '/american', '/british', '/australian'];
function upTo(level) {
  const out = new Set();
  for (const d of DIALECTS) for (const n of [10, 20, 35, 40, 50, 55, 60, 70]) {
    if (n > level) continue;
    for (const w of src['english' + d + '/' + n] || []) if (/^[a-z]+$/.test(w) && clean(w)) out.add(w);
  }
  if (level >= 50) ALLOW.forEach(w => out.add(w));
  return out;
}
// American-only spellings, which the crosswords avoid (the clues use Australian/British spelling).
function americanOnly() {
  const get = d => { const s = new Set(); for (const n of [10, 20, 35, 40, 50, 55, 60, 70]) (src['english/' + d + '/' + n] || []).forEach(w => s.add(w)); return s; };
  const us = get('american'), uk = get('british'), au = get('australian');
  return new Set([...us].filter(w => !uk.has(w) && !au.has(w)));
}
module.exports = { upTo, clean, americanOnly };
