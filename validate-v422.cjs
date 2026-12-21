// v422 Ernesto: "The review needs to look like the actual game board showing shields and board traps. I think one of my pieces
// exploded and just landed at a random spot on the board." -> review snapshots keep Armor, hazards, Powder Charges and the blast
// (with arrows for thrown pieces); thrown pieces now land just outside the blast, away from it, not anywhere on the board.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=422&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const k of ["B.log.push({s: posKey(B.board), e, sh, hz, ch, x: x || null,","if(sn.sh && sn.sh[i] > 0) inner += `<span class=\"shd\">${sn.sh[i]}</span>`;","if(sn.hz && sn.hz.q.includes(i))","class=\"snap-arrows\"","{bl:{c, mv:plan.moves}}"]) assert(src.includes(k),k);
const far=JSON.parse(E(`(()=>{ const out=[]; for(let k=0;k<120;k++){ const b=Array(64).fill(null); b[60]={t:'K',side:'me'}; b[4]={t:'K',side:'en'};
  const c=27+(k%4)+8*((k>>2)%3); for(const d of [-9,-8,-7,-1,1,7,8,9]) if((k*7+d)%3) b[c+d]={t:['N','B','R','P'][k%4],side:k%2?'me':'en',id:c+d};
  B={board:b,crates:[]}; const p=blastPlan(b,c,'en'); if(!p) continue; for(const [f,t] of p.moves) out.push(Math.max(Math.abs(rc(t)[0]-rc(c)[0]),Math.abs(rc(t)[1]-rc(c)[1]))); }
  return JSON.stringify(out); })()`));
assert(far.length>100&&far.every(d=>d>=2)&&far.filter(d=>d===2).length/far.length>.9,'thrown pieces land just outside the blast: '+JSON.stringify(far.slice(0,20)));
console.log('PASS: v422 review shows Armor, hazards, Powder Charges and blasts with thrown-piece arrows; thrown pieces land just outside the blast, version.');
