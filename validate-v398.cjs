// v398 (1) at most 3 new rules a fight: an undead foe's power IS raising the dead; (2) enemy tags: "+N" and tap to list; (4) old saves keep their rules.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=398&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// (1) every campaign fight: no more than 3 of power, trait, goal, hazard, undead
const rows=JSON.parse(E(`(()=>{const rows=[];for(const land of ['street','medieval','greek','fantasy','throne']){setPack(land);for(const C of CIRCUITS){ if(C.id==='ruler'||C.id==='dare')continue;
  for(let ante=1;ante<=4;ante++){ MATCH=null;newRun(C.id);RUN.land=land;RUN.gauntlet=false;RUN.ante=ante;RUN.blind=2;
   B={rv:398,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};B.board[60]={t:'K',side:'me',id:1};B.board[4]={t:'K',side:'en',id:2};B.board[0]={t:'R',side:'en',id:3};
   let n=0;if(foePowerOn())n++;if(eliteTrait())n++;if(objOn())n++;if(hzOn()&&hzOn().sq.length)n++;if(undeadFoe())n++;
   if(undeadFoe()&&foePowerOn())n=99;rows.push([land,C.id,ante,n]);} } }return JSON.stringify(rows)})()`));
assert(rows.length>=80);for(const r of rows) assert(r[3]<=3,'too many rules: '+r.join(' '));
// (2) tags
assert(src.includes('function fitChips(){')&&src.includes("try{ requestAnimationFrame(fitChips); }catch(e){}   // v398"));
assert(css.includes('.pblind .ochips .omore{order:-3;')&&css.includes('.pblind .ochips .fpow:not(.etrait){order:-2}'));
// (4) a fight saved before v398 (no B.rv) gets none of the newer rules when resumed
E(`(()=>{MATCH=null;setPack('throne');newRun('rooftop');RUN.land='throne';RUN.gauntlet=false;RUN.ante=3;RUN.blind=2;
  B={board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:9,crates:[]};B.board[60]={t:'K',side:'me',id:1};B.board[4]={t:'K',side:'en',id:2};B.board[3]={t:'Q',side:'en',id:3};return 0})()`);
assert.equal(E('foePowerOn()'),null);assert.equal(E('eliteTrait()'),null);assert.equal(E('objOn()'),null);assert.equal(E('hzOn()'),null);assert.equal(E('undeadFoe()'),0);
assert.equal(E('B.board[3].sh||0'),0,'no Ironclad Armor appears mid-fight');
// …but one saved mid-fight on v386–v397 keeps what it already had
E("B.fp={id:'shield',next:12,uses:1}");assert.equal(E('foePowerOn().id'),'shield');
assert(src.includes('B = {rv:gentleStart() ? 0 : 398, board: deploy(RUN.roster)'));   // v412: a new player's first circuit starts without the newer rules
console.log('PASS: v398 at most 3 new rules a fight, enemy tags "+N" with tap-to-list (power countdown first), old saves keep their rules; version.');
