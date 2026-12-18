// v393 How to Play and the Board key cover the new mechanics.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=393&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("${sec('Enemy powers, traits & hazards', `"));
for(const w of ['<b>Backup</b>','<b>Shield Call</b>','<b>Blink</b>','<b>Splitting</b>','<b>Vengeful</b>','<b>Ironclad</b>','<b>Take ⌖</b>','<b>Hold</b>','<b>toll squares</b>','<b>crumbling squares</b>','<b>Knockback:</b>']) assert(src.includes(w),w);
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('throne');newRun('downtown');RUN.gauntlet=false;RUN.ante=4;RUN.blind=2;B={board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};
  B.board[${sq('g1')}]={t:'K',side:'me',id:1};B.board[${sq('g8')}]={t:'K',side:'en',id:2};B.board[${sq('a8')}]={t:'R',side:'en',id:3};
  UNDEAD_BOSS[bossName(bossId())]=1;B.obj={k:'mark',id:3,t:'R'};B.fp={id:'shield',next:3,uses:0};B.hz={k:'crumble',sq:[${sq('d4')}],seen:{},gone:[]};thrallMark({t:'N',side:'en',id:9},${sq('c6')});return 0})()`);
const ks=JSON.parse(E('JSON.stringify(boardMarks().map(m=>m.k))'));
for(const k of ['grave','power','mark','crumble']) assert(ks.includes(k),k+' in '+ks);
assert.match(E(`boardMarkAt(${sq('a8')})`),/Take it to win/);assert.match(E(`boardMarkAt(${sq('d4')})`),/Crumbling square on d4/);
const g=E('Object.keys(thrallGraves(B.board))[0]');assert.match(E(`boardMarkAt(${g})`),/rises again for the enemy/);
console.log('PASS: v393 How to Play section and Board key rows (and square taps) for graves, backup, powers, traits, goals, hazards; version.');
