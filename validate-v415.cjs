// v415 Ernesto "3,4": a Tough option for Practice, and the retired Rock, Paper, Scissors code removed.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=415&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const gone of ['RPS_SVG','RPS_CREST','rpsOpp','function rollDo','.rpsl .rpsb','.rpsrev{','Pick Rock, Paper, or Scissors']) assert(!src.includes(gone),'removed: '+gone);
assert(src.includes("const PRAC_RATING = {gentle:900, tough:1450};"));
assert(src.includes("MATCH = {v:1, practice:L.id, tough:pracTough(),"));
assert(src.includes("B.ai = {rating:PRAC_RATING[MATCH.tough ? 'tough' : 'gentle'],"));
assert(src.includes('data-lvl="0"')&&src.includes('data-lvl="1"')&&src.includes("localStorage.setItem('crownfall-prac-tough', b.dataset.lvl)"));
assert(src.includes("if(MATCH.tough){ ACH.pracTough = ACH.pracTough || {}; ACH.pracTough[MATCH.practice] = 1; }"));
console.log('PASS: v415 Practice Gentle/Tough (900/1450, remembered, tough wins marked), Rock, Paper, Scissors code removed, version.');
