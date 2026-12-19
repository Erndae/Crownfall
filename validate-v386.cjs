// v386 foe powers: Backup / Shield Call / Blink on a visible countdown.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=386&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(land,ante,pow,pcs,extra='')=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('${land}');newRun('downtown');RUN.gauntlet=false;RUN.ante=${ante};RUN.blind=2;B={rv:398,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:sh||0,id:id++};});${pow?`B.fp={id:'${pow}',next:FOE_POWERS['${pow}'].first,uses:0};`:''}${extra}return 0})()`);
// every Land gives its named foes a power from the Rival on; never the intro foe, Rulers or the Daily Run
setup('street',1,null,[['e1','K','me'],['e8','K','en']]);assert.equal(E('foePowerOn()'),null,'intro foe: none');
setup('street',2,null,[['e1','K','me'],['e8','K','en']]);assert.equal(E('foePowerOn()'),null,'Crown City Rival: none');
setup('street',4,null,[['e1','K','me'],['e8','K','en']]);assert(['call','shield','blink','bomb','rally'].includes(E('foePowerOn().id')),'Crown City Circuit Boss: yes');
setup('greek',2,null,[['e1','K','me'],['e8','K','en']]);assert(['call','shield','blink','bomb','rally'].includes(E('foePowerOn().id')));
setup('street',2,null,[['e1','K','me'],['e8','K','en']],'RUN.gauntlet=true;B.fp=null;');assert.equal(E('foePowerOn()'),null);
// Shield Call: the most valuable piece you attack gains 1 Armor at its turn; chip counts down
const pcs=[['e1','K','me'],['d1','Q','me'],['h8','K','en'],['d5','R','en'],['d7','N','en'],['a6','B','en']];
setup('medieval',3,'shield',pcs);assert.match(E('foePowChip()'),/Shield Call in 3/);
E('B.enTurns=2');E('foePowerTick()');assert.equal(E(`B.board[${sq('d5')}].sh`),0,'not yet');
E('B.enTurns=3');E('foePowerTick()');assert.equal(E(`B.board[${sq('d5')}].sh`),1,'Rook armored');assert.match(E('foePowChip()'),/in 4/);
// nothing to protect: tries again next move instead of wasting a use
setup('medieval',3,'shield',[['e1','K','me'],['h8','K','en'],['a6','B','en']]);E('B.enTurns=3');E('foePowerTick()');assert.equal(E('B.fp.uses'),0);assert.equal(E('B.fp.next'),4);
// Blink: a threatened piece trades places with a cheaper safe one, never giving check
setup('fantasy',3,'blink',[['e1','K','me'],['d1','Q','me'],['h8','K','en'],['d5','R','en'],['a7','P','en']]);E('B.enTurns=3');E('foePowerTick()');
assert.equal(E(`B.board[${sq('a7')}].t`),'R');assert.equal(E(`B.board[${sq('d5')}].t`),'P');assert.equal(E("inCheck(B.board,'me')"),false);
// Backup: squares shown 3 moves ahead, arrives once, never more than 16 pieces
setup('throne',2,'call',[['e1','K','me'],['h8','K','en']]);E('B.enTurns=1');assert.equal(E('Object.keys(callGraves(B.board)).length'),0,'not shown yet');
E('B.enTurns=2');assert.equal(E('Object.keys(callGraves(B.board)).length'),3);E('B.enTurns=5');E('foePowerTick()');assert.equal(E("B.board.filter(q=>q&&q.side==='en').length"),4);assert.equal(E('foePowerOn()'),null,'once');
assert(src.includes('await foePowerTick();   // v386 foe powers')&&src.includes('${foePowChip()}</span>'));
console.log('PASS: v386 foe powers (Backup, Shield Call, Blink) with countdown chip and Backup squares; intro/Rulers/Daily Run excluded; version.');
