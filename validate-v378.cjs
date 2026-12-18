const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=378&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const E=require('./test-support/game-runtime.cjs').testEval;
E("MATCH=null;setPack('street');newRun('downtown');RUN.ante=2;RUN.blind=1");
// Ernesto: the enemy King should knock the shield off an Armored piece whenever it safely can (an undefended piece next to it)
assert(src.includes("out.push({from:i, to:t, kb, bonus:KING_STRIKE_BONUS});")&&src.includes("const KING_STRIKE_BONUS = 150;"));
assert(src.includes("res.push([m, v + rb + rb2]); if(v + rb + rb2 > best) best = v + rb + rb2; }"));   // v392 adds rb2
// busy positions: your Armored piece next to the enemy King, undefended. It strikes far more often than before (18 of 60 at v377)
const r=JSON.parse(E(`(()=>{let seed=11;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);let avail=0,struck=0;
  for(let n=0;n<400&&avail<40;n++){ const b=Array(64).fill(null); const back=['R','N','B','Q','K','B','N','R'];
    for(let c=0;c<8;c++){ if(rnd()<.6) b[ix(0,c)]={t:back[c],side:'en'}; if(rnd()<.6) b[ix(1,c)]={t:'P',side:'en'}; if(rnd()<.6) b[ix(7,c)]={t:back[c],side:'me'}; if(rnd()<.6) b[ix(6,c)]={t:'P',side:'me'}; }
    b[ix(0,4)]=null; b[ix(7,4)]={t:'K',side:'me'}; const kr=1+Math.floor(rnd()*2),kc=2+Math.floor(rnd()*4); b[ix(kr,kc)]={t:'K',side:'en'};
    const adj=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,c])=>[kr+a,kc+c]).filter(([a,c])=>a>=0&&a<8&&c>=0&&c<8);
    const [ar,ac]=adj[Math.floor(rnd()*adj.length)]; b[ix(ar,ac)]={t:['P','N','B','R','Q'][Math.floor(rnd()*5)],side:'me',sh:1+Math.floor(rnd()*2)};
    B={board:b,crates:[],ep:[],done:false}; if(inCheck(b,'en')||inCheck(b,'me')) continue;
    const sp=specialMoves('en').filter(m=>m.kb!=null); if(!sp.length) continue; avail++;
    const c=CFAI.choose(b,{side:'en',rating:1600,march:false,sub:0,extra:specialMoves('en'),ref:CFAI.material(b),rng:()=>0.5,budgetMs:120});
    if(c&&sp.some(m=>m.from===c.from&&m.to===c.to)) struck++; }
  return JSON.stringify({avail,struck});})()`));
assert(r.avail>=30&&r.struck/r.avail>=0.5,`the King strikes in most of these (${r.struck}/${r.avail})`);
// never when the piece is defended (v359)
const d=JSON.parse(E(`(()=>{const b=Array(64).fill(null);b[ix(0,4)]={t:'K',side:'en'};b[ix(1,4)]={t:'R',side:'me',sh:2};b[ix(7,4)]={t:'K',side:'me'};b[ix(1,0)]={t:'P',side:'en'};b[ix(4,1)]={t:'B',side:'me'};B={board:b,crates:[],ep:[],done:false};
  const c=CFAI.choose(b,{side:'en',rating:1600,extra:specialMoves('en'),ref:CFAI.material(b),rng:()=>0.5,budgetMs:150});return JSON.stringify({sp:specialMoves('en').filter(m=>m.kb!=null).length,to:c.to,rook:ix(1,4)})})()`));
assert.equal(d.sp,0); assert.notEqual(d.to,d.rook,'no strike on a defended piece');
console.log(`PASS: v378 the enemy King knocks the shield off an undefended Armored piece next to it when it safely can (${r.struck}/${r.avail} busy positions); never a defended one; version.`);
