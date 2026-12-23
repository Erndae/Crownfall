// v432 Ernesto: "The rook was captured on a1 and it just spawned on f1 with no explanation" (The Undead army's once-per-fight return).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=432&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("${revived >= 0 && lost ? ` · The Undead: your ${TYPE[lost.t].name} rises again on ${sqName(revived)}` : ''}"));
assert(src.indexOf('const revived=armyRevive(lost);')<src.indexOf('The Undead: your ${TYPE[lost.t].name} rises again'),'revive decided before the move is logged');
console.log('PASS: v432 the move list names The Undead return (piece and square), version.');
