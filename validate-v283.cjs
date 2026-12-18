// v283 Hunger's Thralls, sharper: the first TWO pieces you capture each fight rise (each two replies after its capture),
// and a Thrall taken again is worth no points (the move preview says so). Fights saved in v282 with one Thrall still work.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=283&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(ng,pcs,extra='')=>E(`(()=>{MATCH=null;ACH.ngplus=${ng};setPack('greek');newRun('harbor');RUN.gauntlet=false;B={board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,th])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:0,id:id++,...(th?{thrall:1}:{})};});${extra}return 0})()`);
(async()=>{
assert.equal(E('THRALL_MAX'),2);
// two marks, at their own times; a third capture is not marked
setup(5,[['e1','K','me'],['e8','K','en'],['b4','N','en'],['g5','R','en'],['h6','B','en']]);
E(`thrallMark(B.board[${sq('b4')}],${sq('b4')})`);E('B.enTurns=1');E(`thrallMark(B.board[${sq('g5')}],${sq('g5')})`);E(`thrallMark(B.board[${sq('h6')}],${sq('h6')})`);
assert.deepEqual(JSON.parse(E('JSON.stringify(thrallList().map(t=>[t.t,t.at]))')),[['N',2],['R',3]]);
E(`B.board[${sq('b4')}]=null;B.board[${sq('g5')}]=null;B.board[${sq('h6')}]=null;B.enTurns=2`);await E('thrallRise()');
assert.deepEqual(JSON.parse(E('JSON.stringify(thrallList().map(t=>t.done))')),[true,false],'the Knight first');
E('B.enTurns=3');await E('thrallRise()');
assert.equal(E('B.board.filter(q=>q&&q.thrall).map(q=>q.t).sort().join()'),'N,R','both risen');
// both due at once (a fight resumed late): both rise
setup(5,[['e1','K','me'],['e8','K','en']],`B.thralls=[{t:'Q',file:3,at:0,done:false},{t:'B',file:2,at:0,done:false}];`);await E('thrallRise()');
assert.equal(E('B.board.filter(q=>q&&q.thrall).length'),2);
// a v282 save with one Thrall in B.thrall carries on
setup(5,[['e1','K','me'],['e8','K','en']],`B.thrall={t:'N',file:6,at:1,done:false};B.enTurns=1;`);await E('thrallRise()');
assert.equal(E('B.board.filter(q=>q&&q.thrall).length'),1);assert.equal(E('JSON.stringify(B.thrall||null)'),'null');
// no points for a Thrall: the preview and the score; a normal piece still scores
setup(5,[['e1','K','me'],['d1','Q','me'],['e8','K','en'],['d5','R','en',1],['a4','R','en']]);
const pThrall=JSON.parse(E(`JSON.stringify(projectedMoveScore(${sq('d1')},${sq('d5')}))`));
assert.equal(pThrall.total,0);assert.equal(pThrall.label,'Thrall · no points');assert.equal(pThrall.thrallNo,true);
const pNormal=JSON.parse(E(`JSON.stringify(projectedMoveScore(${sq('d1')},${sq('a4')}))`));assert(pNormal.total>0,'a normal capture still scores');
// the words
assert(src.includes('The first two pieces you take in each fight <b>rise again</b> for the enemy two moves later, and a Thrall is worth <b>no points</b>'));
assert(src.includes('raised it from one of your captures'));   // v393: the dead raise them too
assert(src.includes('and so will the next piece you take. A Thrall is worth <b>no points</b>.'));
const tool=fs.readFileSync(__dirname+'/tools/playtest.cjs','utf8');assert(tool.includes('vic&&vic.thrall?null:scoreCapture'),'the playtest tool plays it the same way');
E('ACH.ngplus=0');
console.log("PASS: v283 Thralls: the first two captures rise (each on its own clock), a Thrall scores nothing (preview says so), v282 saves carry on, playtest tool matches");
})().catch(e=>{console.error(e);process.exit(1);});
