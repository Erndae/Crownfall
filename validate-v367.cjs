const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=367&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// measured flow (v365, 204 fights): lost-a-life was the 2nd most common card, piece chatter 2.6 lines a fight
// 1) losing a life is a banner at the bottom with the board in view and one big Try again
assert(src.includes("m.classList.add('lossbar');"));
assert(src.includes('<button class="btn" id="retry">Try again</button><div class="lb-row"><button class="btn ghost" id="peek">Review the round</button><button class="btn ghost" id="home">Save and quit</button></div>'));
assert(src.includes('<details class="lb-more"><summary>Why, and what happens now</summary>'),'the lesson and rules stay one tap away');
assert(src.includes("${evNote ? ' ' + evNote : ''}"),'an encounter note (e.g. a lost wager) stays visible');
assert(css.includes('.modal.lossbar{place-items:end center;'));
// 2) achievements fade on their own (story ones a little later); a tap still closes them
assert(src.includes("if(a.story) setTimeout(el._gone,5000);"));
assert(!/if\(a\.story\) tapTimer\(el\._gone/.test(src));
// 3) piece chatter: about one line a fight; big moments at most 2, spaced out
assert(src.includes("if(!big && (F.said >= 1 || (F.said > 0 && mv - F.at < 2))){"));
assert(src.includes("if(big && (F.big >= 2 || (F.said > 0 && mv - F.at < 3))){"));
// 4) tiles running low: amber at 2 fights left, red at the last; a shop strip with one-tap Recharge; a board note on a tile's last fight
assert(src.includes("lw && left <= 1 ? ' tlast' : lw && left === 2 ? ' tlow' : ''"));
assert(src.includes("${winReceiptHTML()}${tileLowHTML()}${evStallHTML()}")&&src.includes("tileLowBind();   // v367"));
assert(src.includes("boardNote.q = []; tileLastNote();"));
const E=require('./test-support/game-runtime.cjs').testEval;
E(`RUN={relics:['fork','longshot','bishopsglass'].filter(id=>R(id)),rch:{},money:50,gauntlet:false};MATCH=null;`);
const ids=JSON.parse(E(`JSON.stringify(RUN.relics)`));
E(`RUN.rch[RUN.relics[0]]=1;RUN.rch[RUN.relics[1]]=2;`);
assert.deepEqual(JSON.parse(E(`JSON.stringify(tilesLow())`)),ids.slice(0,2),'the two low tiles, not the full one');
const html=E(`tileLowHTML()`);
assert(html.includes('Last fight')&&html.includes('2 fights left')&&html.includes('data-tlc='),'names them, with Recharge');
E(`RUN.rch={};`); assert.equal(E(`tileLowHTML()`),'','nothing when all are fresh');
assert(css.includes('.relic.tlow .tleft{')&&css.includes('.shopscr .stall .tilelow{'));
console.log('PASS: v367 smoother flow: lost-a-life banner with Try again; achievements fade; about one chatter line a fight; tiles running low warned in shop (one-tap Recharge) and on the board; version.');
