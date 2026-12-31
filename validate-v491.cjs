// v491: Rivals ladder. Eight joke opponents from 600 to 2000, each on a real friend-match build, unlocked in order,
// kept in save codes, with three achievements. Their lines are jokes, never advice.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=491&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const a=src.indexOf('const RIVALS = ['),b=src.indexOf('function rivalsState');
const builds=Object.keys(eval('('+src.slice(src.indexOf('const OL_BUILDS = {')+18,src.indexOf('const OL_POW')).trim().replace(/;$/,'')+')'));
const RIVALS=eval(src.slice(a+15,src.indexOf('const RIVAL_LADDERS')>0&&src.indexOf('const RIVAL_LADDERS')<b?src.indexOf('const RIVAL_LADDERS'):b).trim().replace(/;$/,''));
assert(RIVALS.length>=8); assert.equal(new Set(RIVALS.map(r=>r.id)).size,RIVALS.length);
for(let i=0;i<RIVALS.length;i++){ const R=RIVALS[i]; assert(builds.includes(R.build),R.id); if(i) assert(R.r>RIVALS[i-1].r);
  for(const k of ['hi','hit','cap','chk','win','lose','rehi','relose'].filter(k=>k in R||!/^re/.test(k))){ assert(R[k]&&R[k].length,R.id+' '+k); for(const l of R[k]) assert(!/\b(try|should|tip|remember to|protect your|watch out|careful)\b/i.test(l),l); } }
assert.equal(RIVALS[7].id,'kevin');
assert(/daily\|rivals\)\)\$/.test(src),'rivals kept in save codes');
for(const id of ['rv_first','rv_half','rv_all']) assert(src.includes(`{id:'${id}'`));
assert(src.includes("id=\"rivalsb\""),"Rivals is on the main menu");   // v498: only there
assert(!/stag\.webp/.test(src.slice(a,b)));
console.log('PASS: v491 Rivals ladder: 8 rivals in order, real builds, joke lines, saved, achievements.');
