// v468: carry your online profile with your save. The save code already held the friend sign-in, profile and matches; now the
// game says so and guides the move from Safari to the Home Screen app: the install steps start with "Copy my save code",
// and a fresh Home Screen app offers "Played in Safari before? Bring my progress". The load summary shows your friend code.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=468&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const k=JSON.parse(E(`JSON.stringify(['cf151c-'+OL_AUTH_KEY,'cf151c-'+OL_PROFILE_KEY,'cf151c-'+OL_KEY,'cf151c-'+OL_PARK_KEY,'cf151c-'+OL_HIST_KEY].map(scKeep))`));
assert.deepEqual(k,[true,true,true,true,true],'the save code carries sign-in, profile, matches, waiting matches and history');
assert(src.includes('id="olsccopy">Copy my save code')&&src.includes('id="tbringgo"')&&src.includes("friend code ${olCodeFmt(op.code)}"));
console.log('PASS: v468 save codes carry your friend profile, and the game guides the move to the Home Screen app.');
