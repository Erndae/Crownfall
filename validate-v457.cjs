// v457: Backup (Twin Queens) puts its two Pawns where they help: never walling in your own pieces or your King, never hanging,
// preferring empty files and guarding attacked pieces. Both phones pick the same squares (the choice mirrors exactly).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=457&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const r=JSON.parse(E(`(()=>{ const out={};
  const P=(t,side)=>({t,side,id:Math.random(),sh:0});
  // Twin Queens after a few moves: d- and e-Pawns gone forward, Bishop on c1 and Queen on d1 looking up the board
  const b=Array(64).fill(null); 'RNBQKQNR'.split('').forEach((t,f)=>{ b[56+f]=P(t,'me'); b[f]=P(t,'en'); });
  [1,2,5,6].forEach(f=>b[48+f]=P('P','me')); b[36]=P('P','me'); b[35]=P('P','me'); for(let f=0;f<8;f++) b[8+f]=P('P','en');
  B={board:b}; out.cramped=olBackupSquare(b,'me');   // every empty square would box something in: it waits
  // developed: Queens out, Bishop out, Knights out
  b[59]=null; b[61]=null; b[58]=null; b[57]=null; b[62]=null; b[45]={t:'N',side:'me',id:91,sh:0}; b[42]={t:'N',side:'me',id:92,sh:0}; b[37]={t:'Q',side:'me',id:93,sh:0}; b[34]={t:'Q',side:'me',id:94,sh:0}; b[44]={t:'B',side:'me',id:95,sh:0};
  out.first=olBackupSquare(b,'me');
  const before=JSON.stringify(b.map(q=>q&&q.t)); out.untouched=before===JSON.stringify(b.map(q=>q&&q.t));
  // the d2/e2 squares would wall in the c1 Bishop / the Queens: they must not be chosen
  out.notBlocking=![51,52].includes(out.first);
  // mirror: the other phone sees the same position from the other side and must pick the mirrored square
  const mb=Array(64).fill(null); b.forEach((q,i)=>{ if(q) mb[i^56]={...q,side:q.side==='me'?'en':'me'}; }); B={board:mb};
  out.mirror=olBackupSquare(mb,'en')===(out.first<0?-1:out.first^56);
  return JSON.stringify(out); })()`));
assert.equal(r.cramped,-1,'waits instead of walling pieces in'); assert(r.first>=40&&r.first<56,'a square on your 2nd or 3rd row'); assert(r.notBlocking,'not in front of the Bishop and Queens'); assert(r.mirror,'both phones agree');
assert(src.includes("if(trapped) continue;")&&src.includes("if(k1 < k0 && k1 <= 1) continue;"));
console.log('PASS: v457 Backup places its Pawns without walling in your pieces, and both phones agree.');
{ const r2=JSON.parse(E(`(()=>{ let bad=0, n=0; let sd=7; const rnd=()=>((sd=(sd*1103515245+12345)>>>0)%1000)/1000;
  for(let g=0; g<60; g++){ const b=Array(64).fill(null); const put=(t,side)=>{ for(let k=0;k<50;k++){ const i=Math.floor(rnd()*64); if(!b[i]){ b[i]={t,side,id:g*100+k,sh:0}; return; } } };
    b[60]={t:'K',side:'me',id:1,sh:0}; b[4]={t:'K',side:'en',id:2,sh:0};
    ['Q','R','B','N','P','P','P'].forEach(t=>{ if(rnd()<.7) put(t,'me'); if(rnd()<.7) put(t,'en'); });
    for(let f=0;f<8;f++){ if(b[48+f]&&b[48+f].t==='P'&&rnd()<.5) b[48+f]=null; }
    if(inCheck(b,'me')||inCheck(b,'en')) continue; n++;
    B={board:b}; const a=olBackupSquare(b,'me');
    const mb=Array(64).fill(null); b.forEach((q,i)=>{ if(q) mb[i^56]={...q,side:q.side==='me'?'en':'me'}; }); B={board:mb};
    const c=olBackupSquare(mb,'en'); if((a<0?-1:a^56)!==c) bad++; }
  return JSON.stringify({bad,n}); })()`));
  assert(r2.n>20); assert.equal(r2.bad,0,'both phones agree on every position'); console.log('PASS: v457 mirror agreement on', r2.n, 'random positions.'); }
