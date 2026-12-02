// v308 Tiles wear out (every Land, campaign only): common 6 fights, uncommon 8, rare 10; one per campaign fight, won or
// lost; at 0 the tile crumbles; 30% cheaper; selling refunds by what is left; the store recharges to full.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=308&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({})};
E("MATCH=null;setPack('medieval');newRun('harbor');RUN.money=0;RUN.relics=['cavalry','diagonal'];RUN.rch={}");
assert.equal(+E("tileMax('cavalry')"),6);assert.equal(+E("tileMax('diagonal')"),8);
assert.equal(+E(`tileMax(RELICS.find(r=>r.r==='rare').id)`),10);
assert.equal(+E("tileLeft('cavalry')"),6,'a tile with no record (older saves, new tiles) is full');
// one fight each, won or lost
E('tileWear()');assert.equal(+E("tileLeft('cavalry')"),5);assert.equal(+E("tileLeft('diagonal')"),7);
// crumbles at 0, frees its slot, and says so on the next calm screen
E("RUN.rch.cavalry=1;tileWear()");assert.equal(E("RUN.relics.join()"),'diagonal');assert.equal(E("JSON.stringify(RUN.rch.cavalry??null)"),'null');
assert.deepEqual(JSON.parse(E('JSON.stringify(RUN.crumbled)')),[E("R('cavalry').name")]);
// prices: 30% cheaper; selling by what is left; recharge in proportion to what is missing
assert.equal(+E("tileCost('diagonal')"),Math.max(2,Math.round(7*0.7)));
E("RUN.rch.diagonal=4");assert.equal(+E("tileSellFor('diagonal')"),Math.floor(7/2*4/8));
const rc=+E("tileRechargeFor('diagonal')");assert.equal(rc,Math.max(1,Math.ceil(+E("price(tileCost('diagonal'))")*4/8)));
E("RUN.rch.diagonal=8");assert.equal(+E("tileRechargeFor('diagonal')"),0,'nothing to recharge when full');
// never in the Daily Run, Crown Matches or rematches
E("RUN.gauntlet=true;RUN.rch={};tileWear()");assert.equal(+E("tileLeft('diagonal')"),8);assert.equal(E('tileWears()'),false);E('RUN.gauntlet=false');
E("MATCH={}");assert.equal(E('tileWears()'),false);E('MATCH=null');
// fights left travel with the army between circuits and Lands
assert.equal(E("JSON.stringify(carryOfRun({roster:['K'],lv:{},relics:['diagonal'],rch:{diagonal:3},money:1}).rch)"),'{"diagonal":3}');
assert(src.includes('RUN.relics = carry.relics.slice(0, 5); RUN.rch = Object.assign({}, carry.rch || {});'));
// wired
assert(src.includes("thrallWin();   // v287\n  tileWear();   // v308")&&src.includes("ptelFlush('loss'); recFight(false); tileWear();"));
assert(src.includes('Recharge to ${mx} fights · $${rc}')&&src.includes('<i class="tleft">${left}</i>')&&src.includes(' · lasts ${tileMax(o.id)} fights'));
E('RUN=null');
console.log('PASS: v308 tiles wear out (6/8/10 fights by rarity, crumble, 30% cheaper, sell by what is left, recharge; campaign only; carried with the army)');
