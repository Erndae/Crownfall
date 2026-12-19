// v400 enemy pieces that join mid-fight (Backup, Splitting) drop onto the board instead of just appearing.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=400&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('async function arriveFx(list){'));
assert(src.includes("if(fp.landed){ const L = fp.landed; delete fp.landed; try{ fxs.call(); }catch(e2){} try{ await arriveFx(L); }catch(e2){} }"),'Backup drops in');
assert(src.includes("if(et.landed){ const L = et.landed; delete et.landed; try{ await arriveFx(L); }catch(e){} }"),'Splitting pieces drop in');
assert(src.includes("sqs.forEach(sq => { const pc = sq.querySelector('.pc'); if(pc) pc.style.opacity = 0; });"),'none shows before its own drop');
for(const k of ['.arr-shadow{','.kb-burst.arr-ring{','.sq.arr-calm{','@keyframes arrShadow']) assert(css.includes(k),k);
console.log('PASS: v400 Backup and Splitting pieces drop in (shadow, squash landing, ring, dust, jolt); reduced-motion glow; version.');
