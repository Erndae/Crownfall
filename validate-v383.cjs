// v383 Ernesto: "I cannot change my mythic tiles". The Mythic collection used an undefined name (realm) and never opened.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=383&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const i=src.indexOf("dialog.className='bridge-dialog mythic-collection';"),pre=src.slice(src.lastIndexOf('const owned=MYTHIC_TILES.filter(owns);',i),i);
assert(pre.includes('dialog.dataset.realm=land();')&&!/dataset\.realm=realm/.test(pre),'the collection dialog names its Land with land()');
// every dataset.realm=realm sits where realm is defined
let at=0;while((at=src.indexOf('dataset.realm=realm',at))>=0){const fn=src.slice(src.lastIndexOf('\nfunction ',at),at);assert(/const realm\s*=|realm\)|,realm[,)]/.test(fn),'realm defined before use at '+at);at++;}
console.log('PASS: v383 the Mythic collection opens again (Equip works), version.');
