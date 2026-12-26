// v406 practice board: one rule at a time, nothing touches the campaign.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=406&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert.equal(E('PRACTICE.length'),12);   // v410: + arrow slits, altars
assert((src.includes('<button class="trow" id="pracb"><span>Practice</span>')||src.includes('<button class="tplaybtn" id="pracb">'))&&src.includes("if(pb) pb.onclick = () => practiceMenu();"));
assert(src.includes("function matchWrite(){ if(MATCH && (MATCH.ruler || MATCH.oldgame || MATCH.practice || (MATCH.online && /^solo/.test(MATCH.online.id || '')))) return;"),'practice is never saved');
assert(src.includes("if(MATCH.practice) return practiceResult();"));
assert(src.includes("if(MATCH && !MATCH.practice){ box.innerHTML = ''; return; }"),'practice shows its cards');
for(const f of ['foePowerOn','eliteTrait','objOn','hzOn']) assert(src.includes(`function ${f}(){\n  if(typeof B !== 'undefined' && B && B.prac)`)||src.includes(`function ${f}(){\n  if(typeof B !== 'undefined' && B && (B.prac ||`),f+' reads the lesson');   // (v438: hzOn also online)
console.log('PASS: v406 practice board (10 lessons, title row, never saved, own result screen, cards shown, lesson rules), version.');
