// v382 Ernesto: the Market's Ruler challenges fold into one drawer; its bar says how many are still to win.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/outfitter.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=382&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('${challengeDrawer(vexShopButton()+bridgeShopButton()+studyOffers())}'),'all challenges inside the drawer');
assert(src.includes("chalDrawer.ontoggle=()=>{ CHAL_OPEN=chalDrawer.open; };")&&src.includes('dialog.remove(); CHAL_OPEN=true;'),'remembers open/closed, reopens after a challenge');
assert(css.includes('.chal-drawer>summary{')&&css.includes('.chal-new{'));
const E=require('./test-support/game-runtime.cjs').testEval;
const a=E(`challengeDrawer('<button><span>Win a random unowned Mythic tile</span></button><button><span>Completed · Replay for $5</span></button><button><span>Win $5</span></button>')`);
assert(a.includes('<span class="chal-new">2 to win</span>')&&!a.includes(' open>')&&a.includes('<details class="chal-drawer"'),'closed by default, counts what is left to win');
const b=E(`challengeDrawer('<button><span>Completed · Replay for $5</span></button>')`);
assert(b.includes('<span class="chal-done">1 completed</span>'));
assert.equal(E(`challengeDrawer('')`),'','no challenges, no drawer');
E('CHAL_OPEN=true');assert(E(`challengeDrawer('<span>Win $5</span>')`).includes('data-shop-anchor="challenges" open>'));
console.log('PASS: v382 Ruler Challenges drawer (closed by default, "N to win" badge, remembers open state, reopens after a challenge), version.');
