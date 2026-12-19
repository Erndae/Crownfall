// v409 What's new card (returning players, once), each Land's guide warns of its new threats, Scholar and Drilled.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=409&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const l of ['street','medieval','greek','fantasy','throne']) assert(E(`!!LAND_THREAT['${l}']`),l);
assert(src.includes('if(g) hint += `<span class="lw-guide">'),'shown on the Land card');
assert(src.includes('const WHATS_NEW = 409;')&&src.includes("ACH.whatsNew = WHATS_NEW; saveAch(); if(!returning) return;"),'once, returning players only');
assert(E("ACHS.some(a=>a.id==='sa_scholar')")&&E("ACHS.some(a=>a.id==='sa_drilled')"));
E('window.__u=[];unlockAch=(id)=>__u.push(id);ACH.fg={}');
assert.equal(E('FG_TOTAL()'),18);;E("Object.keys(FOE_POWERS).forEach(k=>fgSeen('power_'+k));Object.keys(ELITE_TRAITS).forEach(k=>fgSeen('trait_'+k));['toll','fog','crumble','arrow','altar','mark','hold'].forEach((k,i)=>fgSeen(i<5?'hz_'+k:'goal_'+k))");
assert(!E("__u.includes('sa_scholar')"));E("fgSeen('dead')");assert(E("__u.includes('sa_scholar')"),'Scholar when the guide is full');
assert(src.includes("if(PRACTICE.every(L => ACH.pracWon[L.id])) unlockAch('sa_drilled', false);"));
console.log('PASS: v409 What’s new (once, returning players), Land guides warn of new threats, Scholar and Drilled achievements, version.');
