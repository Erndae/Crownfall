// v312 Faces react: your capture shakes the opponent's face with a red flash (harder for a piece worth 30+), your check
// makes it pulse red; the enemy taking one of your pieces makes your Crownrunner flinch, and its check tints it red.
// Reduced motion gets the flash only; nothing happens when the face-to-face rows are not on screen.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=312&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("if(victim || (res && res.check)) duelReact('foe', victim ? 'hit' : 'check', !!victim && TYPE[victim.t].val >= 30);   // v312"),'your capture or check');
assert(src.includes("const now = B.board[to]; duelReact('me', 'hit', TYPE[lost.t].val >= 30);   // v312"),'the enemy takes your piece');
assert(src.includes("if(kingHit){ sfx.check(); duelReact('me', 'check');"),'the enemy checks you');
assert(src.includes("const still = matchMedia('(prefers-reduced-motion: reduce)').matches"),'reduced motion: flash only');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
for(const a of ["'foe','hit',true","'foe','check'","'me','hit',false","'me','check'"]) assert.doesNotThrow(()=>E(`duelReact(${a})`),'safe with no fight on screen');
console.log('PASS: v312 faces react (captures and checks on both sides; reduced motion flash only)');
