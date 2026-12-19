// v388 other ways to win (take the marked piece / hold a center square) and Circuit Bosses that change at half the target.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=388&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(ante,obj,pcs,extra='')=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('medieval');newRun('downtown');RUN.gauntlet=false;RUN.ante=${ante};RUN.blind=2;B={rv:398,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,ai:{rating:1200,style:null}};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:sh||0,id:id++};});${obj?`B.obj=${obj};`:''}${extra}return 0})()`);
const base=[['e1','K','me'],['d1','Q','me'],['h8','K','en'],['d5','R','en'],['c6','N','en']];
// roughly half of Rival / Circuit Boss fights get one; never the Elite or intro
let got=0,kinds=new Set();for(let k=0;k<40;k++){setup(2,null,base,`RUN.circuit='c${k}';`);const o=JSON.parse(E('JSON.stringify(objOn())'));if(o){got++;kinds.add(o.k);}}
assert(got>=10&&got<=30,'about half: '+got);assert(kinds.has('mark')&&kinds.has('hold'));
setup(3,null,base);assert.equal(E('objOn()'),null);setup(1,null,base);assert.equal(E('objOn()'),null);
// mark: the best of R/B/N; taking it wins
setup(2,null,base,"RUN.circuit='x';B.obj={k:'mark',id:4,t:'R'};");assert.match(E('goalText()'),/TAKE ⌖ ROOK/);
assert.equal(E(`objAfterMove(B.board[${sq('c6')}])`),false);assert.equal(E(`objAfterMove(B.board[${sq('d5')}])`),true);
// hold: three of your turns in a row on the square; leaving it resets
setup(4,"{k:'hold',sq:"+sq('e4')+",n:0}",base);assert.match(E('goalText()'),/HOLD E4 0\/3/);
E(`B.board[${sq('e4')}]={t:'N',side:'me',id:50}`);assert.equal(E('objAfterMove(null)'),false);assert.equal(E('objAfterMove(null)'),false);
E(`B.board[${sq('e4')}]=null`);assert.equal(E('objAfterMove(null)'),false);assert.equal(E('B.obj.n'),0,'reset');
E(`B.board[${sq('e4')}]={t:'N',side:'me',id:50}`);E('objAfterMove(null)');E('objAfterMove(null)');assert.equal(E('objAfterMove(null)'),true);
// boss phase: at half the target the Circuit Boss turns hunter and stronger, once
setup(4,'null',base);E('B.score=2400;bossPhaseCheck()');assert.equal(E('!!B.phase2'),false);
E('B.score=2600;bossPhaseCheck()');assert.equal(E('B.ai.style'),'hunter');assert.equal(E('B.ai.rating'),1260);E('bossPhaseCheck()');assert.equal(E('B.ai.rating'),1260,'once');
setup(2,'null',base);E('B.score=2600;bossPhaseCheck()');assert.equal(E('!!B.phase2'),false,'Circuit Boss only');
assert(src.includes('if(objAfterMove(victim)){ save(); busy = false; return winBlind(); }'));
console.log('PASS: v388 marked piece / hold square wins (about half of Rival and Circuit Boss fights), Circuit Boss changes at half the target, version.');
// v402: Crown City's Circuit Bosses don't change halfway
{const E2=E;E2(`(()=>{setPack('street');RUN.land='street';RUN.ante=4;B.phase2=false;B.ai={rating:1200,style:null};B.score=2600;B.target=5000;bossPhaseCheck();return 0})()`);assert.equal(E2('!!B.phase2'),false,'Crown City: no halfway change');}
