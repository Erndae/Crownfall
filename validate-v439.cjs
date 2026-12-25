// v439: the Play a friend look: army previews in the build picker, a challenge card (you vs your friend + the board),
// a versus bar in the match and a head-to-head result.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true,palette:()=>({})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=439&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const r=JSON.parse(E(`JSON.stringify({army:(olArmyMini('twin').match(/<i /g)||[]).length, pcs:(olArmyMini('twin').match(/<svg/g)||[]).length, arm:(olArmyMini('iron').match(/ arm"/g)||[]).length,
  board:(olBoardMini('arrow',[17,41]).match(/ hz arrow/g)||[]).length, vs:olVsCard('iron',null).includes('Picking a build'),
  hud:(()=>{ MATCH={online:{builds:{me:'cavalry',en:'storm'},bd:'altar',oppSc:340}}; const h=olHud(); return [h.includes('Cavalry'),h.includes('Pawn Storm'),h.includes('Temple altars'),h.includes('id="olOpp">340'),h.includes('olPwMe'),h.includes('olPwEn')]; })()})`));
assert.equal(r.army,16); assert.equal(r.pcs,14,'Twin Queens: 8 back + 6 Pawns (v451)'); assert.equal(r.arm,1,'Iron Guard: Queen armored (v451)');
assert.equal(r.board,2); assert(r.vs); assert.deepEqual(r.hud,[true,true,true,true,true,true]);
assert(src.includes('class="olvs olfin"'),'head-to-head result');
console.log('PASS: v439 Play a friend look: army previews, challenge card with board, versus bar, head-to-head result, version.');
