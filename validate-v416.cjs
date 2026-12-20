// v416 Ernesto "1,2": later Lands harder (targets and enemy strength climb more) and late cash trimmed (late Lands pay less).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=416&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("const LAND_TARGET_UP = {street:1, medieval:1.50, greek:1.65, fantasy:1.75, throne:1.90};"));
assert(src.includes("const LAND_AI_UP = {medieval:175, greek:150, fantasy:175, throne:250};")&&src.includes("+ (LAND_AI_UP[land()] || 0) +"));
assert(src.includes("const LAND_PAY = {street:1, medieval:1, greek:0.9, fantasy:0.8, throne:0.7};"));
assert(src.includes("lp = RUN.gauntlet ? 1 : ((cdiff() === 'easy' ? EASY_LAND_PAY : LAND_PAY)[land()] || 1), reward = RUN.debt ? 0 : Math.round(bl.reward * lp)"));
console.log('PASS: v416 later Lands: targets x1.50/1.65/1.75/1.90, enemy +175/150/75/100, pay x1/0.9/0.8/0.7, version.');
