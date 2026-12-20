// reload-player: the smart player, but every 7th move mid-fight it saves, quits to the title and presses Continue (catches bugs in saved fights). Run: node tools/reload-player.mjs 1 SEED normal MINUTES
// Smart test player: plays whole Crownfall campaigns with real moves, no browser needed.
// It chases points, avoids giving pieces away, takes checks, shops between fights and taps through every scene.
// usage: node tools/smart-player.mjs [campaigns=1] [seed=1] [difficulty=normal] [minutes=20]
//   e.g. node tools/smart-player.mjs 1 3 normal 50    (one whole campaign, usually 15-35 minutes)
// Prints a fight-by-fight log (won/lost, score vs target, money, lives, tiles, why a fight was lost) and a summary per
// Land (fights, win rate, score/target, top purse). Skips cutscenes, taps through story lines, takes the Hunger half the
// time and the true ending at the end. Compare runs between builds; it is a decent player, not a perfect one.
// Needs happy-dom (see headless-game.mjs). Not part of the game; GitHub's checks don't run it.
// tools/playtest.cjs is the other tool: single fights from fresh armies, many seeds, no shopping or story.
import {loadGame} from './headless-game.mjs';
const [RUNS = '1', SEED = '1', DIFF = 'normal', MIN = '20'] = process.argv.slice(2);

// ---- the move chooser (runs inside the game) ----
const PICK = `(() => {
  const V = {P:10, N:30, B:30, R:50, Q:90, K:0};
  const mine = []; for(let i = 0; i < 64; i++){ const p = B.board[i]; if(p && p.side === 'me') for(const t of legalMoves(i)) mine.push([i, t]); }
  if(!mine.length || !mine.some(([f, t]) => !inCheck(applyMove(B.board, f, t, 'Q'), 'me'))){   // only a Swap can help
    if(B.swaps <= 0) return null;
    for(let a = 0; a < 64; a++) for(let c = 0; c < 64; c++){ const pa = B.board[a], pc = B.board[c];
      if(a === c || !pa || !pc || pa.side !== 'me' || pc.side !== 'me') continue;
      const [r1, c1] = rc(a), [r2, c2] = rc(c); if(Math.max(Math.abs(r1 - r2), Math.abs(c1 - c2)) !== 1) continue;
      const nb = B.board.slice(); nb[a] = pc; nb[c] = pa; if(!inCheck(nb, 'me')) return JSON.stringify({swap:[a, c]}); }
    return null;
  }
  const hanging = (b) => { const enA = new Set(attacksOn(b, 'en')), meA = new Set(attacksOn(b, 'me')); let loss = 0;
    b.forEach((p, i) => { if(p && p.side === 'me' && p.t !== 'K' && enA.has(i)) loss = Math.max(loss, meA.has(i) ? Math.max(0, V[p.t] - 10) * 0.5 : V[p.t]); }); return loss; };
  const need = Math.max(1, B.target - B.score), left = Math.max(1, B.moves || 1);
  let best = null, bu = -1e9;
  for(const [f, t] of mine){
    const p = B.board[f], v = B.board[t], nb = applyMove(B.board, f, t, 'Q');
    if(inCheck(nb, 'me')) continue;
    let u = 0, pts = 0;
    if(v || inCheck(nb, 'en')){ try{ const r = projectedMoveScore(f, t, 'Q'); pts = r && !r.rep ? r.total : 0; }catch(e){} }
    if(inCheck(nb, 'en') && !anyLegal(nb, 'en')) u += 1e6;                       // checkmate
    u += pts / need * 100;                                                        // points toward the goal
    if(B.score + pts >= B.target) u += 400;                                       // reaches the goal (must survive the reply)
    if(v) u += V[v.t] * 0.6;                                                      // fewer enemies, fewer threats
    if(v && B.guardIds && B.guardIds.includes(v.id)) u += 80;                      // a Circuit Boss's marked defender must fall
    u -= hanging(nb) * 1.6;                                                       // don't leave pieces to be taken
    if(p.t === 'P'){ const row = Math.floor(t / 8); u += (7 - row) * 0.4; }       // pawns walk up
    u += Math.random() * 0.5;
    if(u > bu){ bu = u; best = {from:f, to:t, u, pts}; }
  }
  if(best && bu < 2 && left > 1){                                                  // nothing good: let the chess engine find a plan
    try{ const m = CFAI.choose(B.board, {side:'me', rating:1500, ref:CFAI.material(B.board), rng:Math.random, budgetMs:25});
      if(m){ const nb = applyMove(B.board, m.from, m.to, 'Q'); if(!inCheck(nb, 'me') && hanging(nb) <= hanging(applyMove(B.board, best.from, best.to, 'Q'))) return JSON.stringify({from:m.from, to:m.to, eng:1}); } }catch(e){}
  }
  return best && JSON.stringify(best);
})()`;

// ---- shopping between fights (runs inside the game, one purchase per call) ----
const SHOP = `(() => {
  if(!RUN || !RUN.inShop || !RUN.shop) return '';
  const offers = RUN.shop.map((o, k) => ({o, k, cost:offerCost(o)})).filter(x => !x.o.sold && Number.isFinite(x.cost) && x.cost <= RUN.money);
  const keep = RUN.ante >= 3 ? 6 : 2;
  const click = k => { const b = app.querySelector('[data-buy="' + k + '"]'); if(b){ b.click(); return true; } return false; };
  const relic = offers.find(x => x.o.kind === 'relic' && RUN.relics.length < 5 && RUN.money - x.cost >= keep);
  if(relic && click(relic.k)) return 'tile ' + R(relic.o.id).name;
  const piece = offers.find(x => x.o.kind === 'piece' && betaCan(x.o.t) && RUN.money - x.cost >= keep);
  if(piece && click(piece.k)) return 'piece ' + piece.o.t;
  const tb = [...app.querySelectorAll('[data-train]')].filter(b => !b.disabled).map(b => ({b, t:b.dataset.train, c:trainCost(b.dataset.train)}))
    .filter(x => RUN.money - x.c >= keep).sort((a, b) => (effLv(a.t) - effLv(b.t)) || (a.c - b.c));
  if(tb.length){ tb[0].b.click(); return 'train ' + tb[0].t; }
  const life = app.querySelector('#buylife'); if(life && !life.disabled && lives() < 3 && RUN.money - lifeCost() >= keep){ life.click(); return 'life'; }
  return '';
})()`;

// ---- what is on screen ----
const STATE = `JSON.stringify((() => {
  const live = e => e && !e.hidden && !e.classList.contains('out') && e.isConnected;
  const modal = [...document.querySelectorAll('.modal, dialog[open]')].filter(live).pop() || null;
  const root = modal || [...document.querySelectorAll('.ending, .endhold, .lwalk, .passage, .vict')].filter(e => e.isConnected && e.querySelector('button')).pop() || document.querySelector('#app');
  const btns = [...root.querySelectorAll('button, .ed-card, [data-rps]')].filter(b => live(b) && !b.disabled)
    .map((b, i) => ({i, id:b.id || '', t:(b.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40), d:b.dataset.d || '', rps:b.hasAttribute('data-rps'), ghost:b.classList.contains('ghost')}));
  const story = [...document.querySelectorAll('.oppin, .carrive, .landintro, .reinf, .recintro, .lachap, .vict, #speech, .lachat, .chaltoast, .achtoast, .coach, #tip, .toastcatch, .ckrise, .mvflash')].filter(e => live(e) || (e.classList.contains('vict') && e.isConnected)).map(e => e.id || e.className.split(' ')[0]);
  return {modal:!!modal, root:root === document.querySelector('#app') ? 'app' : (root.className || root.id || '').split(' ')[0], h:((root.querySelector('h1,h2') || {}).textContent || '').replace(/\\s+/g, ' ').slice(0, 50), btns, story,
    fight:!!(B && !B.done && app.classList.contains('play')), busy, myturn:!!(B && !B.done && !busy && !B.enPhase && !(B.roll && B.roll.state === 'pending')),
    run:RUN ? {land:RUN.land, c:RUN.circuit, ante:RUN.ante, blind:RUN.blind, lives:RUN.lives, money:RUN.money, inShop:!!RUN.inShop} : null, crowns:worldCrowns(), ending:!!ACH.ending_last};
})())`;

const DISMISS = `[...document.querySelectorAll(MSG_P3 + ',' + MSG_P4 + ',.coach,#tip,.toastcatch,.ckrise,.mvflash,.recintro')].filter(x => x.classList.contains('vict') || !x.classList.contains('out')).forEach(x => { try{ if(x.id === 'tip') hideTip(); else if(x.classList.contains('vict')) x.dispatchEvent(new Event('pointerdown')); else msgDismiss(x); }catch(e){} })`;
const PRIORITY = ['hg', 'recapGo', 'visitStore', 'nextBattle', 'cash', 'retry', 'drok', 'mtgo', 'nameKeep', 'next', 'cont', 'go', 'ok', 'vgo', 'again', 'stallgo'];
const STARTS = ['Continue', 'Face ', 'Fight', 'Next rou', 'Collect', 'Claim', 'Begin', 'Onward', 'Enter', 'Take', 'Choose', 'Accept', 'Start', 'Keep the name', 'Yes', 'New Game'];
const AVOID = ['Board key', 'View the board', 'Review', '‹', '«', '»', '›', 'Store', 'Training', 'Swap', 'Menu', '?', '+', '−', 'Journey', 'Main menu', 'Quit', 'Back', 'Done', 'Customize', 'How to play', 'Achievements', 'Records', 'Music', 'Sound', 'Speed', 'Play today', 'Sell', 'Skip', 'Save code', 'Restock', 'Train', 'Undo', 'Meet', 'Speak', 'Ask', 'Show', 'Edit'];

async function campaign(n){
  const g = await loadGame({seed:+SEED * 1000 + n});
  const {T, tick} = g;
  T(`window.__rej = []; window.addEventListener('unhandledrejection', e => window.__rej.push(String(e.reason && e.reason.stack || e.reason).slice(0, 400)))`);
  T(`{ const go = gameOver; gameOver = function(w){ window.__spWhy = String(w || '').slice(0, 60); return go.apply(this, arguments); }; const wb = winBlind; winBlind = function(){ if(B && !B.done && (B.mate || guardsLeft() === 0)) window.__spWon = 1; return wb.apply(this, arguments); }; }`);
  T(`localStorage.setItem('crownfall-tips', JSON.stringify({v2:1, g284:1, intro:1, skipped:1, shop:1, circuit:1, score:1}));try{const c=CrownfallCharacter.get();c.name='Tester';CrownfallCharacter.save(c)}catch(e){};title();`);
  const fights = []; let cur = null, steps = 0, idle = 0, last = '', moves = 0; const t0 = Date.now(); const shopLog = []; const keepAlive = setInterval(() => {}, 1000);
  const endFight = (won) => { if(!cur) return; cur.won = won; cur.score = cur.lastScore; fights.push(cur); cur = null; };
  while(Date.now() - t0 < +MIN * 60000){
    steps++;
    const st = JSON.parse(T(STATE));
    const key = JSON.stringify([st.h, st.root, st.btns.map(b => b.t), st.story, st.fight, st.busy, st.run]);
    idle = key === last ? idle + 1 : 0; last = key;
    if(idle > 1500){ const {btns, ...rest} = st; console.log('STUCK', JSON.stringify(rest), T(`JSON.stringify({play:app.classList.contains('play'),done:B&&B.done,roll:B&&B.roll,owes:B&&B.enemyOwes,hand:(document.getElementById('hand')||{}).textContent,en:B&&B.enPhase,err:window.__spErr,pw:B&&B.pendingWin,mate:B&&B.mate,dp:B&&B.defeatPending,lives:RUN&&RUN.lives,title:typeof onTitle!=='undefined'&&onTitle,app:app.className,body:[...document.body.children].map(e=>(e.id?'#'+e.id:'')+'.'+String(e.className).split(' ').join('.')).filter(x=>!/SCRIPT|STYLE/.test(x)),ck:B&&{ckFinal:B.ckFinal,final:typeof finalPhase==='function'&&finalPhase(),done:B.done,won:B.won},vict:[...document.querySelectorAll('.vict')].map(v=>v.className+' | '+v.innerHTML.replace(/<svg[\\s\\S]*?<\\/svg>/g,'').slice(0,600))})`)); break; }
    if(st.ending && fights.length && !cur && st.run && st.run.land === 'street' && st.run.ante === 1 && fights[fights.length - 1].land === 'throne'){ break; }
    if(T(`(() => { const k = [...document.querySelectorAll('.ending.ckrise .en-skip')].find(Boolean); if(!k) return false; k.click(); return true; })()`)){ await tick(100); continue; }   // cutscenes: skip them
    if(T(`(() => { const e = document.querySelector('.ending.en-wait'); if(!e) return false; e.dispatchEvent(new Event('pointerdown')); return true; })()`)){ await tick(120); continue; }   // ending lines: tap to read on
    { const se = T(`(()=>{ const x = (window.__spErr || '') + (window.__rej && window.__rej.length ? ' | ' + window.__rej.splice(0).join(' | ') : ''); window.__spErr = ''; return x; })()`); if(se) console.log('ERROR async', se.slice(0, 500)); }
    // which fight is live (each fight, retries included, gets its own tag)
    const fid = T(`B && !B.done && app.classList.contains('play') ? (B.__sp || (B.__sp = (window.__spN = (window.__spN || 0) + 1))) : 0`);
    if(cur && cur.id !== fid){
      const same = T(`!!(B && B.__sp === ${cur.id})`);
      if(same){ cur.lastScore = Math.max(cur.lastScore || 0, T('B.score')); cur.mated = T('!!B.mate'); }
      cur.why = T(`window.__spWhy || ''`); cur.wonSig = T(`!!window.__spWon`); T(`window.__spWhy = ''; window.__spWon = 0`);
      cur.after = T('RUN ? RUN.money : 0'); cur.livesAfter = T('RUN ? RUN.lives : 0');
      endFight(cur.wonSig || (!cur.why && cur.livesAfter >= cur.lives));   // no game over, no life lost (a cleared circuit resets the run's stats)
    }
    // a fight in progress
    if(st.fight && !st.modal){
      if(!cur){ cur = JSON.parse(T(`JSON.stringify({land:RUN.land, c:RUN.circuit, ante:RUN.ante, blind:RUN.blind, target:B.target, moves:B.moves, money:RUN.money, relics:RUN.relics.length, lives:RUN.lives, wins0:(RUN.stats && RUN.stats.wins) || 0, crowns:worldCrowns(), opp:(curPersona()||{}).name||''})`)); cur.id = fid; cur.used = 0; }
      cur.lastScore = Math.max(cur.lastScore || 0, T('B.score')); cur.guards = T('B.guardIds ? guardsLeft() : 0'); cur.left = T('B.moveLimit ? B.moves : null');
      if(st.story.length){ T(DISMISS); await tick(5); }
      if(T(`!!document.getElementById('inityes')`)){ T(`document.getElementById('inityes').click()`); cur.momentum = (cur.momentum || 0) + 1; await tick(5); continue; }
      const rps = st.btns.find(b => b.rps); if(rps){ T(`[...document.querySelectorAll('[data-rps]')][${Math.floor(Math.random() * 3)}].click()`); await tick(30); continue; }
      if(!st.myturn){ await tick(15); continue; }
      const m = T(PICK); if(!m){ await tick(20); continue; }
      const mv = JSON.parse(m);
      if(mv.swap){ cur.swaps = (cur.swaps || 0) + 1; T('swapMode=true;swapA=null;sel=null'); await T(`tapSquare(${mv.swap[0]})`); T(`tapSquare(${mv.swap[1]})`); await tick(10); continue; }
      if(moves % 7 === 6 && !globalThis.__rl){ globalThis.__rl = 1; moves++; T(`(()=>{ try{ save(); document.querySelectorAll('.modal').forEach(m=>m.remove()); title(); const c=document.getElementById('cont'); if(c) c.click(); else window.__spErr='no continue after reload'; window.__reloads=(window.__reloads||0)+1; }catch(e){ window.__spErr='reload '+e.message } })()`); await tick(30); continue; }
      globalThis.__rl = 0;
      moves++; cur.used++;
      T(`doMove(${mv.from}, ${mv.to}, 'Q').catch(e => window.__spErr = String(e))`); await tick(5);
      continue;
    }
    // walk scenes: press their button
    if(st.root === 'lwalk' || st.root === 'passage'){ const b = st.btns.find(b => !/skip/i.test(b.t)) || st.btns[0]; if(b) T(`[...document.querySelectorAll('.lwalk button, .passage button')].filter(b=>!/skip/i.test(b.textContent))[0]?.click()`); else T(`document.querySelector('.lwalk, .passage')?.click()`); await tick(20); continue; }
    if(st.story.length && !st.modal && st.root !== 'vict'){ T(DISMISS); await tick(20); continue; }
    // shop: buy, then leave
    if(st.run && st.run.inShop && !st.modal){ const bought = T(SHOP); if(bought){ shopLog.push(`${st.run.land}/${st.run.c} ${bought}`); await tick(5); continue; } }
    // choose a button like a player would
    const bt = st.btns; let pick = null;
    if(/Who carries/.test(st.h)) T(`(()=>{const i=document.querySelector('input');if(i&&!i.value){i.value='Tester';i.dispatchEvent(new Event('input',{bubbles:true}))}})()`);
    if(/difficulty/i.test(st.h) || bt.some(b => b.d)) pick = bt.find(b => b.d === DIFF);
    if(!pick && bt.some(b => b.id === 'new') && !bt.some(b => b.id === 'cont')) pick = bt.find(b => b.id === 'new');
    if(!pick) pick = bt.find(b => b.id === 'endbreak');
    for(const id of PRIORITY){ if(pick) break; pick = id === 'hg' ? bt.find(b => b.id === (Math.random() < 0.5 ? 'hgYes' : 'hgNo')) : bt.find(b => b.id === id); }
    if(!pick && /^Journey/.test(st.h)) pick = bt.find(b => b.t === 'Done');
    if(!pick && /Edict/.test(st.h)) pick = bt.find(b => !b.id) || bt[0];
    for(const s of STARTS){ if(pick) break; pick = bt.find(b => b.t.startsWith(s)); }
    if(!pick){ const ok = bt.filter(b => b.t && !AVOID.some(a => b.t.startsWith(a))); pick = ok.find(b => !b.ghost) || ok[0]; }
    if(!pick){ T(`(document.querySelector('.modal')||document.querySelector('#app')).click()`); await tick(30); continue; }
    T(`(()=>{const m=[...document.querySelectorAll('.modal, dialog[open]')].filter(e=>!e.hidden&&e.isConnected).pop();const r=m||[...document.querySelectorAll('.ending, .endhold, .lwalk, .passage, .vict')].filter(e=>e.isConnected&&e.querySelector('button')).pop()||document.querySelector('#app');
      const L=[...r.querySelectorAll('button, .ed-card, [data-rps]')].filter(b=>!b.hidden&&!b.classList.contains('out')&&b.isConnected&&!b.disabled);L[${pick.i}]?.click()})()`);
    await tick(20);
  }
  clearInterval(keepAlive);
  return {fights, shopLog, errors:g.errors, secs:Math.round((Date.now() - t0) / 1000), moves};
}

const all = [];
for(let n = 0; n < +RUNS; n++){
  const r = await campaign(n); all.push(r);
  console.log(`\n== campaign ${n + 1}: ${r.fights.length} fights, ${r.moves} moves, ${r.secs}s, page errors ${r.errors.length}`);
  for(const f of r.fights) console.log(`${f.won ? 'WON ' : 'LOST'} ${f.land.padEnd(8)} ${String(f.c).padEnd(8)} stage ${f.ante} fight ${f.blind}  score ${String(f.score).padStart(6)} / ${String(f.target).padStart(6)}  moves ${f.used}/${f.moves}${f.mated ? ' mate' : ''}  $${f.money}->${f.after}  lives ${f.lives}->${f.livesAfter}  tiles ${f.relics}${f.guards ? '  defenders left ' + f.guards : ''}${f.left === 0 ? '  out of moves' : ''}  ${f.opp}${f.why ? '  [' + f.why + ']' : ''}`);
  for(const e of r.errors.slice(0, 3)) console.log('ERROR', e);
}
const by = {};
for(const r of all) for(const f of r.fights){ const k = f.land; by[k] = by[k] || {n:0, won:0, ratio:0, money:0}; by[k].n++; by[k].won += f.won ? 1 : 0; by[k].ratio += f.score / f.target; by[k].money = Math.max(by[k].money, f.after || 0); }
console.log('\nLand       fights  won   avg score/target  top purse');
for(const [k, v] of Object.entries(by)) console.log(`${k.padEnd(10)} ${String(v.n).padStart(6)} ${String(Math.round(100 * v.won / v.n) + '%').padStart(5)}  ${(v.ratio / v.n).toFixed(2).padStart(16)}  $${v.money}`);
process.exit(0);
