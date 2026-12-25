// v446: on iPhone Safari a match link shows a join code to enter in the Home Screen app (which gets "your move" alerts), or play here
// without alerts; Play a friend has "Join with a code", which takes a code with or without the space, or the whole link.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true,palette:()=>({})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=446&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("if(!rematch && !here && olIOSBrowser()) return olHandoff(id);"));
assert(src.includes('<button class="btn ghost" id="olcode">Join with a code</button>'));
const r=JSON.parse(E(`JSON.stringify([olCodeRead('fsdac 8yqyk'), olCodeRead('https://erndae.github.io/Crownfall/?join=fsdac8yqyk'), olCodeRead('FSDAC-8YQYK'), olCodeShow('fsdac8yqyk')])`));
assert.deepEqual(r,['fsdac8yqyk','fsdac8yqyk','fsdac8yqyk','fsdac 8yqyk']);
console.log('PASS: v446 iPhone Safari join-code hand-off, Join with a code (code, spaced, dashed or the whole link), version.');
