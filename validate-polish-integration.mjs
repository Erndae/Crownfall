// UI/DOM regression harness: real game handlers, deterministic positions.
// Animation, sound and the enemy reply are stubbed; chess legality/scoring stay real.
const {Window}=await import(process.env.CROWNFALL_DOM_MODULE||'happy-dom');
import fs from 'node:fs';import assert from 'node:assert/strict';
const window=new Window({url:'http://localhost:8018/',settings:{disableCSSFileLoading:true,disableJavaScriptFileLoading:true,disableJavaScriptEvaluation:true}});
// Full motion runs only the scoring fixture. Other fixtures disable animation timers.
const reduced=process.env.CF_MOTION!=="full";
window.matchMedia=q=>({matches:reduced || !q.includes("reduced-motion"),addEventListener(){}});window.fetch=async()=>{throw Error('offline test');};
window.HTMLElement.prototype.animate=()=>({finished:Promise.resolve(),cancel(){}});
const html=fs.readFileSync('index.html','utf8');window.document.write(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,''));
for(const file of ['gameplay-polish.js','piece-designs.js','character-style.js','campaign-opponents.js','campaign-dialogue.js'])window.eval(fs.readFileSync(file,'utf8')+(file==='campaign-opponents.js'?';window.campaignOpponentName=campaignOpponentName;':''));
const bridge=`
const realPlayScore = playScore;
window.__polishTest={
 setup(){soundOn=false;musicOn=false;MATCH=null;setPack('street');newRun('downtown');RUN.ante=2;RUN.blind=2;RUN.money=40;RUN.lives=3;window.__noRoll=true;startBlind();B.board=Array(64).fill(null);B.board[60]={t:'K',side:'me',id:1};B.board[42]={t:'N',side:'me',id:2};B.board[48]={t:'P',side:'me',id:3};B.board[4]={t:'K',side:'en',id:4};B.board[25]={t:'R',side:'en',id:5};B.board[16]={t:'P',side:'en',id:6};B.target=1000;B.score=0;B.crates=[];B.initPhase=false;B.roll={state:'done',first:'me'};B.log=[{s:posKey(B.board),k:'fx',f:-1,t:-1,n:'Start'}];playBlind(true);animateMove=async()=>{};playScore=async r=>{B.score+=r.total;};endTurn=async()=>{busy=false;sel=null;save();drawBoard();};},
 wallFixture(two=false){
   setPack('greek'); RUN.land='greek'; RUN.circuit='harbor'; RUN.ante=4; RUN.blind=2; RUN.bosses[3]='mini';
   B.board=Array(64).fill(null);
   for(const [i,t,side] of [[17,'P','en'],[16,'P','en'],[7,'K','en'],[26,'B','me'],[32,'R','me'],[63,'K','me']])
     B.board[i]={id:i+1,t,side};
   if(two) B.board[18]={side:'en',t:'P',id:19};
   B.target=100000; announceSignature(); drawBoard();
   return scoreCapture(32,16).total;
 },
 wallReady(){return signatureReady();},
 counterFixture(leap=false){
   setPack('greek'); RUN.circuit=leap?'downtown':'rooftop'; RUN.blind=2; RUN.ante=4; RUN.bosses[3]='mini'; RUN.relics=[];
   B.board=Array(64).fill(null);
   for(const [i,t,side] of [[0,'R','en'],[7,'K','en'],[14,'P','en'],[40,'B','me'],[25,'R','me'],[63,'K','me']])
     B.board[i]={id:i+1,t,side};
   if(leap){B.board[0].t='N'; B.board[17]=B.board[25]; B.board[25]=null;}
   RUN.land='greek'; B.enTurns=1; B.target=100000; announceSignature(); if(!B.chariot) throw Error('Expected Heracles to announce the rook attack'); drawBoard();
   endTurn=async()=>{B.enTurns++; if(B.chariot){B.board=applyMove(B.board,14,22);delete B.chariot;} busy=false;sel=null;drawBoard();};
 },
 counterScore(from=24){return {base:scoreCapture(from,0).total, projected:projectedMoveScore(from,0).total};},
 bonusFixture(charged=false){
    B.board[42].charge=charged;
    RUN.relics=['cavalry'];
    playBlind(true);
  },
  record(points){return recordRunCapture(points);},
  carriedRecord(){storeCarry();newRun('downtown');return RUN.bestCapture;},
  async resolveFinish(recapture){
    B.score=1200;B.target=1000;B.pendingWin={gain:400,id:B.board[42].id,sq:42};
    const originalEnemy=enemyMove, originalWin=winBlind;
    let won=false;
    enemyMove=async()=>{if(recapture)B.board[42]=null;return true;};
    winBlind=()=>{won=true;};
    try {await enemyPhaseRun(42);return {won,finish:B.captureFinish,score:B.score};}
    finally {enemyMove=originalEnemy;winBlind=originalWin;}
  },
  legendaryCapture,
  muted:()=>!soundOn && ac()===null,
  pitches(){
    const old=tone, notes=[];
    try {
      tone=n=>notes.push(n);
      for(let i=0;i<5;i++) sfx.combo(i);
      return notes;
    } finally { tone=old; }
  },
  scoringSequence(){
    B.target=6000;
    RUN.relics=['cavalry'];
    B.streak=1;
    B.board[42].e='iron';
    B.nextX=3;
    playBlind(true);
    return realPlayScore(scoreCapture(42,25),25,true);
  },
  pause:(match=false)=>{document.querySelectorAll('.modal').forEach(x=>x.remove());if(match)matchMenu();else gameMenu();}, tap:i=>tapSquare(i),info:()=>battleInfo(),
 state:()=>({money:RUN.money,score:B?.score,selected:sel,preview:!!movePreview,squares:B?.board.map(x=>x?.t||'.').join(''),level:RUN.lv.P,confirm:confirmMoves()}),
 stale(){B.board=B.board.slice();drawBoard();},
 loss(){B.log.push({s:posKey(B.board),k:'me',f:42,t:25,n:'Knight takes Rook on b5'});B.log.push({s:posKey(B.board),k:'en',f:4,t:12,n:'Enemy King to e7, check'});B.log.push({s:posKey(B.board),k:'fx',f:12,t:12,n:'Armor breaks'});gameOver('Checkmate. Your King is trapped.');},
 shop(){document.querySelectorAll('.modal,.peekbar').forEach(x=>x.remove());document.body.classList.remove('peeking');PACK='street';newRun('downtown');B=null;RUN.money=100;RUN.shop=[{kind:'piece',t:'P'},{kind:'relic',id:'cavalry'}];shop();},
 actual(circuit,ante,land){PACK=land;newRun(circuit);RUN.ante=ante;RUN.blind=2;B=null;startBlind();return {sig:B.ai.sig,enemyKings:B.board.filter(x=>x?.side==='en'&&x.t==='K').length,playerKings:B.board.filter(x=>x?.side==='me'&&x.t==='K').length,brief:encounterHTML()};},
 encounter(circuit,ante,land='street'){PACK=land;newRun(circuit);RUN.ante=ante;RUN.blind=2;return {profile:enemyProfile(),plan:campaignBossPlan(RUN)};}
};`;
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])){let s=m[2];if(s.includes('const GAME_VERSION')){const at=s.lastIndexOf('})();');s=s.slice(0,at)+bridge+s.slice(at);}window.eval(s);}
window.setTimeout=()=>0;
const api=window.__polishTest,$=s=>window.document.querySelector(s);
if(reduced){
api.setup();const wallBase=api.wallFixture();
await api.tap(32);
assert.match($('#board [data-i="16"]').dataset.captureBonus,/Break the Line ×2/);
await api.tap(16);assert.equal(api.state().score,2*wallBase);assert.equal(api.wallReady(),false);
api.setup();api.wallFixture(true);await api.tap(32);
assert.doesNotMatch($('#board [data-i="16"]').dataset.captureBonus,/Break the Line/);
api.setup();api.counterFixture(true);
await api.tap(17);await api.tap(16);await api.tap(16);
const leapTarget=$('#board [data-i="0"]');
assert.match(leapTarget.dataset.captureBonus,/Turn the Tables ×2/);
const leapPoints=Number(leapTarget.querySelector('.pv').textContent.replace(/[^0-9]/g,''));
assert.equal(leapPoints,2*api.counterScore(16).base);
await api.tap(0);assert.equal(api.state().score,leapPoints);
api.setup();api.counterFixture(true);
await api.tap(17);await api.tap(16);
await api.tap(63);await api.tap(62);
assert.equal(api.counterScore(16).projected,api.counterScore(16).base);
api.setup();api.counterFixture();
await api.tap(25);await api.tap(24);
await api.tap(24);
const projection=api.counterScore();
assert.equal(projection.projected,2*projection.base);
assert.match($('#board [data-i="0"]').dataset.captureBonus,/Chariot Counter ×2/);
await api.tap(0);
assert.equal(api.state().score,projection.projected);
api.setup();api.counterFixture();
await api.tap(25);await api.tap(24);
await api.tap(63);await api.tap(62);
assert.equal(api.counterScore().projected,api.counterScore().base);
api.setup();assert.match($('#goalLabel').textContent,/Checkmate or 1,000/);
assert.equal(api.state().confirm,false,'Confirmation defaults off');await api.tap(42);await api.tap(25);assert.equal(api.state().score,160,'Default moves commit immediately');api.setup();api.pause();assert.equal($('#confirmMoves').getAttribute('aria-checked'),'false');$('#confirmMoves').click();assert.equal(api.state().confirm,true);$('#back').click();api.setup();assert.equal(api.state().confirm,true,'Explicit preference survives battle setup');
const before=api.state();await api.tap(42);await api.tap(25);assert(api.state().preview);assert.equal(api.state().squares,before.squares);assert.equal(api.state().money,before.money);assert.equal(api.state().score,0);assert.match($('#pinfo').textContent,/\+160 points/);assert.match($('#pinfo').textContent,/attacked/);assert.equal($('#board .sq[data-i="42"] svg'),null);assert($('#board .sq[data-i="25"] svg'));assert.equal($('#commitPreview').getAttribute('aria-label'),'Confirm move');
$('#cancelPreview').click();assert(!api.state().preview);assert.equal(api.state().score,0);await api.tap(42);await api.tap(25);api.stale();assert(!api.state().preview);await api.tap(25);assert(api.state().preview);await api.tap(25);assert.equal(api.state().score,0,'Repeated destination taps never confirm');await $('#commitPreview').onclick();assert.equal(api.state().score,160);assert(!api.state().preview);
console.log('PASS: explicit checkbox confirms once, tentative piece moves visually, repeated taps do not commit; destination previews are nonmutating, show score/threat, cancel, reject stale positions and commit once.');
api.pause(true);assert.equal($('#confirmMoves').getAttribute('aria-checked'),'true');$('#confirmMoves').click();assert.equal(api.state().confirm,false);$('#back').click();api.info();assert.equal($('#confirmMoves'),null,'Goal panel no longer contains the setting');$('#goalClose').click();api.setup();await api.tap(42);await api.tap(25);assert.equal(api.state().score,160,'Quick moves commit on first destination tap');
console.log('PASS: move confirmation is switchable and remembered; battle objectives stay available.');
api.setup();api.loss();assert.match($('.loss-review').textContent,/King ran out of safe replies/);assert.match($('.loss-review').textContent,/Enemy King to e7/);assert($('#retry'));$('#peek').click();assert.match($('#rnote').textContent,/Enemy King to e7/);assert.equal($('.sq.lastte')!==null,true);$('#unpeek').click();assert($('.modal'));
console.log('PASS: defeat explains cause, keeps life retry and opens replay at the last enemy exchange.');
api.shop();assert.match($('[data-shop-anchor="training-P"]').textContent,/capture 30 → 80/);$('[data-train="P"]').click();assert.equal(api.state().level,2);assert.equal(api.state().money,92);assert.match($('[data-shop-anchor="training-P"]').textContent,/Upgraded to Lv.2/);$('[data-buy="0"]').click();assert.match($('.offer.sold').textContent,/Pawn.*Purchased/);
console.log('PASS: store shows real before/after gains, purchases train for $8 and compact sold receipts retain item identities.');
for(const land of ['street','medieval','greek','fantasy','throne'])for(const circuit of ['downtown','rooftop','harbor','midnight'])for(let ante=1;ante<=4;ante++){const e=api.encounter(circuit,ante,land);assert.equal(e.profile.sig,e.plan.signature);assert.equal(e.profile.style,e.plan.style);}
console.log('PASS: all 80 campaign circuit profiles match their tactical plans.');
for(const land of ['street','medieval','greek','fantasy','throne'])for(const circuit of ['rooftop','harbor']){const e=api.actual(circuit,2,land);assert.equal(e.enemyKings,1);assert.equal(e.playerKings,1);assert(/<b>[^<]+<\/b> · /.test(e.brief));/* v315: the heading uses the formation's badge name (checked in validate-v315) */}
console.log('PASS: 10 actual cross-land battle openings keep both Kings and brief the accepted formation.');
api.setup();
assert.equal(api.record(200),false,'First capture establishes a benchmark');
assert.equal(api.record(200),false,'A tie does not break the record');
assert.equal(api.record(100),false);
assert.equal(api.record(250),true);
assert.equal(api.carriedRecord(),250);
api.setup();
api.bonusFixture();
await api.tap(42);
const capture = $('#board [data-i="25"]');
assert(capture.querySelector('.capture-bonus-mark'));
assert.match(capture.dataset.captureBonus,/Knight’s Spur \+4 Brilliance/);
assert.equal(documentCount('#board .capture-bonus-mark'),1);
function documentCount(selector){return window.document.querySelectorAll(selector).length;}
window.setTimeout=(fn,ms)=>ms===420?globalThis.setTimeout(fn,0):0;
capture.onpointerdown({isPrimary:true,button:0,clientX:0,clientY:0});
await new Promise(r=>globalThis.setTimeout(r,10));
assert.match($('#tip').textContent,/Knight’s Spur/);
capture.onpointerup();
capture.onclick({detail:1});
assert.equal(api.state().score,0,'Holding a target does not play the move');
$('#tip').remove();
api.setup();
api.bonusFixture(true);
api.pause();
$('#confirmMoves').click();
$('#back').click();
await api.tap(42);
assert.match($('#board [data-i="25"]').dataset.captureBonus,/\+720 points/);
await api.tap(25);
assert.match($('#pinfo .preview-effects').textContent,/Knight’s Spur \+4 Brilliance · Charge ×1.5 Brilliance/);
assert.equal(api.state().score,0);
await $('#commitPreview').onclick();
assert.equal(api.state().score,720);
}
api.setup();
api.record(250);
const beats=[];
assert(api.muted());
const notes=api.pitches();
assert(notes.every((n,i)=>!i || (n.f>notes[i-1].f && n.vol>notes[i-1].vol)));
assert(!api.legendaryCapture(false,3000,6000));
assert(!api.legendaryCapture(true,999,1000));
assert(!api.legendaryCapture(true,2699,6000));
assert(api.legendaryCapture(true,2700,6000));
let recordStamp=false, legendaryLabel='', pulse=false;
window.setTimeout=(fn,ms)=>{
  const step=$('.scoring-sequence');
  if(step&&ms<=480){
    pulse ||= !!$('.legendary-pulse');
    if(step.classList.contains('scoring-total')) legendaryLabel=step.querySelector('b').textContent;
    recordStamp ||= !!step.querySelector('.scoring-record-label');
    const label=step.querySelector('small').textContent;
    if(beats.at(-1)!==label)beats.push(label);
    return globalThis.setTimeout(fn,0);
  }
  return 0;
};
await api.scoringSequence();
assert.deepEqual(beats.slice(0,-1).map(label=>label.split(' · ')[1]),[
 'Knight base','Rook captured','Chrome','Knight’s Spur','Decisive Blow','Capture streak',
]);
assert.equal(api.state().score,3000);
assert.equal(legendaryLabel,'Legendary · +'+(3000).toLocaleString());
assert.equal(pulse,!reduced);
assert.equal($('.legendary-pulse'),null);
assert(recordStamp,'A higher capture gets the run-record stamp');
assert.match(beats.at(-1),/80 Material × 37.5 Brilliance/);
assert.equal($('.scoring-sequence'),null);
assert.equal($('#cc').textContent,'0');
assert.equal($('#cm').textContent,'×0');
console.log('PASS: scoring sequence names each effect in order, shows final totals, awards points once, and clears the overlay.');
if(reduced){
api.setup();
window.setTimeout=(fn,ms)=>ms<=330?globalThis.setTimeout(fn,0):0;
const secured=await api.resolveFinish(false);
assert.equal(secured.won,true);
assert.equal(secured.finish,400);
api.setup();
const recaptured=await api.resolveFinish(true);
assert.equal(recaptured.won,false);
assert.equal(recaptured.finish,undefined);
assert.equal(recaptured.score,800);
console.log('PASS: capture inspection cannot play the move, records carry forward, and only secured winning captures get the payoff.');
}
await window.happyDOM.abort();window.close();
