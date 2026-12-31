// v496: the Big Leagues (8 more rivals, unlocked by Kevin, with starting Armor), rematches, builds beaten per rival,
// rival pictures as rewards, ladder progress in Stats and Rankings, and the achievements for all of it.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=496);
const o=JSON.parse(E(`JSON.stringify({n:RIVALS.length, l2:RIVALS.filter(R=>R.L===2).map(R=>[R.id,R.arm,R.build,R.r]), firstL2:RIVALS.findIndex(R=>R.L===2), kev:RIVALS.findIndex(R=>R.id==='kevin'),
  re:RIVALS.every(R=>R.rehi&&R.rehi.length&&R.relose&&R.relose.length), achs:RIVAL_ACHS.map(a=>a.id), ids:ACHS.map(a=>a.id),
  pic:olPicHTML({k:'rival',v:'penny'}), badPic:olPicHTML({k:'rival',v:'nobody'}),
  cnt:(()=>{ const st={beat:{penny:1},tries:{},builds:{penny:{iron:1,cavalry:1,storm:1,twin:1}},re:{penny:1}}; return [rivalCounts(st), rivalAllB(st,RIVALS[0])]; })(),
  locked:rivalOpen({beat:{},tries:{},builds:{},re:{}}, RIVALS.findIndex(R=>R.L===2)), open:rivalOpen({beat:{kevin:1}}, RIVALS.findIndex(R=>R.L===2)) })`));
assert.equal(o.n,16); assert.equal(o.l2.length,8); assert.equal(o.firstL2,o.kev+1,'the Big Leagues start right after Kevin');
assert(o.l2.every(([,arm,b])=>arm&&['iron','cavalry','storm','twin'].includes(b)),'every Big Leagues rival has Armor and a real build');
assert.equal(new Set(o.l2.map(x=>x[2])).size,4,'all four builds appear'); assert(o.l2.every((x,i)=>!i||x[3]>o.l2[i-1][3]));
assert(o.re,'every rival has rematch lines');
for(const id of ['rv_l2first','rv_l2all','rv_re1','rv_re2']) assert(o.achs.includes(id),id);
assert(o.achs.filter(a=>/^rvb_/.test(a)).length===16||['rv_ew4','rv_ew8','rv_ew16'].every(a=>o.achs.includes(a)),'all-four-builds achievements (v499: one tiered Every Way)'); assert(o.achs.every(a=>o.ids.includes(a)));
assert(/olpfp rival/.test(o.pic)&&/olpfp king/.test(o.badPic),'rival pictures, unknown ones fall back to the King');
assert.equal(o.cnt[0].beat,1); assert.equal(o.cnt[0].sets,1); assert.equal(o.cnt[0].re,1); assert(o.cnt[1]);
assert(!o.locked&&o.open,'Big Leagues locked until Kevin');
assert(src.includes("olReq(`/users/${OL.uid}/ladder`, 'PUT'")&&src.includes("olReq(`/users/${uid}/ladder`, 'GET')"),'ladder progress shared for Rankings');
assert(/daily\|rivals\)\)\$/.test(src),'still kept in save codes');
console.log('PASS: v496 Big Leagues (locked until Kevin, Armor), rematches, builds per rival, rival pictures, Stats/Rankings, rival achievements.');
