// v442: a pinned piece can't strike Armor (the strike leaves the pin line) unless it strikes its own pinner; same in the enemy's search.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true,palette:()=>({})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=442&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const r=JSON.parse(E(`(()=>{ const out={}; const mk=()=>Array(64).fill(null);
  // your Knight on e2, pinned by their Rook on e8 to your King on e1: it can't strike the Armored Pawn on d4
  let b=mk(); b[60]={t:'K',side:'me',id:1}; b[52]={t:'N',side:'me',id:2}; b[4]={t:'R',side:'en',id:3}; b[35]={t:'P',side:'en',id:4,sh:2}; b[7]={t:'K',side:'en',id:5};
  B={board:b}; out.pinned=legalFor(b,52).includes(35);
  b[4]=null; out.free=legalFor(b,52).includes(35);
  // a Rook pinned by an Armored Rook on its own file may strike that pinner
  b=mk(); b[60]={t:'K',side:'me',id:1}; b[44]={t:'R',side:'me',id:2}; b[20]={t:'R',side:'en',id:3,sh:1}; b[7]={t:'K',side:'en',id:5}; B={board:b}; out.pinner=legalFor(b,44).includes(20);
  // the enemy: its Knight on e7 pinned by your Rook on e1 to its King on e8 never strikes your Armored Pawn on d5
  b=mk(); b[4]={t:'K',side:'en',id:1}; b[12]={t:'N',side:'en',id:2}; b[60]={t:'R',side:'me',id:3}; b[27]={t:'P',side:'me',id:4,sh:3}; b[63]={t:'K',side:'me',id:5}; B={board:b};
  out.enRule=legalFor(b,12).includes(27); const m=CFAI.choose(b,{rating:1600}); out.ai=m&&m.from===12&&m.to===27;
  return JSON.stringify(out); })()`));
assert.deepEqual(r,{pinned:false,free:true,pinner:true,enRule:false,ai:false});
console.log('PASS: v442 a pinned piece cannot strike Armor (unless it strikes its pinner), for you, the enemy rules and its search, version.');
