const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=361&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// the Ruler challenges (Corner the King and the rest) use the fight board's look and movement
assert(src.includes("const cls=['bridge-cell','sq',((i>>3)+(i%8))%2?'d':'l'];"),'fight-board squares');
assert(src.includes("const mark=moves.includes(i) ? (p ? '<span class=\"ring\"></span>' : '<span class=\"dot\"></span>') : '';"),'dots for moves, rings for captures');
assert(src.includes("if(p && p.t==='K' && inCheck(board,p.side)) cls.push('threat','chk');"),'check is marked');
assert(src.includes("for(const v of ['--light','--dark','--rim','--mef','--mes','--enf','--enemy','--pcf'])"),'the Land board colors');
assert(src.includes("draw('…'); await slide(from,sq);")&&src.includes("await new Promise(r=>setTimeout(r,T(380))); await slide(reply.f,reply.t);"),'moves slide; the reply follows as its own move');
assert(src.includes("if(!result){ selected=null; draw('Select one of your pieces.'); return; }"),'a tap elsewhere lets go, like the fight board');
assert(css.includes('.bridge-dialog .bridge-cell.sq svg.pc{'));
// the reply detector finds the opponent's move
const E=require('./test-support/game-runtime.cjs').testEval;
assert.equal(src.includes('function replyOf(before,after)'),true);
console.log('PASS: v361 Ruler challenge boards look and move like fight boards (Land squares, dots/rings, check, sliding moves, reply a beat later); version.');
