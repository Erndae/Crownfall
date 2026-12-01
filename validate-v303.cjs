// v303 minimalist stage map and Journey. Stage map: no empty seal slots, no piece-level grid (the Barracks has it), the
// scrolls line only when you own some. Journey: each World Crown is one small row (tap it for the full picture and story),
// locked Lands are one slim card.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=303&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const bs=src.slice(src.indexOf('function blindSelect('),src.indexOf('<button id="menu" style="text-decoration:underline">Title screen</button>',src.indexOf('function blindSelect(')));
assert(bs.includes('app.innerHTML = `<section class="screen smap">'));
assert(!bs.includes('<div class="levels">'),'the piece-level grid lives in the Barracks');
assert(bs.includes("${(RUN.cards||[]).length ? `<p class=\"muted\""),'scrolls line only when owned');
assert(css.includes('.smap .relics:not(:has(.relic:not(.empty))){display:none}'));
assert(src.includes("m.classList.add('journey', 'jmin');"));
assert(css.includes('.jmin .jslot.one{display:grid;grid-template-columns:64px 1fr')&&css.includes('.jmin .jland.locked .jhero img,.jmin .jland.locked .jhero .lh-shade{display:none}'));
assert(src.includes("m.querySelectorAll('[data-crown]').forEach(c => c.onclick"),'the crown still opens its full picture and story on tap');
console.log('PASS: v303 minimalist stage map (no empty slots, no level grid, scrolls only when owned) and Journey (small crown rows, slim locked Lands)');
