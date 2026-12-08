const assert = require('node:assert/strict');
const E = require('./test-support/game-runtime.cjs').testEval;
E("modal=()=>document.body;addPeek=()=>{};B={log:[]};MATCH={oldgame:'street'};ACH.campaign_epoch=3");
function finish(win,how){
  E(`MATCH.result={win:${win},how:'${how}',moves:20};oldGameResult()`);
  return E('ACH.oldgame_pay?.cash');
}
assert.equal(finish(true,'CHECKMATE'),25);
E('oldGameResult()');
assert.equal(E('ACH.oldgame_pay.cash'),25);
E('delete ACH.oldgame_pay');
assert.equal(finish(true,'CHECKMATE'),5);
E('delete ACH.oldgame_pay;oldGameResult()');
assert.equal(E('ACH.oldgame_pay'),undefined);
assert.equal(finish(false,'STALEMATE'),undefined);
assert.equal(finish(false,'MATED'),undefined);
assert.equal(E('battleMusic()'),'old-table');
E("MATCH=null;newRun('ruler');RUN.blind=2;RUN.bosses[RUN.ante-1]='ruler'");
assert.equal(E("battleMusic()"),'ruler-challenge');
for(const id of ['dockhand','ironwatch','copperwing','regalia']){
  for(const front of [true,false]){
    assert(!E(`runnerFigure({...wornOutfit(),suit:'${id}',belt:'belt-iron'},false,${front})`).includes('belt-iron.webp'));
  }
}
console.log('PASS: outfit belts, first and repeat purses, no duplicate award, draw and loss, music contexts.');
