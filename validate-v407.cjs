// v407 field guide: fills in as you meet powers, traits, hazards, goals and the dead.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=407&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("fg:() => fgGuide()")&&src.includes('data-r="fg"')||(src.includes('id="fgb"><span>Field guide</span>')||src.includes('id="fgb"><span class="tic">${TICON.book}</span><b>Field guide</b>'))&&src.includes("if(fb) fb.onclick = () => fgGuide();"));
E('ACH.fg={}');
E(`(()=>{MATCH=null;setPack('medieval');newRun('downtown');RUN.land='medieval';RUN.gauntlet=false;RUN.ante=2;RUN.blind=2;B={rv:407,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[]};B.board[60]={t:'K',side:'me',id:1};B.board[4]={t:'K',side:'en',id:2};B.board[3]={t:'R',side:'en',id:3};return 0})()`);
E('foePowerOn();objOn();hzOn()');const seen=JSON.parse(E('JSON.stringify(ACH.fg)'));
const fp=E('B.fp&&B.fp.id');if(fp) assert(seen['power_'+fp],'power met');
E("B.et={id:'hasty',id2:'vampiric',n:0,q:[]};B.prac={id:'traits'};eliteTrait()");assert(E("ACH.fg.trait_hasty&&ACH.fg.trait_vampiric"),'traits met');
E("B.prac=null;B.thralls=[];UNDEAD_BOSS[bossName(bossId())]=1;thrallMark({t:'N',side:'en',id:9},20)");assert(E('ACH.fg.dead'),'the dead met');
console.log('PASS: v407 field guide (title row, entries met in campaign and practice), version.');
