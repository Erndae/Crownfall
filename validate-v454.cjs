// v454: Final Stand stays busy into the reply (a tap there sent a second move and stopped friend matches), friend-rules practice
// vs the computer (never on the server, never saved or counted), share-your-win picture, five friend match achievements.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=454&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("updateHud(); await enemyPhase(fs.to);   // v454")&&!src.includes("updateHud(); busy = false; await enemyPhase(fs.to);"),'Final Stand keeps the turn locked');
assert(src.includes("if(/^solo/.test(path)) return null;")&&src.includes("if(olSolo()) return olSoloPlan();"),'practice stays off the server');
assert(src.includes("(MATCH.online && /^solo/.test(MATCH.online.id || ''))"),'practice is never saved');
assert(src.includes("if(!olSolo()){ olRecord(win, how); olHistAdd(win, how); olRate(win, how); olAchWin(win, how); }"),'practice never counts');
assert(src.includes('id="pracol"')&&src.includes('id="olsolo"'),'practice is in Practice and in Play a friend');
assert(src.includes('id="olshw">Share your win')&&src.includes("'crownfall-win.png'"),'share a win');
const r=JSON.parse(E(`(()=>{ return JSON.stringify({ids:FRIEND_ACHS.map(a=>a.id), inAll:FRIEND_ACHS.every(a=>ACHS.includes(a)), lv:Object.keys(OL_SOLO_LV), r:OL_SOLO_LV.hard.r}); })()`));
assert.deepEqual(r.ids,['ol_first','ol_ten','ol_builds','ol_upset','ol_card','ol_week']); assert(r.inAll); assert.deepEqual(r.lv,['easy','normal','hard']); assert.equal(r.r,1500);
assert(src.includes("if(sc === 1 && theirs > mine) olAch('ol_upset');")&&src.includes("olFlush(); olAch('ol_card'); }"));
console.log('PASS: v454 Final Stand lock, friend-rules practice, share a win, friend achievements, version.');
