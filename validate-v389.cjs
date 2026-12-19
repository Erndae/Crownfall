// v389 board hazards: toll (Crown City), fog (the Road), crumbling (Fallen Throne).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=389&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const setup=(land,ante,extra='')=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('${land}');newRun('downtown');RUN.gauntlet=false;RUN.ante=${ante};RUN.blind=2;RUN.money=10;B={rv:398,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};
  B.board[60]={t:'K',side:'me',id:1};B.board[4]={t:'K',side:'en',id:2};${extra}return 0})()`);
setup('street',1);assert.equal(E('hzOn()'),null,'not the intro foe');
setup('medieval',2);assert.equal(E('hzOn().k'),'arrow','v410: every Land has one now');
// toll: $1 each time one of your pieces stops there, not for enemy pieces, once per stop
setup('street',2);let z=JSON.parse(E('JSON.stringify(hzOn())'));assert.equal(z.k,'toll');assert.equal(z.sq.length,2);
E(`B.board[${z.sq[0]}]={t:'N',side:'me',id:9};hzScan();hzScan()`);assert.equal(E('RUN.money'),9);
E(`B.board[${z.sq[0]}]=null;hzScan();B.board[${z.sq[0]}]={t:'N',side:'me',id:9};hzScan()`);assert.equal(E('RUN.money'),8,'again after leaving');
E(`B.board[${z.sq[1]}]={t:'N',side:'en',id:19};hzScan()`);assert.equal(E('RUN.money'),8,'enemy pays nothing');
// crumbling: first piece to stop loses all its Armor, then the square is gone
setup('throne',2);z=JSON.parse(E('JSON.stringify(hzOn())'));assert.equal(z.k,'crumble');assert.equal(z.sq.length,3);
E(`B.board[${z.sq[0]}]={t:'R',side:'en',id:9,sh:2};hzScan()`);assert.equal(E(`B.board[${z.sq[0]}].sh`),0);assert.equal(E(`hzActive(${z.sq[0]})`),false);
// fog: an enemy piece is hidden unless one of yours is next to it; fog stays in the upper half
setup('fantasy',2);z=JSON.parse(E('JSON.stringify(hzOn())'));assert.equal(z.k,'fog');assert(z.sq.every(i=>i>=16&&i<32));
const f=z.sq[0];E(`B.board[${f}]={t:'N',side:'en',id:9}`);assert.equal(E(`hzHidden(${f},B.board)`),true);
E(`(()=>{const [r,c]=rc(${f});const n=c<7?${f}+1:${f}-1;B.board[n]={t:'P',side:'me',id:10};return 0})()`);assert.equal(E(`hzHidden(${f},B.board)`),false);
setup('throne',2,"RUN.circuit='ruler';");assert.equal(E('hzOn()'),null,'not in Ruler fights');
assert(src.includes('hzScan();   // v389 board hazards')&&src.includes('hzScan();   // v389 board hazards (the enemy'));
console.log('PASS: v389 hazards: toll ($1 per stop, yours only), crumbling (Armor lost, square gone), fog (hidden until you are next to it), version.');
// v391: toll squares look like a cost (red stripes, red "−$1")
{const css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');assert(css.includes('#board .sq .hz-fx-toll{box-shadow:inset 0 0 0 2px #d9312b')&&css.includes('.hz-mark.toll{z-index:3;background:#a3130f'));assert(src.includes('class="hz-mark toll"')&&src.includes('>−$1</span>'));}
