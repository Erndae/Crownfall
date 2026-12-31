// v440: main menu: Play a friend and Practice as the big pair, Journey / Field guide / Achievements / Character as a 2x2 grid
// with drawn icons, New Campaign moved under the footer, a live Play a friend label, and a Back up now nudge after a week.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=440&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const t=src.slice(src.indexOf('function title(){'),src.indexOf('/* v262 SAVE CODE'));
assert(t.includes('<div class="tplay">')&&t.includes('<div class="tgrid">'));
for(const id of (t.includes('id="recb"')?['olb','pracb','recb','customCharacter','new','tsettings']:['olb','pracb','lands','fgb','achb','customCharacter','new','how','tsettings','campaign-record']))assert(t.includes(`id="${id}"`),id);   // v499: one Records button
assert(t.includes("n > 1 ? n + ' matches going' : n ? '1 match going' : 'Challenge a friend'"));
assert(t.includes(`<button class="tlink tnew" id="new">`),'New Campaign under the footer');
assert(!t.includes('new-campaign-row'),'no New Campaign row');
assert(t.includes("backupStale()")&&t.includes("$('#tback')")&&src.includes('const backupStale = () =>'));
for(const k of ['crown','book','trophy','duel','prac'])assert(new RegExp(k+":g\\(").test(src),k+' icon');
for(const r of ['.tplay{','.tgrid{','.tplaybtn','.ttile{','.tbacknudge{'])assert(css.includes(r),r);
console.log('PASS: v440 main menu: play pair, 2x2 collection with icons, New Campaign in the footer, live friend label, backup nudge, version.');
