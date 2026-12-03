// v316 From Ernesto's screenshots: a Ruler's round portrait in the face-to-face rows now has the same size as other
// opponents' faces (it was drawn at full Ruler size, squeezing the board); a Land with all four circuits done says
// "Ruler’s Road open" instead of "4 / 4 circuits"; Linnet's text says doors, matching her portrait.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),gp=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=316&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(gp.includes('.duelfoe .rface{flex:none;width:58px;height:58px')&&gp.includes('#app.duelslim .duelfoe .rface{width:24px;height:24px'));
assert.equal(src.split("n >= CIRCUITS.length ? 'Ruler’s Road open'").length,3,'Land page and Journey');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Nesto'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
const T=JSON.parse(E('JSON.stringify(ARRIVAL_TALK.throne)'));assert(!/gate/.test(JSON.stringify(T)),'doors, like the portrait');assert(T.line.includes('a pair of tall doors'));
console.log('PASS: v316 Ruler face size in the face-to-face rows, "Ruler’s Road open", Linnet’s doors');
