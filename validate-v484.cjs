// v484: a bigger board in fights. The rows around it give back spare space (2px gaps, a 4px frame instead of 12px, a slimmer
// win bar, a one-line score row on shorter phones, 8px side padding). Measured in the first campaign fight:
// 393x708 357->379px, 375x667 325->347px, 320x568 227->250px, 390x844 370->378px. No row was removed.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=484&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(css.includes('#app.play .boardWrap{width:calc(min(100cqw,100cqh) - 4px);height:calc(min(100cqw,100cqh) - 4px)}'));
assert(css.includes('#app.play{row-gap:2px;padding-top:4px;padding-bottom:6px}'));
for(const id of ['class="phud"','class="pscore"','id="goalInfo"','id="duelFoe"','id="duelMe"','id="pinfo"']) assert(src.includes(id),'still there: '+id);
console.log('PASS: v484 bigger board, every row kept.');
