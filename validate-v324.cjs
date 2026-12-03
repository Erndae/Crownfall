// v324 The very first campaign now arrives in Crown City before its first fight (the walk, Ada at the gate, the Land
// card), then plays "Everybody wants a crown…" and the fight. Before, that path skipped the Land page, so Ada first
// appeared after all of Downtown, at the start of Rooftop Kings. A second tap on Begin while arriving does nothing.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=324&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const fg=src.slice(src.indexOf('function firstGame(){'),src.indexOf('function firstGameOpen(){'));
assert(fg.includes("if(landChapter('street', null, firstGameOpen)) return;"),'arrive first');
assert(fg.indexOf("document.querySelector('.lwalk:not(.out), .lachap:not(.out), .vland')")>0,'no double start');
assert(src.includes('function landChapter(l, lines, after){')&&src.includes('if(after) setTimeout(after, 350);'),'the fight opens once the Land card is tapped away');
const op=src.slice(src.indexOf('function firstGameOpen(){'),src.indexOf('function howTo(){'));
assert(op.includes('Everybody wants a crown.')&&op.includes('startBlind();'));
console.log('PASS: v324 the first campaign arrives in Crown City before its first fight');
