// v465: after a friend-rules practice game: "Same builds, new board", "Swap builds" (play the computer's build against yours),
// or "Pick new builds"; same computer strength.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=465&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("olSoloBegin(bs.me, bs.en, lv)")&&src.includes("olSoloBegin(bs.en, bs.me, lv)")&&src.includes('id="olsame">Same builds, new board'));
console.log('PASS: v465 practice rematches.');
