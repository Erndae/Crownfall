const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=371&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const E=require('./test-support/game-runtime.cjs').testEval;
// story check: Ada is only named once you have asked her name at the gate (the gate scene already worked this way)
E(`ACH.ada_reply='title';`);
assert.equal(E(`OLD_GAME.street.who`),'the gate clerk');
assert(E(`OLD_GAME.street.ask`).startsWith('The clerk pulls a worn board'));
assert(!/\bAda\b/.test(E(`OLD_GAME.street.ask+OLD_GAME.street.win`)),'no Ada before her name is known');
assert.equal(E(`OUTFIT.pin.find(p=>p.id==='ledgerquill').name`),'The clerk’s ledger quill');
E(`ACH.ada_reply='name';`);
assert.equal(E(`OLD_GAME.street.who`),'Ada');
assert(E(`OLD_GAME.street.ask`).startsWith('Ada pulls'));
assert.equal(E(`OUTFIT.pin.find(p=>p.id==='ledgerquill').name`),'Ada’s ledger quill');
// the Crownless King waits on his throne: you come to him, he does not come to you
assert(src.includes("intro:'Every crown you carry was once mine. You have carried them all the way home.'"));
assert(!src.includes('I have come to take them back'));
console.log('PASS: v371 story check: Ada named only after you ask; the Crownless King’s opening line fits the climb; version.');
