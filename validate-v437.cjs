// v437: Play a friend. An online Crown Match by link: moves are mirrored between the two phones (square ^ 56),
// sent in order from a saved queue, the database stream is merged correctly, and the end of the match is shared.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=437&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("plan = olOn() ? await olPlan() : attempt ? enemyFallback(sub, H().bad) : enemyPlan(sub);"),'the enemy move is your friend\'s');
assert(src.includes("if(olOn()) B.olOut = {f:from, t:to, pt:pt || null"),'your move is recorded');
assert(src.includes('id="olb"'),'title row');
// the stream: a root put, a child put, a patch and a delete
const m=E(`(()=>{ OL.m=null; olApply('put','/',{host:'a',moves:{m0:{by:'host',f:52,t:36}}}); olApply('put','/guest','b'); olApply('put','/moves/m1',{by:'guest',f:12,t:28}); olApply('patch','/',{end:{by:'host'}}); olApply('put','/end',null); return JSON.stringify(OL.m); })()`);
assert.deepEqual(JSON.parse(m),{host:'a',moves:{m0:{by:'host',f:52,t:36},m1:{by:'guest',f:12,t:28}},guest:'b'});
// your move goes into the queue with the next index; your friend's comes back mirrored, in order
const q=E(`(()=>{ MATCH={online:{id:'x',role:'host',n:0,out:[]}}; B={board:Array(64).fill(null),score:120,olOut:{f:52,t:36,pt:null}}; olCommitOut(); return JSON.stringify(MATCH.online); })()`);
assert.deepEqual(JSON.parse(q),{id:'x',role:'host',n:1,out:[{k:'m0',v:{f:52,t:36,by:'host',sc:120,at:{'.sv':'timestamp'}}}]});
const p=E(`(async()=>{ OL.mid='x'; OL.m={moves:{m0:{by:'host',f:52,t:36},m1:{by:'guest',f:12,t:28,sc:40}}}; const r=await olPlan(); return JSON.stringify([r, MATCH.online.n, MATCH.online.oppSc]); })()`);
Promise.resolve(p).then(v=>{ const [r,n,sc]=JSON.parse(v);
  assert.equal(r.from,12^56); assert.equal(r.to,28^56); assert.equal(r.ol,1); assert.equal(n,2); assert.equal(sc,40);
  // a promotion keeps your friend's pick; a Final Stand comes through as one
  return E(`(async()=>{ OL.m.moves.m2={by:'guest',f:12,t:4,pt:'N'}; OL.m.moves.m3={by:'guest',fs:1}; const a=await olPlan(), b=await olPlan(); return JSON.stringify([a.pt,b.fs]); })()`);
}).then(v=>{ assert.deepEqual(JSON.parse(v),['N',1]);
  // your friend's end: their checkmate is your Checkmated, their concession is your win
  const e=E(`(()=>{ const out=[]; const me=matchEnd; matchEnd=(w,h,r)=>out.push([w,h,!!r]); try{ busy=true; olRemoteEnd({by:'guest',loser:'host',how:'CHECKMATE'}); olRemoteEnd({by:'guest',loser:'guest',how:'CONCEDED'}); }finally{ matchEnd=me; } return JSON.stringify(out); })()`);
  assert.deepEqual(JSON.parse(e),[[false,'MATED',true],[true,'CONCEDED',true]]);
  // the guest sees the host's dice turned around
  assert(src.includes("olBegin(id, 'guest', {first:r.first === 'me' ? 'en' : 'me', me:r.en, en:r.me"));
  console.log('PASS: v437 Play a friend: stream merge, send queue, mirrored moves in order, promotion and Final Stand, shared end, version.');
});
