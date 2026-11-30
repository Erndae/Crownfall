// v296 minimalist Store: empty seal/scroll slots hidden, one short Barracks line per piece in the Store, a short life offer,
// tighter offer cards. The Barracks window (outside the Store) keeps the full numbers.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=296&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('renderShop(`<section class="screen shopscr smin">'));
assert(src.includes("inShop ? `Lv.${L} → ${L+1} · capture ${gain.before} → ${gain.after}` : `Lv.${L} → Lv.${L+1} · Material ${gain.chips}"),'short in the Store, full in the Barracks window');
assert(src.includes('<p>Lose a round and retry instead of ending your run. <span class="muted">One per Land · you have ${L}.</span></p>'));
assert(css.includes('.smin .relics:not(:has(.relic:not(.empty))){display:none}')&&css.includes('.smin .cards2:not(:has(.mycard:not(.empty))){display:none}'));
console.log('PASS: v296 minimalist Store (no empty slots, one-line Barracks rows, short life offer, tighter cards)');
