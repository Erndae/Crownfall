// v394 answers to the newer threats: Grave Salt, Crossed Orders, Surveyor's Lantern.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=394&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const id of ['gravesalt','stall','lantern']){ assert(E(`!!C('${id}')`),id); assert(src.includes(`if(c.id === '${id}')`),id+' played'); }
for(const [id, old] of [['gravesalt','sacrificer'], ['stall','fortress'], ['lantern','shuffler']]){
  assert(E(`cardIllustration('${id}').includes('playbook-art') && cardIllustration('${id}') !== cardIllustration('${old}')`), id+' has its own art');
}
// only offered where they can matter
E("setPack('street');RUN={land:'street',circuit:'downtown',ante:2,blind:2,money:5,relics:[],roster:['K']}");
assert.equal(E("cardHere(C('lantern'))"),true);assert.equal(E("cardHere(C('gravesalt'))"),false);assert.equal(E("cardHere(C('stall'))"),false);
assert(src.includes('gen = CARDS.filter(c => !c.circuit && cardHere(c));')&&src.includes("CARDS.filter(c => !c.circuit && cardHere(c) && !G_MOVE_CARDS.includes(c.id))"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(land,extra)=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('${land}');newRun('downtown');RUN.gauntlet=false;RUN.ante=4;RUN.blind=2;B={rv:398,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};
  B.board[${sq('g1')}]={t:'K',side:'me',id:1};B.board[${sq('g8')}]={t:'K',side:'en',id:2};${extra}return 0})()`);
// Grave Salt: graves gone, nothing more rises
setup('throne',"UNDEAD_BOSS[bossName(bossId())]=1;thrallMark({t:'N',side:'en',id:9},"+sq('c6')+");");
assert.equal(E('Object.keys(thrallGraves(B.board)).length'),1);E("B.noRise=true;B.thralls=B.thralls.filter(t=>t.done)");
assert.equal(E('Object.keys(thrallGraves(B.board)).length'),0);E(`thrallMark({t:'B',side:'en',id:10},${sq('d6')})`);assert.equal(E('thrallList().length'),0);
// Crossed Orders: +3 on the countdown
setup('greek',"B.fp={id:'shield',next:3,uses:0};");assert.match(E('foePowChip()'),/in 3/);E('B.fp.next+=3');assert.match(E('foePowChip()'),/in 6/);
// Lantern: hazards off
setup('throne',`B.hz={k:'crumble',sq:[${sq('d4')}],seen:{},gone:[]};`);assert.equal(E(`hzActive(${sq('d4')})`),true);E('B.hzOff=true');assert.equal(E(`hzActive(${sq('d4')})`),false);
E(`B.board[${sq('d4')}]={t:'R',side:'en',id:5,sh:2};hzScan()`);assert.equal(E(`B.board[${sq('d4')}].sh`),2,'no crumbling while the Lantern is lit');
assert(src.includes("'This enemy has no power to delay.'")&&src.includes('The card is kept for later.'));
console.log('PASS: v394 Grave Salt, Crossed Orders, Surveyor’s Lantern (offered only where useful, kept if nothing to answer), version.');
