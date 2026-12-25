// v452: in a friend match you can leave for the main menu at any time, even while waiting on your friend's move
// (no more "Finishing turn…" lock), and the match menu says it's a friend match.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=452&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("|| (olOn() && !!OL.wait);   // v452"),'waiting on your friend never blocks leaving');
assert(src.includes("Play a friend · ${OL.wait ? 'your friend’s move' : 'your move'} · checkmate wins"),'the menu names the friend match');
assert(src.includes("olOpen() ? 'Leave for now (come back from the menu)'")||src.includes("olOn() ? 'Leave for now (come back from the menu)'"));
console.log('PASS: v452 leave a friend match any time and come back from Play a friend, menu label, version.');
