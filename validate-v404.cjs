// v404 more variety: Elite traits Hasty and Vampiric, enemy power Rally.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=404&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(land,ante,pcs,extra='')=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('${land}');newRun('downtown');RUN.land='${land}';RUN.gauntlet=false;RUN.ante=${ante};RUN.blind=2;B={rv:404,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:3,crates:[]};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:sh||0,id:id++};});${extra}return 0})()`);
// Hasty: Pawns step two from any row (yours too can't: only its own)
setup('medieval',3,[['e1','K','me'],['e8','K','en'],['c5','P','en'],['g4','P','me']],"B.et={id:'hasty',n:0,q:[]};");
assert.equal(E('doubleMarch()'),true);assert(JSON.parse(E(`JSON.stringify(legalFor(B.board,${sq('c5')}).map(sqName))`)).includes('c3'),'its Pawn steps two from c5');
E("B.et={id:'split',n:0,q:[]}");assert.equal(E('doubleMarch()'),false);
// Rally: Pawns that can step safely step together, not onto the last row, never giving check
setup('greek',2,[['e1','K','me'],['e8','K','en'],['a6','P','en'],['b5','P','en'],['c4','P','me'],['c5','P','en'],['h2','P','en'],['f3','P','en']],"B.fp={id:'rally',next:3,uses:0};");
E('foePowerTick()');const b=JSON.parse(E(`JSON.stringify(['a5','b4','c5','h2','f3','f2'].map(s=>{const q=B.board[${'(s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;})'}(s)];return q&&q.t+q.side[0]}))`));
assert.deepEqual(b,['Pe','Pe','Pe','Pe','Pe',null],'a6,b5 step; c5 blocked by c4; h2 would reach the last row; f3→f2 would give check');
assert.equal(E("inCheck(B.board,'me')"),false);
assert.deepEqual(JSON.parse(E("JSON.stringify(B.log.at(-1).x.rally)")).sort((a,b)=>a-b),[sq('a5'),sq('b4')]);
assert.match(E("B.log.at(-1).n"),/Enemy Rally · 2 pawns advance one square/);
setup('greek',2,[['e1','K','me'],['e8','K','en'],['c4','P','me'],['c5','P','en']],"B.fp={id:'rally',next:3,uses:0};");
E('foePowerTick()');
assert.equal(E('B.log.length'),0);assert.equal(E('B.fp.uses'),0);
// Vampiric: the capturing piece gains Armor, 4 times, up to 2 layers
assert(src.includes("if(lost && nw && nw.side === 'en' && nw.t !== 'K' && etHas('vampiric') && (et.vn || 0) < 4 && (nw.sh || 0) < 2){ nw.sh = (nw.sh || 0) + 1;"));
for(const k of ["hasty:   {name:'Hasty'","vampiric:{name:'Vampiric'","rally: {name:'Rally'","<b>Rally</b> steps all its Pawns","<b>Hasty</b> lets its Pawns","  rally:   () =>"]) assert(src.includes(k),k);
console.log('PASS: v404 Hasty (Pawns step two), Vampiric (capturer gains Armor), Rally (Pawns advance together, safely), rules text, version.');
