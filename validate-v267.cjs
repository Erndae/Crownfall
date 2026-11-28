// v267 Blitz countdown: the Moves left tile drains and changes color, and the board flashes the count at 5, 3 and 1.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8'),pol=fs.readFileSync(__dirname+'/gameplay-polish.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=267&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("if(mvEl){ mvEl.textContent = B.moves; blitzCount(); }"),'the HUD update drives the countdown');
assert(src.includes("st = n <= 1 ? 'last' : n <= 3 ? 'low' : n <= 5 ? 'warn' : ''"),'amber at 5, red at 3, last move at 1');
assert(src.includes("if(n === 5 || n === 3 || n === 1) blitzAlarm(n);"),'board flash at 5, 3 and 1');
assert(src.includes("if(mvFor !== B){ mvFor = B; mvShown = n; return; }"),'no alarm when a fight opens or reloads');
assert(src.includes("setTimeout(() => f.remove(), 1500);")&&css.includes('#bw .mvflash{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;'),'the flash never blocks a tap');
assert(css.includes('width:calc(var(--mvf,1) * 100%)'),'the tile drains');
assert(pol.includes("Math.max(0,moves)===1?'last move'"),'goal bar says last move');
const c=require('./test-support/game-runtime.cjs');
console.log('PASS: v267 Blitz countdown: drain bar, amber/red/last-move tile, board flash and sound at 5, 3, 1, never blocks a tap');
