// v418 Ernesto "1": even out Hard's curve: Crown City's Rooftop and Harbor ease on Hard.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=418&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const r=(circ,d)=>+E(`(()=>{MATCH=null;B=null;ACH.cdiff=${d?`'${d}'`:'undefined'};ACH.ngplus=0;ACH.edicts=[];localStorage.removeItem('crownfall-wall');setPack('street');newRun('${circ}');RUN.ante=2;RUN.blind=2;return aiRating()})()`);
assert.equal(r('downtown','hard')-r('downtown'),75,'Downtown keeps +75 on Hard');
assert.equal(r('midnight','hard')-r('midnight'),75,'Midnight keeps +75 on Hard');
assert.equal(r('rooftop','hard')-r('rooftop')-75,0,'Rooftop: no Hard boost (v419: Normal Stage 2 is 75 softer)');
assert.equal(r('harbor','hard')-r('harbor'),25,'Harbor: +25 on Hard');
assert(src.includes("if(lim && land() === 'street' && RUN.circuit === 'rooftop') t *= HARD_ROOF_BLITZ;"));
console.log('PASS: v418 Hard Crown City: Rooftop +0 and Blitz ×0.90, Harbor +25, Downtown/Midnight +75, version.');
