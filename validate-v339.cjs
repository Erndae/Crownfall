const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=339&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// every Land's guide offers the old game, with a story line for asking, winning and losing, and a reward that grows
const lands=['street','medieval','greek','fantasy','throne'],who={street:'Ada',medieval:'Bram',greek:'Thalia',fantasy:'Vesper',throne:'Linnet'};let last=0;
E(`ACH.ada_reply="name"`);   // v371: Ada is named once you have asked her name
for(const l of lands){const g=JSON.parse(E(`JSON.stringify(OLD_GAME.${l})`));assert.equal(g.who,who[l]);assert(g.ask.length>60&&g.win.length>60&&g.lose.length>20);assert(g.cash>last);last=g.cash;
  assert(fs.existsSync(__dirname+'/assets/intro/'+g.art+'.webp'),g.art);assert(!/Crownless|become the King|you are the King/i.test(g.ask+g.win+g.lose),'no ending spoilers');}
// plain chess: no score goal, Tactics, lone-King loss, dice, swaps; mate only; a stalemate or 150 moves is a draw
for(const [a,why] of [["function scoreGoalReady(){ return !oldGame() &&",'checkmate only'],["if(B && B.done || B.won || oldGame())",''],["function tacGain(k, why, at){\n  if(oldGame()",'no Tactics'],
  ["if(oldGame() && !inCheck(B.board, 'en')){ busy = false; return matchEnd(false, 'STALEMATE'); }",'stalemate draw'],["if(oldGame() && B.moveCount >= OLD_GAME_MAX){ busy = false; return matchEnd(false, 'DRAW'); }",'move cap'],
  ["function goalText(){if(oldGame())return 'CHECKMATE WINS';",'goal label'],["B.roll = {state:'done', first:'me', me:6, en:1, ties:[]};   // White moves first",'no dice'],
  ["function matchWrite(){ if(MATCH && (MATCH.ruler || MATCH.oldgame || MATCH.practice || (MATCH.online && /^solo/.test(MATCH.online.id || '')))) return;",'never saved'],["if(RUN.match && (RUN.rematch || RUN.oldgame || (RUN.practice && RUN.land !== 'arena'))){ document.body.dataset.pack = RUN.land;",'Land look'],
  ["${oldGameButton()}",'in the guide note'],["if(MATCH && MATCH.oldgame) return oldGameMenu();",'own menu']])
  if(why) assert(src.includes(a),why);
assert(src.includes("const loneKing = () => { if(!B || B.done || B.won || oldGame()) return false;"));
assert(/B = \{board:matchStandardBoard\(\), score:0, moves:999[^}]*swaps:0/.test(src),'no swaps');
assert(css.includes('body.oldgame-on .pstats, body.oldgame-on .pscore, body.oldgame-on #swapBtn'));
assert.equal(E('OLD_GAME_MAX'),150);
// reward: once per Land per campaign, paid into the campaign when it is loaded again, never into another campaign
E(`ACH.campaign_epoch=2;delete ACH.oldgame_street;`);
assert.equal(E(`oldGameWon('street')`),false);
E(`ACH.oldgame_street=1`);assert.equal(E(`oldGameWon('street')`),false,'a win from an earlier campaign does not count');
E(`ACH.oldgame_street=2`);assert.equal(E(`oldGameWon('street')`),true);
E(`MATCH=null;RUN={money:10,stats:{},relics:[],roster:['K'],land:'street'};save=()=>{};showTip=()=>{};ACH.oldgame_pay={l:'street',cash:25,ep:2};oldGamePay()`);
assert.equal(E('RUN.money'),35);assert.equal(E('ACH.oldgame_pay'),undefined);E('oldGamePay()');assert.equal(E('RUN.money'),35,'paid once');
E(`ACH.oldgame_pay={l:'street',cash:25,ep:1};oldGamePay()`);assert.equal(E('RUN.money'),35,'an old campaign’s reward is dropped');
E(`RUN.gauntlet=true;ACH.oldgame_pay={l:'street',cash:25,ep:2};oldGamePay()`);assert.equal(E('RUN.money'),35);assert(E('!!ACH.oldgame_pay'),'waits for the campaign');
// strength by Land and difficulty
/* v342: gentler guides (450-850, ±150) */assert.equal(E(`oldGameRating('street','normal')`),450);assert.equal(E(`oldGameRating('throne','normal')`),850);
assert.equal(E(`oldGameRating('street','easy')`),300);assert.equal(E(`oldGameRating('throne','hard')`),1000);
assert(src.includes("B.ai = {rating:oldGameRating(l, diff),")&&src.includes("const prevPack = PACK, diff = cdiff();"),'difficulty is read before the match starts (cdiff() reads normal during a match)');
console.log('PASS: v339 the old game: plain chess with each Land’s guide (checkmate only, no score, Tactics, swaps or dice, stalemate and 150 moves draw), story lines, rising cash paid once per Land per campaign, never saved mid-game, version.');
