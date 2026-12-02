// v310 The board comes first: after the fight screen is drawn, if the framed face-to-face bands would make the board
// smaller than the screen is wide, they turn into slim rows (the opponent's face beside your hint line, your figure beside
// your tiles), which gives the board back the room it had before v309. Rechecked when the screen size changes.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=310&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("slim(false); const r = area.getBoundingClientRect();\n  if(r.height < r.width - 2) slim(true);"),'slim only when the board would shrink');
assert(src.includes("if(on) foe.insertBefore(hr, foe.querySelector('#mood')); else me.querySelector('.dmo').prepend(hr);"),'the hint line moves up beside the face in slim rows');
assert(src.includes("  duelFit();   // v310\n  bindRelicTips(app);"),'checked every time the fight screen is drawn');
assert(src.includes("addEventListener('resize', () => { clearTimeout(duelFit.t); duelFit.t = setTimeout(duelFit, 120); });"));
assert(css.includes('#app.duelslim .duelfoe .dfo{display:none}'),'the name is already in the top panel');
assert(!css.includes('@media (max-height:759px){\n  .duelfoe'),'no fixed screen-height switch any more');
console.log('PASS: v310 the board comes first (slim face-to-face rows whenever the framed bands would shrink it)');
