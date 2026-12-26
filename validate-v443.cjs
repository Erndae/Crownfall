// v443: rematch from the result screen (offer through the old match, either side may start, both at once resolves to the host's);
// your friend's check-ins ("seen") give an away timer and Claim the win at 5 minutes; "your move" alerts; tapping one opens the game.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true,palette:()=>({})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=443&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('id="olrm">Rematch</button>'));   // (v454: gold unless Share your win leads)
assert(src.includes("await olReq(`${rm.id}/moves/rm_${rm.role}`, 'PUT', {by:rm.role, id})"),'the offer rides on the old match');
assert(src.includes("if(o && o.id && o.id !== id && rm.role === 'guest' && !done){ close(true); olJoin(o.id, true); }"),'both at once: the guest joins the host\'s');
assert(sw.includes("addEventListener('notificationclick'"));
const r=JSON.parse(E(`(()=>{ const out=[]; const st=()=>{ const x=olAwayState(); return x?(x.can?'claim':'warn'):'none'; };
  MATCH={online:{role:'host',id:'x'}}; OL.m={seen:{guest:Date.now()-150e3}}; OL.wait=()=>{}; OL.skew=0; OL.waitAt=Date.now()-90e3; out.push(st());
  OL.m.seen.guest=Date.now()-6*60e3; out.push(st());
  OL.m.seen.guest=Date.now()-5e3; out.push(st());
  OL.m.seen.guest=Date.now()-6*60e3; OL.waitAt=Date.now()-10e3; out.push(st());   // waited under a minute
  OL.m.seen={}; OL.waitAt=Date.now()-600e3; out.push(st());   // an older game with no check-ins
  OL.wait=null; return JSON.stringify(out); })()`));
assert.deepEqual(r,['warn','claim','none','none','none']);
console.log('PASS: v443 rematch offer (either side, both at once), away timer and Claim the win at 5 min, turn alerts, version.');
