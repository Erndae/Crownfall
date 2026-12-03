// v323 The "four bells" film: Linnet rings beside the tall doors at the foot of the steps (since v313/v316 she meets you
// there; the hall is only reached at the end of the climb).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=323&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Nesto'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
assert.equal(E("ARRIVAL_FILMS['four-bells'].beats[0]"),'Linnet rings four notes beside the tall doors.');
assert(!/hall/.test(E("JSON.stringify([ARRIVAL_FILMS['four-bells'],ARRIVAL_TALK.throne])")),'Linnet is never at the hall on arrival');
console.log('PASS: v323 four bells film matches where Linnet stands');
