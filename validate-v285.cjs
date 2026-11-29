// v285 Backup reminder: after your first circuit (until the first backup), a Ruler defeated, or a campaign finished,
// the next calm screen offers to copy a Save code unless one was made since; copying or saving a file counts;
// "Don't remind me again" turns it off; the title's Save code button says when you last backed up. Per device only.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=285&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
E("localStorage.removeItem('crownfall-backup');MATCH=null;RUN=null");
assert.equal(E('backupAgo()'),'never backed up');
E("backupDue('You defeated Kingpin Vex')");assert.equal(E('bkGet().due.why'),'You defeated Kingpin Vex');
E('backupMark()');assert.equal(E('JSON.stringify(bkGet().due||null)'),'null','a backup clears what was due');assert.equal(E('backupAgo()'),'backed up today');
E('(()=>{const b=bkGet();b.at=Date.now()-3*864e5;bkSet(b);return 0})()');assert.equal(E('backupAgo()'),'backed up 3 days ago');
// not in the Daily Run or Crown Matches; not when turned off
E("RUN={gauntlet:true};backupDue('x');RUN=null");assert.equal(E('JSON.stringify(bkGet().due||null)'),'null');
E("MATCH={};backupDue('x');MATCH=null");assert.equal(E('JSON.stringify(bkGet().due||null)'),'null');
E("(()=>{const b=bkGet();b.off=1;bkSet(b);backupDue('x');return 0})()");assert.equal(E('JSON.stringify(bkGet().due||null)'),'null');
// never part of the save code (it belongs to this phone)
assert.equal(E("scKeep('crownfall-backup')"),false);
// wired
assert(src.includes("backupDue(`You defeated ${RULERS[l].name}`);   // v285"));
assert(src.includes("if(fresh && !(+bkGet().at)) backupDue('You conquered a circuit');"));
assert(src.includes("backupDue('You finished the campaign');   // v285"));
assert.equal((src.match(/setTimeout\(backupNudge, 900\);   \/\/ v285/g)||[]).length,3,'title, land page, stage map');
assert.equal((src.match(/backupMark\(\);/g)||[]).length>=4,true,'copy, copy-blocked, share file, download file, and the reminder itself');
assert(src.includes('Back up or move to another phone · ${backupAgo()}'));
assert(src.includes("if(document.querySelector('.modal, .vict, .ending, .coach, .landintro, .lachap, .carrive, .oppin, #splash, .lwalk, .passage') || app.classList.contains('play')) return false;"),'never over a story scene, a window or a fight');
E("localStorage.removeItem('crownfall-backup')");
console.log("PASS: v285 backup reminder (first circuit until a backup, Rulers, campaign end; copy/file count; can be turned off; device-only; last-backup line on the title)");
