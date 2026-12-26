// v449: the friends screen: friends first with a gold Challenge each and your record against them, a slim Add a friend row,
// your code on one line with Share/Copy, the rare options folded under "Other ways to play", and an X to close.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true,palette:()=>({})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=449&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const k of ['class="btn olch"','class="oladdrow" id="oladd"','class="olcodeline"','<details class="olmore"><summary>Other ways to play</summary>','class="olx" id="olno"'])assert(src.includes(k),k);
assert(src.includes("if(!remote) olSendEnd(win, how); if(!olSolo()){ olRecord(win, how); olHistAdd(win, how); olRate(win, how); olAchWin(win, how); } }"),'every online result counts once');
const r=JSON.parse(E(`(()=>{ OL.uid='me'; MATCH={online:{role:'host'}}; OL.m={host:'me',guest:'liz'}; localStorage.removeItem(OL_PROFILE_KEY);
  olRecord(true,'CHECKMATE'); olRecord(false,'SCORE'); olRecord(true,'CONCEDED'); olRecord(false,'DRAW'); olRecord(false,'DESYNC'); return JSON.stringify(olMe().rec); })()`));
assert.deepEqual(r,{liz:{w:2,l:1}});
console.log('PASS: v449 friends screen: Challenge per friend with your record, slim add row, code line, folded options, X, version.');
