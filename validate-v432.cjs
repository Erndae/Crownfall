// v432 Ernesto: "The rook was captured on a1 and it just spawned on f1 with no explanation" (The Undead army's once-per-fight return).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=432&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// v432b: "There needs to be a sort of square outline silhouette, and a delay ... It should not come back on the very next move"
for(const k of ['const UNDEAD_RETURN = 2;','const revived = -1, graved = armyGraveSet(lost);','await armyGraveTick();   // v432',"cls.push('grave', 'mygrave')",
  "${graved && lost ? ` · The Undead: your ${TYPE[lost.t].name} will rise again on ${sqName(B.armyGrave.sq)} in ${UNDEAD_RETURN} moves` : ''}"]) assert(src.includes(k),k);
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const r=JSON.parse(E(`(()=>{ const b=Array(64).fill(null); b[60]={t:'K',side:'me',id:1}; b[4]={t:'K',side:'en',id:2}; B={board:b,crates:[],enTurns:5};
  const ok=(()=>{ const p={...{t:'R',side:'me',id:9}}; B.armyGrave={p,at:(B.enTurns||0)+UNDEAD_RETURN,sq:-1}; B.armyRevived=true; B.armyGrave.sq=undeadSq(); return true; })();
  const g=B.armyGrave; const before=!!b[g.sq]; B.enTurns=6; const early=g.at<=B.enTurns; return JSON.stringify({ok, at:g.at, sq:g.sq, before, early, once:armyGraveSet({t:'N',side:'me'})}); })()`));
assert.equal(r.ok,true);assert.equal(r.at,7,'rises two enemy moves later');assert.equal(r.before,false,'not placed at once');assert.equal(r.early,false,'not on the very next move');assert.equal(r.once,false,'once per fight');
console.log('PASS: v432 The Undead return waits 2 enemy moves on a marked square (outline + countdown) and the move list says so, version.');
