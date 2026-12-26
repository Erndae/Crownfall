// v462: (1) a Final Stand now sends its exact squares, so the friend's phone replays the same stand (it used to work it out
// itself and could pick another square, leaving the two boards different until the next move repaired them);
// (2) new-player fixes: campaign tutorial cards (score target, lives...) never show in friend matches; the accept screen and the
// match bar name your friend; honest "if they turned on alerts" wording; "Copy code"; power chips fit small phones.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=462&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("B.olOut = {fs:1, pre:olSnap(), ff:fs.from, ft:fs.to, fk:fs.kb};"),'the stand is sent square for square');
assert(src.includes("{ff:mv.ff ^ 56, ft:mv.ft ^ 56, fk:mv.fk ^ 56}")&&src.includes("fs.from = p.ff, fs.to = p.ft, fs.kb = p.fk;"),'and replayed the same way');
assert(src.includes("if(olOn() && !['move', 'check', 'armor'].includes(key)) return;"),'no campaign tutorial in friend matches');
assert(src.includes("challenged you to a Crown Match. Checkmate wins; captures fill your Crown Meter for cards.")&&src.includes("If they turned on alerts, they got a notification too."));
assert(src.includes('id="olcopyfc">Copy code</button>')&&css.includes('.olpwc .olpw .pwn{display:none!important}'));
console.log('PASS: v462 Final Stand sent exactly, new-player fixes.');
