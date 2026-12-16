const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=347&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// after a win: the banner pays out (no rewards card), Review the round is on the banner, the shop keeps a receipt
for(const k of ["if(quick && how !== 'review'){ sfx.coin(); return after(); }","const quick = !vRuler;","<span class=\"vpay\">Winnings <b class=\"money\">+$${pay.cash}</b></span><button type=\"button\" class=\"vrev\">Review the round</button>","return ov.dataset.rev ? 'review' : '';","if(how === 'review'){ const pk = m.querySelector('#peek'); if(pk) pk.click(); }","${winReceiptHTML()}${tileLowHTML()}${evStallHTML()}","lastWin = null; evDone = null;"])assert(src.includes(k),k);
// encounters are offers on the market stall; leaving passes; Crown Echoes (story) stay a scene
for(const k of ["if(e.a !== 'echo') return;   // v346","evStallBind();   // v346","$('#next').onclick = () => { evLeave();","data-evc=","data-evback"])assert(src.includes(k),k);
assert(!/setTimeout\(\(\) => showTip\(`<b>\$\{o\.b\}<\/b><br>\$\{note\}`\)/.test(src),'no tip card after choosing');
assert(css.includes('.shopscr .stall .evstall{')&&css.includes('.shopscr .stall .winrcpt{')&&css.includes('.vcard .vpay{'));
console.log('PASS: v347 fewer cards between fights: wins pay out on the banner (Review the round there), the shop keeps a receipt; encounters are offers on the market stall; version.');
