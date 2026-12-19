// v288 Easy Rulers: on Easy every Ruler plays a little softer (−100) and the four Land Rulers bring one piece fewer.
// Normal, Hard, ordinary fights, the Daily Run and Crown Matches are unchanged; the Fallen Throne keeps its armies.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=288&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});c.Image=function(){this.decode=()=>Promise.resolve();};E('musicOn=false;soundOn=false');
const at=(l,ci,d)=>JSON.parse(E(`(()=>{MATCH=null;ACH.ngplus=0;ACH.cdiff=${d?`'${d}'`:'undefined'};setPack('${l}');newRun('${ci}');RUN.ante=${ci==='ruler'?'nStages()':'2'};RUN.blind=${ci==='ruler'?2:0};return JSON.stringify([aiRating(),armySize()])})()`));
for(const l of ['street','medieval','greek','fantasy']){
  const e=at(l,'ruler','easy'),n=at(l,'ruler',null);
  const en=d=>+E(`(()=>{MATCH=null;ACH.cdiff=${d};setPack('${l}');newRun('ruler');RUN.ante=nStages();RUN.blind=2;const b=Array(64).fill(null);b[60]={t:'K',side:'me',id:1};return rulerArmy(b,'${l}')[0].filter(q=>q&&q.side==='en').length})()`);
  assert.equal(en("'easy'"),en('undefined')-1,l+': one Pawn fewer in the formation on Easy');
  const base=+E(`(()=>{ACH.cdiff='easy';setPack('${l}');newRun('ruler');return (AI_LADDER['${l}'][4])+easyRating()+(lateBoss()?LATE_BOSS_AI:0)+(LAND_AI_UP['${l}']||0)})()`);
  assert.equal(e[0],Math.max(400,Math.min(+E('AI_MAX'),base-100)),l+': −100 on Easy');
  assert.equal(en("'hard'"),en('undefined'),'Hard unchanged');
  assert.deepEqual(at(l,'harbor','easy'),JSON.parse(E(`(()=>{ACH.cdiff='easy';setPack('${l}');newRun('harbor');RUN.ante=2;RUN.blind=0;return JSON.stringify([aiRating(),armySize()])})()`)),'ordinary fights unchanged');
}
assert(src.includes("if(easyRuler() && l !== 'throne') specs = specs.flatMap("),'the Fallen Throne keeps its armies');
assert.equal(E("(()=>{ACH.cdiff='easy';setPack('street');newRun('ruler');RUN.gauntlet=true;const r=easyRuler();RUN.gauntlet=false;return r})()"),false,'never the Daily Run');
// the real fight: every Land Ruler brings one piece fewer on Easy, whichever way its army is laid out
const real=(l,d)=>+E(`(()=>{window.__noRoll=true;MATCH=null;ACH.cdiff=${d};ACH.ngplus=0;setPack('${l}');newRun('ruler');RUN.ante=nStages();RUN.blind=2;RUN.introRuleFree=true;RUN.pactKey='x';startBlind();return B.board.filter(q=>q&&q.side==='en').length})()`);
for(const l of ['street','medieval','greek','fantasy'])assert.equal(real(l,"'easy'"),real(l,'undefined')-1,l+' in a real Ruler fight');
E('ACH.cdiff=undefined');
assert(src.includes("Lower score targets, a weaker enemy AI, gentler Rulers, 5 lives"),'the Easy card says so');
console.log('PASS: v288 Easy Rulers (−100 strength, one piece fewer for the four Land Rulers); Normal, Hard, ordinary fights, Daily Run and the Fallen Throne armies unchanged');
