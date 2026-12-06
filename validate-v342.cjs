const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=342&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// the old game's guides play below every campaign enemy of their Land (plain chess has no tiles, swaps or Tactics)
const want={street:450,medieval:550,greek:650,fantasy:750,throne:850};
for(const [l,r] of Object.entries(want)){assert.equal(E(`OLD_GAME.${l}.rating`),r);assert(r<E(`AI_LADDER.${l}[0]`),l+' below the Land’s first enemy');}
assert.equal(E(`oldGameRating('street','easy')`),300);assert.equal(E(`oldGameRating('fantasy','hard')`),900);
console.log('PASS: v342 gentler old-game guides (450 to 850, Easy/Hard ±150, below each Land’s first enemy), version.');
