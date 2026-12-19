// v387 Elite traits: Splitting, Vengeful, Ironclad on the Elite (stage 3) foe.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=387&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(ante,trait,pcs,extra='')=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('medieval');newRun('downtown');RUN.gauntlet=false;RUN.ante=${ante};RUN.blind=2;B={rv:398,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:sh||0,id:id++};});${trait?`B.et={id:'${trait}',n:0,q:[]};`:''}${extra}return 0})()`);
const base=[['e1','K','me'],['d1','Q','me'],['h8','K','en'],['d5','Q','en'],['c6','N','en'],['e6','B','en'],['a8','R','en']];
setup(2,null,base);assert.equal(E('eliteTrait()'),null,'only the Elite');
E("setPack('street');RUN.land='street';RUN.ante=3;B.et=undefined");assert.equal(E('eliteTrait()'),null,'not in Crown City');
setup(3,null,base);assert(['split','vengeful','ironclad','hasty','vampiric'].includes(E('eliteTrait().id')));
// Splitting: the Queen you take becomes two Bishops at the enemy's next move, once
setup(3,'split',base);E(`eliteMark(B.board[${sq('d5')}],${sq('d5')})`);E(`B.board[${sq('d5')}]={t:'Q',side:'me',id:90}`);
assert.equal(E('Object.keys(eliteGraves(B.board)).length'),2,'shown ahead');E('eliteTick()');
assert.equal(E("B.board.filter(q=>q&&q.side==='en'&&q.t==='B').length"),3);E(`eliteMark(B.board[${sq('a8')}],${sq('a8')})`);assert.equal(E('B.et.q.length'),0,'only once');
// Vengeful: a neighbor of the captured square gains Armor, the most valuable first
setup(3,'vengeful',base);E(`eliteMark(B.board[${sq('d5')}],${sq('d5')})`);E('eliteTick()');assert.equal(E(`B.board[${sq('c6')}].sh+B.board[${sq('e6')}].sh`),1);assert.equal(E('B.et.n'),1);
// Ironclad: Queen and Rooks start Armored
// direct: apply the ironclad init path
setup(3,null,base);E("(()=>{B.et=null;const orig=Object.keys(ELITE_TRAITS);let t=null;for(let k=0;k<40&&(!t||t.id!=='ironclad');k++){B.et=null;RUN.circuit='c'+k;t=eliteTrait();}return 0})()");
assert.equal(E('B.et.id'),'ironclad','found an ironclad circuit');{assert.equal(E(`B.board[${sq('d5')}].sh`),1);assert.equal(E(`B.board[${sq('a8')}].sh`),1);}
assert(src.includes('${sigChip()}${eliteChip()}${foePowChip()}')&&src.includes('eliteMark(victim, to);   // v387')&&src.includes('await eliteTick();'));
console.log('PASS: v387 Elite traits (Splitting shown ahead and once, Vengeful armors a neighbor, Ironclad starts Armored), Elite only, version.');
