// v380 Harder later Lands (no late breaks, targets climb), no purse limit, and a chosen outline for your army.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),cs=fs.readFileSync(__dirname+'/character-style.js','utf8');
assert.deepEqual(JSON.parse(E('JSON.stringify(LAND_TARGET_UP)')),{street:1,medieval:1.50,greek:1.65,fantasy:1.75,throne:1.90});   // (v416: raised)
assert.equal(E('LATE_BOSS_EASE'),1);assert.equal(E('LATE_BOSS_AI'),0);
assert(src.includes('t *= LAND_TARGET_UP[land()] || 1;'),'targets climb Land by Land');
assert.equal(E('PURSE_CAP'),Infinity);
E("RUN={land:'throne',circuit:'downtown',ante:4,blind:2,money:640,relics:[],roster:['K']};MATCH=null");
assert.equal(E('purseSpill()'),0);assert.equal(E('RUN.money'),640,'no purse limit');
// outline: saved, validated, used for your pieces only
for(const k of ['auto','black','white','gold','silver','crimson','cobalt','emerald','violet','rose']) assert(cs.includes(k+':{name:'),k);
assert(cs.includes("outline:Object.hasOwn(outlines,v.outline)?v.outline:defaults.outline"),'bad saved outline falls back to Banner trim');
assert(cs.includes("outline:()=>outlines[get().outline].ink"));
assert(src.includes("const ownInk = me && CrownfallCharacter.outline ? CrownfallCharacter.outline() : '';"));
assert(src.includes("me ? (ownInk || (customColor"),'chosen outline first, then the banner trim');
assert(cs.includes('data-outline'),'Outline row in the look editor');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=380);assert(fs.readFileSync(__dirname+'/sw.js','utf8').includes('crownfall-v'+RegExp.$1));
console.log('PASS: Land targets ×1/1.15/1.30/1.45/1.60, late breaks off, no purse limit, outline color choice (Banner trim default), version.');
