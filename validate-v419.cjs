// v419 Ernesto "Ease it next": Crown City's Rooftop on Normal (and Easy): Stage 2 and Stage 4 enemies play 75 softer.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=419&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const r=(circ,ante,d)=>+E(`(()=>{MATCH=null;B=null;ACH.cdiff=${d?`'${d}'`:'undefined'};ACH.ngplus=0;ACH.edicts=[];localStorage.removeItem('crownfall-wall');setPack('street');newRun('${circ}');RUN.ante=${ante};RUN.blind=2;return roofEase()})()`);
assert.equal(r('rooftop',2),-75);assert.equal(r('rooftop',4),-75);assert.equal(r('rooftop',1),0);assert.equal(r('rooftop',3),0);
assert.equal(r('rooftop',2,'easy'),-75,'Easy too');assert.equal(r('rooftop',2,'hard'),0,'Hard unchanged (v418 tuned it)');assert.equal(r('harbor',2),0,'other Circuits unchanged');
assert(src.includes('+ wallEase() + roofEase() +'));
assert(src.includes("if(lim && land() === 'street' && RUN.circuit === 'rooftop') t *= HARD_ROOF_BLITZ;"),'Rooftop Blitz ×0.90 on every difficulty');
console.log('PASS: v419 Rooftop Stage 2 and 4 −75 on Normal/Easy, Hard and other Circuits unchanged, Rooftop Blitz x0.90 everywhere, version.');
{ const src2=require('node:fs').readFileSync(__dirname+'/index.html','utf8');
  assert(src2.includes("if(B && B.saidSet && !(B.saidSet instanceof Set)) B.saidSet = new Set(Array.isArray(B.saidSet) ? B.saidSet : []);"),'a reloaded fight no longer crashes the enemy lines');
  E(`(()=>{B={board:[],saidSet:{}};return sayPick({capture:['a','b']},'capture')})()`); console.log('PASS: v419 reloaded saidSet is repaired.'); }
{ const s3=require('node:fs').readFileSync(__dirname+'/index.html','utf8');
  assert(s3.includes("const wallKey = () => RUN ? [RUN.land, RUN.circuit, RUN.ante, RUN.blind].join('|') : '';")&&s3.includes('const k = wallKey(), w = wallGet();')&&s3.includes('w.k === wallKey() && w.n >= 3'),'the losing streak survives a Game Over that redraws the opponent');
  console.log('PASS: v419 losing-streak ease keyed by the fight slot.'); }
