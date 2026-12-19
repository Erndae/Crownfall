// v410 hazards for the Iron Kingdom (arrow slits) and Olympian Court (temple altars).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=410&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(land,pcs,hz)=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('${land}');newRun('downtown');RUN.land='${land}';RUN.gauntlet=false;RUN.ante=2;RUN.blind=2;B={rv:410,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:sh||0,id:id++};});${hz?`B.hz=${hz};`:''}return 0})()`);
setup('medieval',[['e1','K','me'],['e8','K','en']]);assert.equal(E('hzOn().k'),'arrow');setup('greek',[['e1','K','me'],['e8','K','en']]);assert.equal(E('hzOn().k'),'altar');
const AR=`{k:'arrow',sq:[${sq('d4')},${sq('f4')},${sq('b5')}],seen:{},gone:[]}`;
// alone on a slit: shot down (no Armor) / Armor takes it
setup('medieval',[['e1','K','me'],['e8','K','en'],['d4','N','me']],AR);E('hzScan()');assert.equal(E(`B.board[${sq('d4')}]`),null,'shot down');
setup('medieval',[['e1','K','me'],['e8','K','en'],['d4','R','me',2]],AR);E('hzScan()');assert.equal(E(`B.board[${sq('d4')}].sh`),1,'Armor takes it');
// covered by a friend next to it: safe; enemy pieces too
setup('medieval',[['e1','K','me'],['e8','K','en'],['d4','N','me'],['c3','P','me']],AR);E('hzScan()');assert.equal(E(`B.board[${sq('d4')}].t`),'N','covered');
setup('medieval',[['e1','K','me'],['e8','K','en'],['f4','B','en']],AR);E('hzScan()');assert.equal(E(`B.board[${sq('f4')}]`),null,'enemy shot too');
// altar: first piece blessed once, then dark
setup('greek',[['e1','K','me'],['e8','K','en'],['d5','N','en']],`{k:'altar',sq:[${sq('d5')}],seen:{},gone:[]}`);E('hzScan()');assert.equal(E(`B.board[${sq('d5')}].sh`),1);assert.equal(E(`hzActive(${sq('d5')})`),false);
// AI: never steps alone onto a slit, likes an altar
setup('medieval',[['e1','K','me'],['e8','K','en'],['a8','R','en']],AR);assert(E(`enemyRootBias()(${sq('a8')},${sq('b5')})`)<=-400);
setup('greek',[['e1','K','me'],['e8','K','en'],['a5','R','en']],`{k:'altar',sq:[${sq('d5')}],seen:{},gone:[]}`);assert.equal(E(`enemyRootBias()(${sq('a5')},${sq('d5')})`),60);
for(const k of ['<b>arrow slits</b>','<b>temple altars</b>',"name:'Arrow slits'","name:'Temple altars'",'never stand under one alone','The altars bless whoever reaches them first']) assert(src.includes(k),k);
console.log('PASS: v410 arrow slits (shoot a lone piece, Armor takes it, cover saves it, both sides) and altars (bless the first piece once); AI aware; rules, guides, practice; version.');
