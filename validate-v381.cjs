// v381 Ernesto: with Safe Passage on (the enemy can't capture for 2 turns) the enemy must not strike your Armor either:
// no King strike (knocking the shield off) and no knockback of an Armored checker.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=381&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("desc:'The enemy can’t capture anything, or strike your Armor, on its next <b>2 turns</b>.'"));
const E=require('./test-support/game-runtime.cjs').testEval;
E("MATCH=null;setPack('street');newRun('downtown');RUN.ante=2;RUN.blind=1");
const r=JSON.parse(E(`(()=>{let seed=11;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);let avail=0,on=0,off=0;
  for(let n=0;n<400&&avail<30;n++){ const b=Array(64).fill(null); const back=['R','N','B','Q','K','B','N','R'];
    for(let c=0;c<8;c++){ if(rnd()<.6) b[ix(0,c)]={t:back[c],side:'en'}; if(rnd()<.6) b[ix(1,c)]={t:'P',side:'en'}; if(rnd()<.6) b[ix(7,c)]={t:back[c],side:'me'}; if(rnd()<.6) b[ix(6,c)]={t:'P',side:'me'}; }
    b[ix(0,4)]=null; b[ix(7,4)]={t:'K',side:'me'}; const kr=1+Math.floor(rnd()*2),kc=2+Math.floor(rnd()*4); b[ix(kr,kc)]={t:'K',side:'en'};
    const adj=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,c])=>[kr+a,kc+c]).filter(([a,c])=>a>=0&&a<8&&c>=0&&c<8);
    const [ar,ac]=adj[Math.floor(rnd()*adj.length)]; b[ix(ar,ac)]={t:['P','N','B','R','Q'][Math.floor(rnd()*5)],side:'me',sh:1+Math.floor(rnd()*2)};
    B={board:b,crates:[],ep:[],done:false}; if(inCheck(b,'en')||inCheck(b,'me')) continue;
    const sp=specialMoves('en').filter(m=>m.kb!=null); if(!sp.length) continue; avail++;
    const o={side:'en',rating:1600,march:false,sub:0,extra:specialMoves('en'),ref:CFAI.material(b),rng:()=>0.5,budgetMs:80};
    const a=CFAI.choose(b,o), c=CFAI.choose(b,{...o,noCap:true});
    if(a&&sp.some(m=>m.from===a.from&&m.to===a.to)) off++;
    if(c&&(sp.some(m=>m.from===c.from&&m.to===c.to)||b[c.to])) on++; }
  return JSON.stringify({avail,on,off});})()`));
assert(r.avail>=20&&r.off>=r.avail/2,`without the card the King strikes (${r.off}/${r.avail})`);
assert.equal(r.on,0,`with Safe Passage it never strikes or captures (${r.on}/${r.avail})`);
// your Armored piece gives check: with the card on, no knockback move is chosen
const k=JSON.parse(E(`(()=>{const b=Array(64).fill(null);b[ix(0,4)]={t:'K',side:'en'};b[ix(0,0)]={t:'R',side:'en'};b[ix(4,4)]={t:'R',side:'me',sh:2};b[ix(7,6)]={t:'K',side:'me'};
  B={board:b,crates:[],ep:[],done:false};const ex=specialMoves('en');const ck=ex.filter(m=>m.ckb!=null);
  const c=CFAI.choose(b,{side:'en',rating:1600,extra:ex,noCap:true,ref:CFAI.material(b),rng:()=>0.5,budgetMs:80});
  return JSON.stringify({ck:ck.length,hit:!!(c&&ck.some(m=>m.from===c.from&&m.to===c.to)),to:c&&c.to,rook:ix(4,4)})})()`));
assert(!k.hit&&k.to!==k.rook,'no knockback while the card is on: '+JSON.stringify(k));
console.log(`PASS: v381 Safe Passage also stops every hit on your Armor (pieces, King strike, knockback): the King struck ${r.off}/${r.avail} without it, 0 with it; no knockback of an Armored checker; card text; version.`);
