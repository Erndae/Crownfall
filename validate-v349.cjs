const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=349&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// from a logged full campaign: a recruit's introduction played again after a checkpoint brought back the run from before they joined
assert(src.includes("if(ri < 0 || met.includes(id)) return laIntroShow();")&&src.includes("ACH.laMet = met.concat(id).slice(-80); saveAch();"));
// winning back the way to the Ruler (after the Ruler wins) no longer replays the whole circuit-cleared card each time
assert(src.includes("if(rebuilt && !landWon(l)){ clearRun(); sfx.win(); return circuitSelect(l, nextStep(l)); }"));
// the Hunger comes at most every other circuit (it said "rarely comes" but showed up almost every circuit)
const E=require('./test-support/game-runtime.cjs').testEval;
E(`hungerRoll=()=>0;saveAch=()=>{};ACH.campaign_epoch=1;ACH.ngplus=0;ACH.hunger={ep:1,fed:0,refused:0};RUN={land:'street',circuit:'downtown'};`);
const at=c=>E(`(()=>{RUN.land='${c[0]}';RUN.circuit='${c[1]}';return hungerComes()})()`);
assert.equal(at(['street','downtown']),true);
assert.equal(at(['street','downtown']),false,'not twice in a circuit');
assert.equal(at(['street','rooftop']),false,'skips the next circuit');
assert.equal(at(['street','harbor']),true,'can come again after a circuit off');
assert.equal(at(['street','midnight']),false);
assert.equal(at(['medieval','downtown']),true,'Land to Land counts the same');
assert(src.includes("const rested = h.cAt == null || hungerCirc() - h.cAt >= 2;"));
console.log('PASS: v349 story pacing: recruits introduced once (checkpoints never replay them); the circuit card is not repeated when winning back the Ruler; the Hunger at most every other circuit; version.');
