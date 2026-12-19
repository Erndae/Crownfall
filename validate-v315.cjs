// v315 Card check. Intro card: only the opponent's name uses the big name style (bold words inside were inheriting it),
// the formation heading uses the same name as its badge, and Double March is explained. Win card: moves used sits with
// the score (not in the money box), a shorter savings label, milestone lines say what they count, and the notes under the
// money box share one quiet style. The first formation tip says what that army does; a Crown Echo no longer says
// "Choices you make…"; a worn-out tile offers "Discard" instead of "Sell for $0"; New Game+ text says "turning".
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),sb=fs.readFileSync(__dirname+'/storybook.css','utf8'),gp=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=315&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(!/\.oppin(\.gwv)?(\.gboss)? b\{/.test(src)&&src.includes('.oppin > b{font-family:var(--tag)')&&!sb.includes('.oppin b,')&&sb.includes('.oppin > b,'),'only the name is name-sized');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Nesto'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
E("MATCH=null;window.__noRoll=true;setPack('throne');newRun('midnight');RUN.ante=3;startBlind()");
for(const sig of ['pawnWave','twinQueens','bishopGuard','knightRush']){
  const h=E(`(()=>{B.ai.sig='${sig}';return encounterHTML()})()`);assert(h.includes('<b>'+E(`ARCHE.${sig}.tag`)+'</b>'),sig+': heading = badge name');
  assert.equal(h.includes('Double March:'),sig==='pawnWave');}
assert(src.includes("${blitzOn() ? '' : `<div class=\"kv\"><span>Moves used</span>")&&src.split('<span>Moves used</span>').length===2,'moves used outside the money box (once)');
assert(src.includes('<span>Savings <small class="muted">${lp === 1 ? `$1 per $5, max $${savingsCap()}` : `max $${Math.round(savingsCap() * lp)} in this Land`}</small></span>'));   // (v416: late Lands pay less)
for(const l of ['Seventy-five fights. Still first in line.','Seventy-five wins. Write it down.','Ten fights. More for the stories.','Twenty-five fights. Feels like more.']) assert(src.includes(l));
assert(!/b(10|25|75):'(Ten|Twenty-five|Seventy-five)\./.test(src),'every milestone says what it counts');
assert(gp.includes('.modal :is(.lako,.laline) b{font-family:inherit'));
assert(src.includes("Some bosses build their army differently."));
assert(!E("evShow.toString()").includes("Choices you make"), "Crown Echoes omit choice instructions");
assert(src.includes("${tileSellFor(id0) > 0 ? `Sell for $${tileSellFor(id0)}` : 'Discard · worn out, no refund'}"));
assert(!src.includes('A new rule for this cycle')&&src.includes('A new rule for this turning of the Wheel.'));
E('RUN=null;B=null');
console.log('PASS: v315 card check (name style, formation names + Double March, win card layout and notes, milestones, formation tip, echo, discard, turning)');
