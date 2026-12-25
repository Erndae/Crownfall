// v450: profile pictures (your Character drawn small, a portrait from the game, or a photo), unlockable army colors with the reason
// shown, and your look sent with the match so your friend sees your colors (their own look stays put when the two would match).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'crimson',outline:'auto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#e8484f'}),
  clean:v=>v,paletteOf:id=>({crimson:{fill:'#e8484f',trim:'#2a0a0e'},cobalt:{fill:'#4f86f7',trim:'#0a1736'}})[id],outlineOf:()=>''};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),cs=fs.readFileSync(__dirname+'/character-style.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=450&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const k of ['frost','midnight','inferno','jade','amethyst','champion'])assert(new RegExp(k+":\\{name:'[^']+',fill:'#[0-9a-f]{6}',accent:'#[0-9a-f]{6}',trim:'#[0-9a-f]{6}',lock:'").test(cs),k);
assert(cs.includes("unlocks when you ${unlockWhy(id)}."),'a locked color says how to earn it');
assert(src.includes("hl:olLook()")&&src.includes("b:pick.build, l:olLook()"),'your look rides with the match');
const r=JSON.parse(E(`(()=>{ const out={};
  out.photo=olPicHTML({k:'photo',v:'data:image/jpeg;base64,AAAA'}).includes('<img'); out.bad=olPicHTML({k:'photo',v:'javascript:alert(1)'}).includes('olpfp king');
  out.ruler=olPicHTML({k:'ruler',v:'fox'}).includes('assets/rulers/fox.webp'); out.spoiler=olPicHTML({k:'ruler',v:'stag'}).includes('stag');
  out.mine=olLookColors({palette:'crimson'}); out.theirs=olLookColors({palette:'cobalt'}).fill;
  CrownfallUnlocks; out.why=CrownfallUnlocks.why('w5'); return JSON.stringify(out); })()`));
assert.deepEqual(r,{photo:true,bad:true,ruler:true,spoiler:false,mine:null,theirs:'#4f86f7',why:'win 5 friend matches'});
console.log('PASS: v450 pictures (safe photos, game portraits, no spoilers), unlockable colors with reasons, your colors online unless they match, version.');
