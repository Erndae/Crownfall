// v463: the v462 note on the Final Stand line had swallowed the rest of that line (the stand itself), so tapping Final Stand
// would have frozen the fight. Fixed, checked in a live two-phone match (both boards identical after the stand).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=463&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const line=src.split('\n').find(l=>l.includes("B.olOut = {fs:1, pre:olSnap()"));
const code=line.replace(/\/\*[\s\S]*?\*\//g,'').split('//')[0];
for(const part of ["await runFinalStand('me', fs);","B.moveCount = (B.moveCount || 0) + 1;","await enemyPhase(fs.to);"]) assert(code.includes(part),'the stand runs: '+part);
// no recent note anywhere swallows code after it
for(const l of src.split('\n')){ const m=l.match(/\/\/\s*\(?v4[4-6]\d.*$/); if(!m) continue; const tail=m[0]; assert(!/\bawait |save\(\);|drawBoard\(\);/.test(tail),'code hidden after a note: '+tail.slice(0,80)); }
console.log('PASS: v463 Final Stand runs again (no code hidden behind notes).');
// (and: running out of lives sends you to a checkpoint, so the screen says "Out of lives", not "The run has fallen")
assert(!src.includes("'The run has fallen'")&&src.split("'Out of lives'").length===3); console.log('PASS: v463 out-of-lives wording.');
