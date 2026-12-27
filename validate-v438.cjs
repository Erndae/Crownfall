// v438: preset builds online. Each build's army, Armor and levels; every power gives the same result on both phones
// (the guest's board is the host's turned around); a board that drifted is put back to the sender's.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=438&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const armies=JSON.parse(E(`JSON.stringify(Object.keys(OL_BUILDS).map(k=>{ const a=olArmyBoard(k,'iron'); const mine=a.b.filter(p=>p&&p.side==='me'); return [k, mine.length, mine.filter(p=>p.sh).map(p=>p.t).join(''), a.roster.length, a.b[60].t, a.b[4].t]; }))`));
assert.deepEqual(armies,[['iron',16,'Q',16,'K','K'],['cavalry',16,'NNNN',16,'K','K'],['storm',16,'PPPP',16,'K','K'],['twin',14,'',14,'K','K']]);   // (v451 balance; v472: Pawn Storm armors c-f Pawns)
// the same power, computed on the host (its own) and on the guest (the friend's), lands on the same squares
const run=E(`(async()=>{ const out=[];
  for(const pw of ['shield','blink','rally','call']){
    const a=olArmyBoard('iron','cavalry'); let b=a.b; b[52]=null; b[36]={t:'P',side:'me',id:900}; b[11]=null; b[27]={t:'P',side:'en',id:901};   // e4 / d5 style opening
    b[50]=null; b[34]={t:'Q',side:'me',id:902}; b[18]={t:'N',side:'en',id:903}; b[1]=null; b[59]=null;   // a Queen under attack
    const snap=bb=>bb.map(p=>p?(p.side[0])+p.t+(p.sh||0):'...').join('');
    MATCH={online:{role:'host'}}; B={board:b.map(p=>p&&{...p}),log:[],olPw:{me:{id:pw,n:2,next:3,uses:0},en:{id:pw,n:2,next:3,uses:0}},moveCount:0,cr:{me:{},en:{}}};
    await olPowerTick('me'); const h=B.board;
    const g=Array(64).fill(null); b.forEach((p,i)=>{ if(p) g[i^56]={...p,side:p.side==='me'?'en':'me'}; });
    MATCH={online:{role:'guest'}}; B={board:g,log:[],olPw:{me:{id:pw,n:2,next:3,uses:0},en:{id:pw,n:2,next:3,uses:0}},moveCount:0,cr:{me:{},en:{}}};
    await olPowerTick('en'); const gm=Array(64).fill(null); B.board.forEach((p,i)=>{ if(p) gm[i^56]={...p,side:p.side==='me'?'en':'me'}; });
    out.push([pw, snap(h)===snap(gm), snap(h)!==snap(b)]); }
  return JSON.stringify(out); })()`);
Promise.resolve(run).then(v=>{ for(const [pw,same,changed] of JSON.parse(v)){ assert(same,pw+': both phones agree'); assert(changed,pw+': the power did something'); }
  // a drifted board is put back to the sender's
  const f=E(`(()=>{ MATCH={online:{role:'host'}}; const a=olArmyBoard('iron','iron'); B={board:a.b,log:[],cr:{me:{},en:{}}}; const s=olSnap();
    const mir=Array(64).fill(null); B.board.forEach((p,i)=>{ if(p) mir[i^56]={...p,side:p.side==='me'?'en':'me'}; }); const sender=mir.map(p=>p?(p.side==='me'?'m':'e')+p.t+(p.sh||0):'...').join('');
    B.board[52]=null; B.board[36]={t:'P',side:'me',id:1}; B.board[59].sh=0; const n=olFix(sender); return JSON.stringify([n, olSnap()===s]); })()`);
  assert.deepEqual(JSON.parse(f),[3,true]);
  assert(src.includes("if(typeof mv.pre === 'string') olFix(mv.pre);"),'each move starts from the sender board');
  console.log('PASS: v438 online builds: four armies (Armor, levels), every power agrees on both phones, a drifted board is put back, version.');
});
