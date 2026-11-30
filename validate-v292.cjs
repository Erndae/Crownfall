// v292 minimalist Land page: shorter hero, a compact Ruler row (its rule on tap), a one-line army row, a slim circuit list
// where only the selected circuit shows its rule; the separate "Visit store" button is gone (Enter already opens the store).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=292&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const cs=src.slice(src.indexOf('function circuitSelect('),src.indexOf('function achScreen('));
assert(cs.includes('<button class="lrow lruler" id="lruler"')&&cs.includes("$('#lruler').onclick = () => showTip("),'compact Ruler row, rule on tap');
assert(cs.includes('<div class="lrow lcarry"><span class="lr-t"><small>Your army ${hearts(c.lives)}</small>')&&cs.includes('id="trainc"')&&cs.includes('id="fresh"'),'one-line army row keeps Barracks and Start over');
assert(cs.includes('${on ? `<span class="lc-rule">${c.ability}</span>` : \'\'}'),'only the selected circuit shows its rule');
assert(cs.includes('data-c="ruler"')&&cs.includes('id="cgo"'));
assert(!cs.includes('id="cshop"')&&!cs.includes('class="conqbar"')&&!cs.includes('class="rulerbox"')&&!cs.includes('Exclusive ${UI.card}s'),'the long blocks are gone');
assert(css.includes('.screen .landhero{height:clamp(120px,34vw,160px)}')&&css.includes('.lc.on{border-color:var(--cc)'));
console.log('PASS: v292 minimalist Land page (compact Ruler and army rows, slim circuit list, one Enter button)');
