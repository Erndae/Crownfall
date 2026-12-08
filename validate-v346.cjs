const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=346&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// opponents boast about their army; they never tell you how to beat it
const talk=JSON.parse(E('JSON.stringify(ARMY_TALK)'));
for(const [k,l] of Object.entries(talk))assert(!/\b(if you want|you should|try to|beat it|break|change your|trade|block|open a file|stop)\b/i.test(l),'no advice: '+k);
// the circuit map shows the Land's art behind it (every Land)
assert(src.includes("setLandBg(PACK);   // v346"));
// fight news goes on the board as queued notes instead of cards
E(`setTimeout=()=>0;document.body.insertAdjacentHTML('beforeend','<div class="boardArea"></div>');boardNote('','<b>One</b>first');boardNote('','<b>Two</b>second');`);
assert.equal(E(`!!boardNote.on`),true,'one note showing');
assert.equal(E(`boardNote.q.length`),1,'the second waits its turn');
for(const k of ["if(B && !B.done && app.classList.contains('play') && document.querySelector('.boardArea')) return boardNote('', html);","setTimeout(() => fightNote(`<b>${g.length > 1","if(giftCard && !quick) setTimeout(() => fightNote(`","fightNote(tip); };\n      setTimeout(later, 1600);","fightNote(tip); };\n    setTimeout(later, 2200);","boardNote.q = [];"])assert(src.includes(k),k);
assert(css.includes('.boardArea .oppnote b{display:block'));
console.log('PASS: v346 opponents boast instead of giving tips; Land art behind the map; fight news as board notes (queued) instead of cards; version.');
