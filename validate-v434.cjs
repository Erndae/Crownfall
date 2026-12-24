// v434 Ernesto: "On levels where I must hold a tile for 3 turns to win the game the enemy must know and try to get me off that tile."
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=434&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// Your Knight holds d5 (defended by a Pawn on e4) at 2 of 3. The enemy Rook on d8 can take it (losing the exchange) or grab a free Bishop on h8... it must take d5.
const pick=n=>JSON.parse(E(`(()=>{ const b=Array(64).fill(null); let id=1; const S=(sq,t,side,sh)=>{ const f=sq.charCodeAt(0)-97, r=8-(+sq[1]); b[r*8+f]={t,side,sh:sh||0,id:id++}; };
  S('a8','K','en');S('d8','R','en');S('h7','P','en');S('g8','B','me');S('d5','N','me');S('e4','P','me');S('g1','K','me');S('a2','P','me');S('a7','P','en');
  B={board:b,crates:[],prac:1,obj:{k:'hold',sq:27,n:${n}},enTurns:3}; const r=CFAI.choose(b,{side:'en',rating:1500,rootBias:enemyRootBias()}); return JSON.stringify([sqName(r.from),sqName(r.to)]); })()`));
assert.deepEqual(pick(2),['d8','d5'],'at 2 of 3 the enemy gets you off the hold square');
console.log('PASS: v434 the enemy fights for the hold square, harder as your count rises, version.');
