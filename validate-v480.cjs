// v480: health check fix + spectate.
// 1) Your friend's army color is skipped when it's close to the color your own army is drawn in on that board (with Land
//    colors that's the board's own light or dark army), so both sides never look the same.
// 2) Friends can watch your friend match live (/users/{you}/live) and replay your last win (/users/{you}/lastwin). Practice is never shared.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=480&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(E("olColorGap('#f1ead8','rgb(240, 229, 207)')")<110,'ivory vs a cream army: too close');
assert(E("olColorGap('#e8484f','#f1ead8')")>110,'crimson vs cream: fine');
assert(E("olColorGap('#ffe14d','#f2c440')")<110,'gold vs royal gold: too close');
assert(src.includes("MATCH.online.oppLookC && !olLookClash(MATCH.online.oppLookC.fill) && MATCH.online.oppLookC;"));
assert(src.includes("if(!olOn() || olSolo() || !B || !B.board || !OL.uid){ clearInterval(OL.liveT)"),'practice is never shared');
assert(src.includes("olReq(`/users/${OL.uid}/live`, 'PUT'")&&src.includes("olReq(`/users/${OL.uid}/lastwin`, 'PUT'"));
assert(src.includes('if(win && !draw) olLastWinSave(how); else olLiveTick();'));
assert.equal(E("olLiveFresh({b:'x', at:Date.now()-60000, end:null})"),true); assert.equal(E("olLiveFresh({b:'x', at:Date.now()-60000, end:'won'})"),false); assert.equal(E("olLiveFresh({b:'x', at:Date.now()-20*60000})"),false);
console.log('PASS: v480 friend colors never match yours; watch a friend live or their last win.');
