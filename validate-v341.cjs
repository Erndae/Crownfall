const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=341&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// the Crownless King's rise answers your mating move: it is your turn after it, and the save says so
const rise=src.slice(src.indexOf('async function crownlessRise(){'),src.indexOf('async function ckRiseRecap(){')>0?src.indexOf('// v212: refreshed during the cutscene'):undefined);
const i=rise.indexOf('B.enemyOwes = false;'),j=rise.indexOf('B.ckFinal = true;'),k=rise.indexOf('save();',j);
assert(i>0&&i<j&&k>j,'enemyOwes is cleared before the Final Phase is saved');
console.log('PASS: v341 after the Crownless King rises it is your move, also after a refresh (no free enemy move), version.');
