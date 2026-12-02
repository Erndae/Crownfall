// v273 Fewer screens at the start of a Land: the road story, the walk and the Land card are one scene; a new Land with
// only its first circuit open is entered straight away; no arrival card on a Land's first circuit (its rule is on the stage map).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=273&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("function landWalk(l, then, story){")&&src.includes("if(story && story.fold) then = () => {};"),'the walk can tell the story and the card');
assert(src.includes("if(!reveal()) finish();")||src.includes("if(!reveal()) conversation();"),'each line waits for a tap; the last tap begins (v307: by opening the arrival conversation)');
assert(src.includes("landWalk(l, show, {lines:lines || [], d:C.d, hint:"),'the Land card is told in the walk');
assert(src.includes("if(pc && pc !== 'ruler' && canEnter(PACK, pc) && conqCount(PACK) === 0){ const carried = !!getCarry(); newRun(pc); landChapter(PACK, lines) || landIntro(PACK);"),'straight into the only open circuit');
assert(src.includes("return landPassage(PACK, () => circuitSelect(PACK, startCircuit));"),'the old road page remains only as a fallback');
assert(src.includes("if(conqCount(l) === 0 && !landWon(l)){ RUN.csQuiet = RUN.circuit; save(); return; }"),'no arrival card on a Land’s first circuit');
assert(src.includes("${csQuietLine()}")&&css.includes('.cstrait{'),'its rule shows on the stage map');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({})};
const L=JSON.parse(E("JSON.stringify(passageLines('medieval'))"));assert(L.length>=3&&L.every(x=>typeof x==='string'&&!x.includes('{')),'the road story lines are filled in');
console.log('PASS: v273 one arrival scene (road story + walk + Land card), no circuit choice when only one is open, no arrival card on a Land’s first circuit');
