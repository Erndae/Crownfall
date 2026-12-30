// v488: smoother piece movement on iPhones. Pieces wear up to five stacked drop-shadows (their outline); animating and scaling
// them made Safari redraw those shadows every frame. Each piece is now its own layer (will-change: transform), and animateMove
// marks the moving piece too, so the phone slides a ready-drawn picture.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=489&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(!css.includes('#board .sq > .pc{will-change:transform;'),'v489: no permanent layers');
const am=src.slice(src.indexOf('function animateMove('), src.indexOf('/* ---------- land board themes'));
assert(am.includes("pc.style.willChange = 'transform';")&&am.includes(".then(() => { pc.style.willChange = ''; })"));
console.log('PASS: v488 pieces move as ready-drawn layers.');
