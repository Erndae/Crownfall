// v472: daily puzzle + streak, match review, friend news, rule of the week, profile stats (and the Charge balance check).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=472&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// daily puzzles: every one is a real checkmate in 2 (and not in 1) under Crownfall's engine rules, and the attacker never has Armor
const n=E('DAILY_PUZ.length'); assert(n>=150,'a big enough bank: '+n);
assert.equal(E(`(()=>{ let bad=0; for(let i=0;i<DAILY_PUZ.length;i++){ const [fen,sol]=DAILY_PUZ[i].split(' '); const P=dailyPuzzle(dayKey(new Date(2027,0,1)));
  const b=[]; for(const ch of fen.replace(/\\//g,'')){ if(/\\d/.test(ch)) for(let k=0;k<+ch;k++) b.push(null); else if(ch==='^') b[b.length-1].sh++; else b.push({t:ch.toUpperCase(),side:ch===ch.toUpperCase()?'me':'en',sh:0}); }
  const w=CFAI.mateMoves(b,'me',2).map(x=>x.join(','));
  if(!w.includes(sol)||CFAI.mateMoves(b,'me',1).length||CFAI.checkGame(b,'me')||b.some(p=>p&&p.side==='me'&&p.sh)||b.filter(p=>p&&p.t==='K').length!==2) bad++; } return bad; })()`),0);
// same puzzle for everyone on a date, a different one tomorrow
assert.equal(E("dailyPuzzle('2027-03-04').n"),E("dailyPuzzle('2027-03-04').n")); assert.notEqual(E("dailyPuzzle('2027-03-04').n"),E("dailyPuzzle('2027-03-05').n"));
// streak: back-to-back days count up, a missed day starts over, solving twice in a day doesn't count twice
const dk=off=>E(`dayKey(new Date(Date.now()+(${off})*864e5))`);
E("localStorage.removeItem(DAILY_KEY)");
E(`dailySolved('${dk(-5)}',1)`); E(`dailySolved('${dk(-4)}',1)`); E(`dailySolved('${dk(-4)}',3)`);
assert.equal(E('dailyState().streak'),0,'a missed day shows 0'); assert.equal(E('dailyState().best'),2,'two days in a row, once each');
E(`dailySolved('${dk(-1)}',2)`); assert.equal(E('dailyState().streak'),1,'starts over after a gap'); E(`dailySolved('${dk(0)}',1)`); assert.equal(E('dailyState().streak'),2,'yesterday + today');
// rule of the week: four rules in turn, starting Mondays
assert.equal(E('OL_WEEK.length'),4); assert.notEqual(E("olWeekRule(Date.UTC(2027,0,4)).id"),E("olWeekRule(Date.UTC(2027,0,11)).id"));
assert.equal(E("olWeekRule(Date.UTC(2027,0,4)).id"),E("olWeekRule(Date.UTC(2027,0,10,23)).id"),'Monday to Sunday is one week');
assert(src.includes("wk:pick.wk});")&&src.includes("opp:d.host, wk:d.wk}); }"),'the host writes the rule into the match and the guest plays it');
// both phones build the same board for every rule (the guest's view is the host's turned around)
for(const wk of ['iron','march']){ const view=(mine,theirs)=>JSON.parse(E(`JSON.stringify(olWeekBoard(olArmyBoard('${mine}','${theirs}').b,'${wk}').map(p=>p?p.side+p.t+(p.sh||0):'.'))`));
  const h=view('storm','twin'), g=view('twin','storm'), flip=g.map((_,i)=>g[i^56]).map(x=>x==='.'?x:(x[0]==='m'?'en':'me')+x.slice(2));
  assert.deepEqual(flip,h,wk+': the same board on both phones'); }
assert.equal(E("(()=>{ const b=olWeekBoard(olArmyBoard('iron','iron').b,'iron'); return b[57].sh+b[58].sh+b[1].sh; })()"),3,'Iron Week: Knights and Bishops get 1 Armor');
assert.equal(E("(()=>{ const b=olWeekBoard(olArmyBoard('iron','iron').b,'march'); return [44,52,20,12].map(i=>b[i]?b[i].t:'.').join(''); })()"),'P.P.','Forward March: Pawns start a row ahead');
assert.equal(E("JSON.stringify(olWeekPowers({en:{id:'charge',n:0,next:3,uses:0}},'surge').en)"),'{"id":"charge","n":0,"next":2,"uses":0,"max":4,"every":2}','Power Surge: sooner, more often, one more use');
// friend news never posts a hidden achievement; profile stats only count board wins as the fastest
assert(src.includes("if(!a.hidden) try{ olFeed(`unlocked ${a.name}`); }catch(e){}"));
assert(src.includes("if(win && ['CHECKMATE', 'LONEKING'].includes(how) && mv > 0"));
// match review: engine helpers
assert.equal(E("(()=>{ const b=Array(64).fill(null); b[60]={t:'K',side:'me'}; b[4]={t:'K',side:'en'}; b[59]={t:'Q',side:'me'}; b[3]={t:'R',side:'en',sh:1}; const r=CFAI.makeGame(b,59,3); return r.bounce && r.b[59].t==='Q' && r.b[3].sh===0; })()"),true,'a hit on Armor bounces');
assert(src.includes('async function olReview(fr, box, jump)')&&src.includes("id=\"rpRev\">Review this match</button>"));
console.log('PASS: v472 daily puzzle, streak, rule of the week, review, news, stats.');
