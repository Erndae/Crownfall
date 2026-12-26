// v460: what-just-happened cards in the campaign too (enemy powers, traits, hazards, blasts, Thralls, cards, objectives; never in the
// Fallen Throne's last fight or the old game; placed above the board when there's no room below); Home Screen install nudge.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=460&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("if(oldGame() || (typeof RUN !== 'undefined' && RUN && RUN.circuit === 'ruler' && land() === 'throne')) return;"),'no cards in the last Throne fight (no spoilers)');
const r=JSON.parse(E(`(()=>{ const t=n=>{ const h=EV_WHY.find(([re])=>re.test(n)); return h?h[2]:null; };
  return JSON.stringify([t('Backup arrives: 2 enemy pieces'),t('Shield Call: enemy Rook gains Armor'),t('Enemy Rally · 3 pawns advance one square'),t('Powder Charge planted on c3: it blows in 3 enemy moves'),
    t('Vengeful: enemy Knight gains Armor'),t('The dead raise a Thrall: enemy Pawn'),t('Card: Powder Keg on d4'),t('Enemy reinforcements arrive'),EV_SKIP.test('Start of the round'),EV_SKIP.test('The King does not fall')]); })()`));
assert.deepEqual(r,['Backup','Shield Call','Rally','Powder Charge','Vengeful','Thrall','Card','Reinforcements',true,true]);
assert(src.includes("if(r && innerHeight - r.bottom < h + 8)"),'never over the board');
const i=JSON.parse(E(`(()=>{ localStorage.removeItem(INSTALL_KEY); const st=()=>installState(); installSnooze(7); const a=st(); installSnooze(7); installSnooze(7);
  return JSON.stringify({until:a.until>Date.now(), n:st().n, off:installNudgeOn()}); })()`));
assert.deepEqual(i,{until:true,n:3,off:false},'"Not now" waits a week; three times and it stops asking');
assert(src.includes("addEventListener('beforeinstallprompt'")&&src.includes('id="tinsgo"'));
console.log('PASS: v460 campaign event cards, Home Screen nudge.');
