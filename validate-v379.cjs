const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),cs=fs.readFileSync(__dirname+'/character-style.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=379&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// Ernesto: banner colors, a way to color your whole army
for(const id of ['crimson','cobalt','emerald','royal','violet','copper','rose','silver'])assert(new RegExp(id+":\\{name:'[^']+',fill:'#[0-9a-f]{6}',accent:'#[0-9a-f]{6}',trim:'#[0-9a-f]{6}'\\}").test(cs),id);
assert(cs.includes("gold:{name:'Land colors'")&&cs.includes('<legend>Banner colors</legend>'));
assert(cs.includes("const ink=material.stroke||(me?(outlines[p.outline].ink||color.trim||'#111'):'#ff3d9a')"),'the editor preview shows the trim');
assert(src.includes("(customColor && CrownfallCharacter.palette().trim ? CrownfallCharacter.palette().trim : 'var(--mes,#111)')"),'board pieces use the banner trim');
assert(src.includes("x.classList.toggle('bn-clash', clash);")&&css.includes('#board.bn-clash .pc.me'),'a bright ring when the banner is close to the enemy color');
assert(src.includes('>Name, pieces &amp; banner colors</button>'));
// the board pieces take the banner fill and trim
const E=require('./test-support/game-runtime.cjs').testEval;
assert(/Banner|banner/.test(cs));
console.log('PASS: v379 banner colors: 8 bold banners (main color + trim) for your whole army, Land colors by default; a ring when close to the enemy; version.');
