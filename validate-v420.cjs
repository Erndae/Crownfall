// v420 Ernesto "3": Practice menu tidy-up: lesson names line up (left) with their descriptions.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=420&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(css.includes('.prac-modal .prac-row > span > b,.prac-modal .prac-row > span > small{display:block;width:100%;text-align:left!important'));
console.log('PASS: v420 Practice rows left-aligned, version.');
