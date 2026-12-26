// v464: Play a friend always opens the friends screen (your matches listed at the top), never straight back into a match you left.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=464&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("if(ob) ob.onclick = () => olHub(); }")&&src.includes("n ? '1 match going'"));
console.log('PASS: v464 Play a friend opens the friends screen.');
assert(src.includes('Set your name to add friends'),'link players see their matches before naming themselves'); console.log('PASS: v464 matches shown before a name.');
