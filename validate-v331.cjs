// v331 Fight lines: each Land's shared pools are bigger (6 capture, 6 hurt, 4 check), no line is said twice in a fight,
// the last two said in a Land are skipped next fight, and a line that says your King is alone is only said when you
// are down to 3 pieces or fewer (the Land's "alone" line can then come first on a check).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=331&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Nesto'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
for(const l of ['street','medieval','greek','fantasy','throne']){const v=JSON.parse(E(`JSON.stringify(CAMPAIGN_LAND_VOICE.${l})`));
  assert(v.capture.length>=6&&v.hurt.length>=6&&v.check.length>=4&&v.alone,l);
  assert(!v.check.some(x=>/alone|cornered/i.test(x)),l+': ordinary check lines fit any check');}
E("MATCH=null;window.__noRoll=true;setPack('street');newRun('rooftop');RUN.ante=1;startBlind()");
const pp=`({capture:CAMPAIGN_LAND_VOICE.street.capture,check:CAMPAIGN_LAND_VOICE.street.check,alone:CAMPAIGN_LAND_VOICE.street.alone})`;
// no repeats in one fight: 6 capture lines, the 7th call is silent
const caps=[];for(let i=0;i<7;i++)caps.push(E(`sayPick(${pp},'capture')`));
assert.equal(new Set(caps.slice(0,6)).size,6);assert.equal(caps[6],'','silence rather than a repeat');
// next fight skips the last two said
const last2=JSON.parse(E("JSON.stringify(SAID_RECENT['streetcapture'])"));E('B.saidSet=new Set()');
for(let i=0;i<20;i++){E('B.saidSet=new Set()');assert(!last2.includes(E(`sayPick(${pp},'capture')`)));E("SAID_RECENT['streetcapture']=JSON.parse('"+JSON.stringify(last2).replace(/'/g,"\\'")+"')");}
// alone only when it is true
E('B.saidSet=new Set()');for(let i=0;i<30;i++){E('B.saidSet=new Set()');assert(!/cornered|alone/i.test(E(`sayPick(${pp},'check')`)),'a full army is never "alone"');}
E("B.board=B.board.map((p,i)=>p&&p.side==='me'&&p.t!=='K'&&B.board.slice(0,i).filter(q=>q&&q.side==='me'&&q.t!=='K').length>=2?null:p)");
assert(+E("B.board.filter(p=>p&&p.side==='me'&&p.t!=='K').length")<=3);
let sawAlone=false;for(let i=0;i<30;i++){E('B.saidSet=new Set()');if(E(`sayPick(${pp},'check')`)===E('CAMPAIGN_LAND_VOICE.street.alone'))sawAlone=true;}
assert(sawAlone,'with 3 pieces or fewer the alone line can come');
// a boss line that claims "alone" waits for it to be true
E("B.board=B.board.map(p=>p)");E('B.saidSet=new Set()');
E("newRun('rooftop');RUN.ante=1;startBlind();B.saidSet=new Set()");
for(let i=0;i<10;i++){E('B.saidSet=new Set()');assert.equal(E(`sayPick({check:['Your king stands alone in the dark.']},'check')`),'');}
E('RUN=null;B=null');
console.log('PASS: v331 fight lines (bigger Land pools, no repeats, "alone" only when true)');
// v331 also: the first-time formation tip (v315) no longer fails on a hidden `let tries` (a comment had swallowed it)
{const src2=require('node:fs').readFileSync(__dirname+'/index.html','utf8');require('node:assert/strict')(src2.includes("${ftip || 'Read the badge before you move.'}`; let tries = 0;"));}
// v331 also: your army's lines. A personality's first-capture line is said once per campaign (later soldiers of that
// personality get a regular capture line), and no soldier repeats a line any soldier said recently (last 6).
{const assert=require('node:assert/strict'),src3=require('node:fs').readFileSync(__dirname+'/index.html','utf8');
 assert(src3.includes("if(ch && had === 0 && laMileFresh(ch.p, 'cap1')) return void laSay(mover.ri, 'mile', {line:LA_MILE[ch.p].cap1});"));
 assert(src3.includes("&& !recent.includes(x)); if(!opts2.length) opts2 = pool.filter(x => !used.includes(x) && x !== last);"));
 assert(src3.includes("LA_RECENT = [line, ...LA_RECENT.filter(x => x !== line)].slice(0, 6);"));
 const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
 E("ACH.campaign_epoch=7;ACH.laMile=null");assert.equal(E("laMileFresh('L','cap1')"),true);assert.equal(E("laMileFresh('L','cap1')"),false,'once per campaign');
 assert.equal(E("laMileFresh('A','cap1')"),true,'per personality');E("ACH.campaign_epoch=8");assert.equal(E("laMileFresh('L','cap1')"),true,'a new campaign hears it again');}
console.log('PASS: v331 army lines (first-capture line once per personality per campaign, no line repeated across soldiers)');
