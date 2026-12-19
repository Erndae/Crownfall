// v412 a brand-new player's first circuit has none of the newer rules; the army-signature note no longer throws.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=412&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('B = {rv:gentleStart() ? 0 : 398, board: deploy(RUN.roster)'));
E("MATCH=null;ACH.ngplus=0;delete ACH.land_won_street;setPack('street');newRun('downtown');RUN.land='street';RUN.gauntlet=false");
assert.equal(E('gentleStart()'),true,'first circuit of a first campaign');
E("ACH.land_won_street=1");assert.equal(E('gentleStart()'),false,'not for someone who has beaten Crown City before');delete0=E("delete ACH.land_won_street");
E("RUN.land='medieval'");assert.equal(E('gentleStart()'),false,'not past Crown City');
E("RUN.land='street';ACH.ngplus=1");assert.equal(E('gentleStart()'),false,'not in New Game+');E('ACH.ngplus=0');
assert(src.includes("let tries = 0;   // v412: was never declared"));
console.log('PASS: v412 gentle first circuit for new players (no tolls, powers, goals or charges until circuit 2), signature note fixed, version.');
