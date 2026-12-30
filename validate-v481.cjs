// v481: Daily puzzle: after a miss the position stays, with Try again or Show their escape (one reply that gets them out,
// animated, with a one-sentence reason). After a solve, Replay solution plays all three moves again.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=481&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('id="dpesc">Show their escape</button>')&&src.includes('id="dpagain">Try again</button>')&&src.includes('id="dpreplay">Replay solution</button>'));
// over many puzzles and misses: the escape is legal, really escapes, and every "left X unguarded" claim is true
const r=JSON.parse(E(`(()=>{ const out={n:0, real:0, claims:0, bad:[], kinds:{}};
  for(let d=0; d<170; d++){ const P=dailyPuzzle(dayKey(new Date(2027,0,1+d))); if(P.kind!=='m2') continue; const w=new Set(CFAI.mateMoves(P.b,'me',2).map(x=>x[0]*64+x[1]));
    const misses=CFAI.legalGame(P.b,'me').filter(x=>!w.has(x[0]*64+x[1])).slice(0,3);
    for(const mv of misses){ const a=CFAI.makeGame(P.b,mv[0],mv[1]).b; const e=dailyEscape(P.b,a,mv,0); if(!e) continue; out.n++;
      const leg=CFAI.legalGame(a,'en').some(x=>x[0]===e.from&&x[1]===e.to); if(!leg) out.bad.push('illegal '+d);
      const after=CFAI.makeGame(a,e.from,e.to).b; if(!CFAI.mateMoves(after,'me',1).length) out.real++;
      const k=e.why.split(' ').slice(0,3).join(' '); out.kinds[k]=(out.kinds[k]||0)+1;
      const m=e.why.match(/left ([a-h][1-8]) unguarded/); if(m){ out.claims++; const sq=(8-+m[1][1])*8+'abcdefgh'.indexOf(m[1][0]);
        if(!attacksOn(P.b,'me').includes(sq)||attacksOn(a,'me').includes(sq)||e.to!==sq) out.bad.push('claim '+d+' '+e.why); } } }
  return JSON.stringify(out); })()`));
assert.equal(r.bad.length,0,r.bad.join('\n')); assert(r.n>200,'checked '+r.n); assert.equal(r.real,r.n,'every escape shown really gets them out');
assert(r.claims>10,'the "left it unguarded" reason comes up: '+r.claims);
console.log('PASS: v481 escapes shown for',r.n,'misses, all real;',r.claims,'"left it unguarded" reasons all true.');
