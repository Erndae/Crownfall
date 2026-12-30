// v458: no music in friend matches (or friend-rules practice); "Their last move" button replays the opponent's last move on the board;
// a used-up power chip reads "Used up" (it was clipped); no move alert while your friend has the match open (sent 45 s later if they leave first);
// an open, visible game window never gets a notification.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=458&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const E=require('./test-support/game-runtime.cjs').testEval;
E("musicOn=false;MATCH=null;newRun('downtown');B=null;RUN.ante=3;RUN.blind=2;sceneMusic('battle')");
assert.equal(E('MM.want'),'elite-standard');
E("sceneMusic('menu');musicRestart()");assert.equal(E('MM.want'),'silence','title with saved campaign');
for(const mode of ["MATCH={online:{role:'host'}}", "MATCH={practice:'shield'}", "MATCH=null;RUN.gauntlet=true"]){
  E(mode+";sceneMusic('battle');setMusicContext('elite-standard');musicRestart()");
  assert.equal(E('MM.want'),'silence',mode);
}
assert(src.includes('id="olLastBtn"')&&src.includes('function olLastMove()'),'last move button');
assert(src.includes("${D.icon} ${P.uses >= olPMax(P, D) ? 'Used up'"),'short used-up chip');
assert(src.includes("function olPingMove(O)")&&src.includes("Date.now() + (OL.skew || 0) - s < 40e3"),'no alert while your friend is watching');
assert(sw.includes("const on = cs.find(c => c.visibilityState === 'visible');"),'an open game window gets no notification');
console.log('PASS: v458 silent friend matches, last-move button, used-up chip, alerts only when away.');
