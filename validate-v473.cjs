// v473: Twin Queens balance. Its Backup now comes twice (from its 5th move, then 6 moves later), two Pawns each time.
// Sims before: Twin Queens won 44% (lost about 2 in 3 to Cavalry and Pawn Storm); after: 49%.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=473&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert.equal(E("JSON.stringify([OL_POW.call.first,OL_POW.call.every,OL_POW.call.uses])"),'[5,6,2]');
assert.match(E('OL_POW.call.tip'),/^Twice, from its 5th move and again 6 moves later/);
assert.equal(E("OL_BUILDS.twin.pow"),'call');
console.log('PASS: v473 Twin Queens Backup comes twice.');
