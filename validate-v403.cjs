// v403 New Game+ sharpens the newer rules.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=403&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const setup=(ng,land,ante,circ='downtown')=>E(`(()=>{MATCH=null;ACH.ngplus=${ng};setPack('${land}');newRun('${circ}');RUN.land='${land}';RUN.gauntlet=false;RUN.ante=${ante};RUN.blind=2;
  B={rv:403,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};B.board[60]={t:'K',side:'me',id:1};B.board[4]={t:'K',side:'en',id:2};B.board[3]={t:'Q',side:'en',id:3};B.board[11]={t:'N',side:'me',id:4};return 0})()`);
// powers: sooner with each level (first use and repeat)
const first=ng=>{setup(ng,'greek',2);return E('foePowerOn()&&foePowerOn().next');};
const f0=first(0),f1=first(1),f2=first(2);assert(f1===f0-1||f1===2,'L1 sooner');assert(f2<=f1&&f2>=2);
// charge fuse
for(const [ng,fuse] of [[0,3],[1,3],[2,2],[4,2]]){setup(ng,'medieval',2);E("B.fp={id:'bomb',next:0,uses:0}");E('B.board[27]={t:"R",side:"me",id:9}');E('foePowerTick()');assert.equal(E('B.bombs[0].at'),fuse,`fuse at NG+${ng}`);}
// hazards: more squares
for(const [ng,n] of [[0,3],[2,4],[3,5]]){setup(ng,'throne',2);assert.equal(E('hzOn().sq.length'),n,`hazards NG+${ng}`);}
// the dead rise sooner
setup(0,'throne',2);E('UNDEAD_BOSS[bossName(bossId())]=1');assert.equal(E('thrallDelay()'),3);setup(1,'throne',2);E('UNDEAD_BOSS[bossName(bossId())]=1');assert.equal(E('thrallDelay()'),2);
// second Elite trait from NG+3, different from the first, shown and in the Board key
setup(3,'medieval',3);const et=JSON.parse(E('JSON.stringify(eliteTrait())'));assert(et.id2&&et.id2!==et.id,'two different traits');
assert.equal((E('eliteChip()').match(/etrait/g)||[]).length,2);setup(2,'medieval',3);assert(!JSON.parse(E('JSON.stringify(eliteTrait())')).id2);
// the 3-rule limit still holds in New Game+ 3
const rows=JSON.parse(E(`(()=>{const rows=[];ACH.ngplus=3;for(const land of ['street','medieval','greek','fantasy','throne']){setPack(land);for(const C of CIRCUITS){ if(C.id==='ruler'||C.id==='dare')continue;
  for(let ante=1;ante<=4;ante++){ MATCH=null;newRun(C.id);RUN.land=land;RUN.gauntlet=false;RUN.ante=ante;RUN.blind=2;B={rv:403,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};B.board[60]={t:'K',side:'me',id:1};B.board[4]={t:'K',side:'en',id:2};
   let n=0;if(foePowerOn())n++;if(eliteTrait())n++;if(objOn())n++;if(hzOn()&&hzOn().sq.length)n++;if(undeadFoe())n++;rows.push(n);} } }ACH.ngplus=0;return JSON.stringify(rows)})()`));
assert(rows.every(n=>n<=3));
assert(src.includes('<p><b>New Game+</b> sharpens all of this'));
console.log('PASS: v403 New Game+ sharpens powers, charges, graves, hazards and Elites (second trait at NG+3), 3-rule limit holds, version.');
