// v487: store. In the installed iPhone app the top bar sticks to the very top and fills the status-bar band with its own
// art, so nothing scrolls by above it. Playbook cards put the picture on top and give the name the full width, so it wraps
// by word ("Surveyor's / Lantern"), never letter by letter.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=487&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const blk=css.slice(css.indexOf('/* v487 STORE'));
assert(/\.shophead\{top:0!important;margin-top:calc\(-8px - env\(safe-area-inset-top,0px\) - var\(--topfade\)\)!important;padding-top:calc\(env\(safe-area-inset-top,0px\) \+ var\(--topfade\) \+ 8px\)!important\}/.test(blk));
assert(blk.includes('.shopscr .stall .mycard b{max-width:100%!important;overflow-wrap:normal!important;word-break:normal'));
console.log('PASS: v487 store top bar and playbook card names.');
