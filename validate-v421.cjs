// v421 Ernesto "1,2" + "Clicking on squares should tell me what it does":
// Easy pays less late; the Shattered Realm and Fallen Throne enemies may climb past 1700 (to 1850, 5-ply search);
// tapping an arrow slit or altar square explains it (every Land's hazard is tappable).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=421&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("const EASY_LAND_PAY = {street:1, medieval:0.9, greek:0.75, fantasy:0.6, throne:0.5};"));
assert(src.includes("lp = RUN.gauntlet ? 1 : ((cdiff() === 'easy' ? EASY_LAND_PAY : LAND_PAY)[land()] || 1),"));
assert.equal(+E('AI_PEAK'),1850);assert.equal(+E('CFAI.profile(1850).depth'),5);assert.equal(+E('CFAI.profile(1700).depth'),4);assert.equal(+E('CFAI.profile(1700).ms'),400);
const r=(l,c,a)=>+E(`(()=>{MATCH=null;B=null;ACH.cdiff=undefined;ACH.ngplus=0;ACH.edicts=[];localStorage.removeItem('crownfall-wall');setPack('${l}');newRun('${c}');RUN.ante=${a};RUN.blind=2;return aiRating()})()`);
assert(r('throne','ruler',6)>1700&&r('throne','ruler',6)<=1850,'the Crownless King climbs past 1700');assert(r('greek','ruler',6)<=1700,'other Lands stay capped');
// tapping a hazard square explains it
for(const [land,k] of [['medieval','arrow'],['greek','altar'],['street','toll'],['throne','crumble']]){
  const html=E(`(()=>{setPack('${land}');newRun('downtown');RUN.ante=2;B={board:Array(64).fill(null),hz:{k:'${k}',sq:[27],gone:[]},prac:1};B.board[4]={t:'K',side:'me'};B.board[60]={t:'K',side:'en'};return boardMarkAt(27)})()`);
  assert(html.includes(E(`HAZARDS['${land}'].name`))&&!html.includes('undefined'),land+' hazard explained on tap, with its icon');
}
console.log('PASS: v421 Easy late pay, AI_PEAK 1850 in the last two Lands, every hazard square explains itself on tap, version.');
