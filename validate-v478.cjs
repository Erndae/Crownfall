// v478: the daily puzzle always has a way back: a Close button next to Start over and Hint, and the ✕ sits inside the panel.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=478&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('<button class="btn ghost olsm" id="dpclose">Close</button>')&&src.includes("m.querySelector('#dpclose').onclick = () => m.querySelector('#olno').click();"));
assert(css.includes('.dpmodal .box > .olx{position:absolute;top:10px;right:10px'));
console.log('PASS: v478 the daily puzzle can always be closed.');
