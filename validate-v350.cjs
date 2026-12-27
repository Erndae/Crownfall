const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=350&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// achievements wait for the win banner and big scenes to close, and come one at a time
assert(src.includes("const ACH_WAIT = '.vict,.ckrise,.ending,.landintro,.carrive,.lwalk,.endhold,.vicm';"));
assert(src.includes("if(document.querySelector(ACH_WAIT) || (achShow.hold && Date.now() - achShow.hold < 12000)){ achShow.t = setTimeout(() => { achShow.t = 0; achShow(); }, 400); return; }"));
assert(src.includes("if(achShow.t || document.querySelector('.achtoast:not(.out)') || !achShow.q.length) return;"));
assert(src.includes("setTimeout(() => { el.remove(); achShow(); }, 500);"),'the next one follows when one closes');
assert(src.includes("  achShow.q.push(a); achShow();\n  if(!a.hidden) try{ olFeed("));
assert(src.includes('achShow.hold = Date.now();   // v350')&&src.includes('  achShow.hold = 0;\n'));
console.log('PASS: v350 achievement pop-ups wait for the win banner and big scenes, one at a time; version.');
