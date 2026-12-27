// v467: power chips drop the power's name (icon and count stay) when it would run under the VS block or the picture,
// both sides alike; tap a friend's name for options, including Remove from friends (tap twice); a friend code can't be used as a name.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=467&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(css.includes('.olpwc .olpw.tight .pwn{display:none!important}')&&src.includes("document.querySelectorAll('.olpwc .olpw').forEach(x => x.classList.add('tight'))"));
assert(src.includes('function olFriendMenu(uid)')&&src.includes('Remove from friends')&&src.includes("PUT', null).catch(() => {}); back(); };"));
assert.deepEqual(JSON.parse(E("JSON.stringify(['CEN-V25K','CENV25K','cen-v25k','Ernesto','ERNESTO','Liz','AB-1234'].map(olLooksLikeCode))")),[true,true,true,false,false,false,false]);
console.log('PASS: v467 chips fit, friend options and removal, no codes as names.');
