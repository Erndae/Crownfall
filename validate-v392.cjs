// v392 the enemy plays to the new rules: guards its marked piece, fights for the held square, keeps Armor off crumbling squares.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=392&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('dm:doubleMarch(), rootBias:enemyRootBias()};')||src.includes('dm:doubleMarch(), rootBias:rivalRootBias(enemyRootBias())};'));   // v495: rivals add their own nudge on top
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(land,pcs,extra)=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('${land}');newRun('downtown');RUN.gauntlet=false;RUN.ante=2;RUN.blind=2;B={board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:sh||0,id:id++};});${extra}return 0})()`);
const pick=(bias)=>JSON.parse(E(`(()=>{const o={side:'en',rating:1500,extra:specialMoves('en'),ref:CFAI.material(B.board),rng:()=>0.5,budgetMs:120${bias?',rootBias:enemyRootBias()':''}};const r=CFAI.choose(B.board,o);return JSON.stringify(r&&{from:r.from,to:r.to})})()`));
// marked Knight on f6 is attacked by your Bishop: with the rule it gets out (or is covered); without, it may not care
const P1=[['g1','K','me'],['b2','B','me'],['a1','R','me'],['g8','K','en'],['f6','N','en'],['a7','P','en'],['b7','P','en'],['h7','P','en']];
setup('greek',P1,"B.hz=null;B.obj={k:'mark',id:5,t:'N'};");
const r1=pick(true);
const safe=JSON.parse(E(`(()=>{const b=B.board.slice();b[${r1.to}]=b[${r1.from}];b[${r1.from}]=null;const at=b.findIndex(q=>q&&q.id===5);return JSON.stringify({at,hit:attacksOn(b,'me').includes(at),def:attacksOn(b,'en').includes(at)})})()`));
assert(!safe.hit||safe.def,'marked Knight kept safe: '+JSON.stringify({r1,safe}));
// held square e4 has your Knight on it; the enemy takes it when it can
const P2=[['g1','K','me'],['e4','N','me'],['g8','K','en'],['d5','P','en'],['a7','P','en'],['h6','R','en']];
setup('greek',P2,`B.hz=null;B.obj={k:'hold',sq:${sq('e4')},n:2};`);const r2=pick(true);assert.equal(r2.to,sq('e4'),'knocks you off the held square');
// crumbling: an Armored Rook does not step onto a crumbling square when another square is as good
const v=JSON.parse(E(`(()=>{setPack('throne');RUN.land='throne';B.obj=null;B.board=Array(64).fill(null);B.board[${sq('g1')}]={t:'K',side:'me',id:1};B.board[${sq('g8')}]={t:'K',side:'en',id:2};B.board[${sq('a5')}]={t:'R',side:'en',id:3,sh:2};
  B.hz={k:'crumble',sq:[${sq('d5')}],seen:{},gone:[]};const f=enemyRootBias();return JSON.stringify([f(${sq('a5')},${sq('d5')}),f(${sq('a5')},${sq('c5')})])})()`));
assert.equal(v[0],-140);assert.equal(v[1],0);
console.log('PASS: v392 enemy keeps its marked piece safe, takes your piece on the held square, keeps Armor off crumbling squares, version.');
