const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=345&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// New rules use a timed note and the card opens on request.
assert(src.includes("const fresh=oppNews(boss);"));
assert(src.includes("<small class=\"otap\">Tap to close</small>"));
// every formation with a badge has its own line; lines are short enough for the bubble
for(const [k,a] of Object.entries(JSON.parse(E('JSON.stringify(ARCHE)'))))if(a.tag){const l=E(`ARMY_TALK[${JSON.stringify(k)}]`);assert(l&&l.length<=90,k);}
// novelty is remembered for good, by formation, boss rule and board feature
E(`ACH.oppSeen={};saveAch=()=>{};window.__k=['f:mirror','r:march','h:# vantage points: move a'];oppKeys=()=>window.__k;`);
assert.equal(E(`oppNews({id:'march'})`),true,'first meeting shows the card');
assert.equal(E(`oppNews({id:'march'})`),false,'the same again: no card');
E(`window.__k=['f:knightPack','r:march','h:# vantage points: move a']`);assert.equal(E(`oppNews({id:'march'})`),true,'a new formation is new');
E(`window.__k=['f:mirror','r:march','h:# supply crates: break one']`);assert.equal(E(`oppNews({id:'march'})`),true,'a new board feature is new');
E(`window.__k=[]`);assert.equal(E(`oppNews({id:'x'})`),false,'nothing to explain: no card');
assert(src.includes("const hz = plainTxt(hazardHTML(true)); if(hz) k.push('h:' + hz.replace(/\\d+/g, '#').slice(0, 24));"),'counts never make a rule new');
// Routine lines are timed. Ruler dialogue can still be read at the player's pace.
assert(src.includes("if(pp.ruler) say.t=tapTimer(fade,MSG_MS);"));
assert(src.includes("else say.t=setTimeout(fade,kind==='intro'||kind==='army'?2300:2800);"));
// the board rules note waits for the dice, fades, and taps away
assert(src.includes("(B.roll && B.roll.state === 'pending')) && waits++ < 40) return setTimeout(n, 500); boardNote(rules.join(' '));"));
assert(src.includes("el.onclick = gone; setTimeout(gone, 3300);"));
// the portrait opens the card any time (a real button for screen readers and keyboards)
assert(src.includes("pf.onclick = () => { if(!document.querySelector('.modal, .oppin, .rpsmodal')) oppEntrance(boss, tier, true); };"));
assert(src.includes("pf.removeAttribute('aria-hidden'); pf.setAttribute('role', 'button');"));
assert(css.includes('.boardArea .oppnote{')&&css.includes('#duelFoe .spk-face.tappable{cursor:pointer}'));
console.log('PASS: Rival and Boss rules use timed notes, with the full opponent card on demand.');
