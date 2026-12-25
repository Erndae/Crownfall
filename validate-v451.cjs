// v451: quick reactions in a friend match, and several friend matches at once (one per friend), with the matches list
// telling whose move it is and an alert opening the match it was about.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=451&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(sw.includes("'./?match=' + encodeURIComponent(id)")&&sw.includes('postMessage({olMatch:id})'),'an alert opens its own match');
assert(src.includes("moves/rx_${O.role}_${O.rxN}"),'reactions ride in moves (the rules allow them)');
const r=JSON.parse(E(`(()=>{ const out={};
  out.rx=OL_RX.map(x=>x[1]);
  const mk=(id,uid,done)=>({RUN:{match:true},B:{done:!!done,board:[]},M:{online:{id,role:'host',n:0,out:[],oppUid:uid,roll:{first:'me'}},active:true,result:null}});
  localStorage.setItem(OL_KEY, JSON.stringify(mk('aaaa1','u1')));
  out.park=olPark(); out.slot=localStorage.getItem(OL_KEY); out.parked=Object.keys(olParked());
  const all=olParked(); all.bbbb2={s:mk('bbbb2','u2'),at:1}; all.cccc3={s:mk('cccc3','u3',1),at:1}; olParkSave(all);
  out.list=olMatches().map(g=>g.id).sort(); out.forU2=olMatchFor('u2').id; out.none=olMatchFor('u9')||null;
  olDropParked(); out.afterDrop=Object.keys(olParked()).sort();
  return JSON.stringify(out); })()`));
assert.deepEqual(r,{rx:['Nice move!','Oops','Good game','👑'],park:true,slot:null,parked:['aaaa1'],list:['aaaa1','bbbb2'],forU2:'bbbb2',none:null,afterDrop:['aaaa1','bbbb2']});
assert(src.includes('OL_AWAY_SLOW = 864e5'),'a friend who gets alerts has a day before you can claim the win');
console.log('PASS: v451 quick reactions, several matches (park, list, one per friend, finished ones drop off), alerts open the right match, version.');
// v451 build balance (from computer-vs-computer matches): Iron Guard's Queen only armored and 2 Shield Calls; Cavalry's Knights armored,
// Blink every 3 (4 times); Pawn Storm's Rally every 3 (4 times); Twin Queens with six Pawns.
{ const b=JSON.parse(E(`JSON.stringify({i:OL_BUILDS.iron.armor,c:OL_BUILDS.cavalry.armor,t:OL_BUILDS.twin.pawns,s:[OL_POW.shield.uses],bl:[OL_POW.blink.every,OL_POW.blink.uses],r:[OL_POW.rally.every,OL_POW.rally.uses],tip:OL_POW.blink.tip.slice(0,30)})`));
  assert.deepEqual(b,{i:{Q:1},c:{N:1},t:'01111110',s:[2],bl:[3,4],r:[3,4],tip:'Every 3 of its moves (4 times)'}); console.log('PASS: v451 build balance values.'); }
