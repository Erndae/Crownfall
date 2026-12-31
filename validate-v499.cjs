// v499 trim pass: main menu 12 → 8 (one Records button; How to play inside Practice), grouped Practice,
// one tiered Every Way achievement instead of 16, and an achievements screen in sections that also shows Rivals and the Daily puzzle.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=499&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const t=src.slice(src.indexOf('function title(){'),src.indexOf('/* v262 SAVE CODE'));
for(const id of ['lands','fgb','achb','how','campaign-record']) assert(!t.includes(`id="${id}"`),'gone from the main menu: '+id);
for(const id of ['olb','pracb','dailyb','rivalsb','recb','customCharacter','tsettings']) assert(t.includes(`id="${id}"`),id);
assert(src.includes('data-r="journey"')&&src.includes('data-r="ach"')&&src.includes('data-r="fg"')&&src.includes('data-r="rec"'),'Records holds all four');
assert(src.includes('id="praclearn"')&&src.includes("howTo(false)"),'How to play is in Practice');
assert(!src.includes('id="olsolo">'),'Play a friend no longer repeats the practice row');
const o=JSON.parse(E(`JSON.stringify({rv:RIVAL_ACHS.map(a=>a.id), all:ACHS.map(a=>a.id), groups:PRAC_GROUPS.flatMap(g=>g.ids), prac:PRACTICE.map(L=>L.id)})`));
assert(!o.rv.some(id=>/^rvb_/.test(id))&&['rv_ew4','rv_ew8','rv_ew16'].every(id=>o.rv.includes(id)),'one tiered Every Way');
assert.equal(o.rv.length,10); assert(o.all.length<=80,'fewer achievements: '+o.all.length);
const rest=['bomb','armor','free']; assert.deepEqual([...o.groups,...rest].sort(),o.prac.slice().sort(),'every lesson is still reachable');
E(`(()=>{ localStorage.setItem('crownfall-rivals',JSON.stringify({beat:{},tries:{},builds:Object.fromEntries(['penny','reginald','tilly','grub','dj'].map(k=>[k,{iron:1,cavalry:1,storm:1,twin:1}])),re:{}})); for(const k of ['rv_ew4','rv_ew8']) delete ACH[k]; rivalTiers(true); return 1; })()`);
assert.deepEqual(JSON.parse(E(`JSON.stringify([!!ACH.rv_ew4,!!ACH.rv_ew8])`)),[true,false],'tiers catch up from progress already made');
const ach=src.slice(src.indexOf('function achScreen(){'),src.indexOf('function achScreen(){')+4000);
for(const k of ["sec('Rivals'","sec('Daily puzzle'","sec('Friends'","sec('Campaign'","sec('Story'","sec('Board styles'"]) assert(ach.includes(k),k);
console.log('PASS: v499 trim: 8 main-menu buttons (Records hub, How to play in Practice), grouped Practice, tiered Every Way, sectioned achievements incl. Rivals and Daily puzzle.');
