const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=352&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const E=require('./test-support/game-runtime.cjs').testEval;
// Street Challenge (and its kin in every Land): one classic Challenge plus one of 7 new dare-only ones
const ids=['stablehand','longdiag','towertoll','queenerrand','pressure','threepeat','footsoldier'];
for(const id of ids){assert.equal(E(`!!(CHALLENGES['${id}']&&CHALLENGES['${id}'].need&&CHALLENGES['${id}'].cash&&C('${id}')&&C('${id}').circuit==='dare')`),true,id);}
// the new ones are only offered for pieces in your army, and never sold in shops
assert(src.includes("const extra = ['pressure', 'threepeat'].concat(has('N') ? ['stablehand'] : [], has('B') ? ['longdiag'] : [], has('R') ? ['towertoll'] : [], has('Q') ? ['queenerrand'] : [], has('P') >= 2 ? ['footsoldier'] : []);"));
assert(src.includes("v.c = [classic[Math.floor(r() * classic.length)], extra[Math.floor(r() * extra.length)]]; }"));
// a finished dare pays its cash with the win (once), not a Tactic
assert(src.includes("if(!R0.cash) tacGain(1, 'challenge');"));
E(`RUN={money:0,roster:[]};B={challenge:{id:'pressure',done:true,used:3,n:3}};`);
assert.equal(E(`JSON.stringify(chalWinReward())`),JSON.stringify({cash:8,swap:0,name:'The Pressure'}));
assert.equal(E(`chalWinReward().cash`),0,'paid once');
// edicts already in force list what each one does
assert(src.includes('<div class="ed-heldone"><b>${EDICTS[id].name}</b><span>${EDICTS[id].desc}</span></div>'));
assert(css.includes('.edicts .ed-heldone{'));
for(const id of ids)assert(E(`cardIllustration('${id}')`).includes('story-card-art'),'art for '+id);
console.log('PASS: v352 Street Challenges: 7 new dare-only Challenges (cash with the win) mixed with the classics; edicts in force show what they do; version.');
