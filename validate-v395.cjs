// v395 achievements and sounds for the newer mechanics.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=395&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const id of ['sa_hold','sa_called','sa_beforeact','sa_finalrest']) assert(E(`ACHS.some(a=>a.id==='${id}')`)||src.includes(`{id:'${id}'`),id);
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
E(`(()=>{window.__got=[];const u=unlockAch;unlockAch=(id,...a)=>{window.__got.push(id);};return 0})()`);
const setup=(land,ante,extra)=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('${land}');newRun('downtown');RUN.gauntlet=false;RUN.ante=${ante};RUN.blind=2;B={rv:398,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0,crates:[],moveCount:6};
  B.board[${sq('g1')}]={t:'K',side:'me',id:1};B.board[${sq('g8')}]={t:'K',side:'en',id:2};B.board[${sq('a8')}]={t:'R',side:'en',id:3};${extra}return 0})()`);
setup('greek',2,"B.obj={k:'mark',id:3,t:'R'};");E(`objAfterMove(B.board[${sq('a8')}])`);assert(E("window.__got.includes('sa_called')"));
setup('greek',2,`B.obj={k:'hold',sq:${sq('e4')},n:2};B.board[${sq('e4')}]={t:'N',side:'me',id:7};`);E('objAfterMove(null)');assert(E("window.__got.includes('sa_hold')"));
E('window.__got=[]');setup('greek',2,"B.fp={id:'shield',next:3,uses:0};");E('thrallWin()');assert(E("window.__got.includes('sa_beforeact')"));
E('window.__got=[]');setup('throne',2,"RUN.circuit='ruler';RUN.bosses=['ruler'];B.fp=null;");E('thrallWin()');assert(E("window.__got.includes('sa_finalrest')"));assert(!E("window.__got.includes('sa_unbroken')"),'Unbroken stays New Game+ 5');
// sounds
for(const k of ['call','shield','blink','trait','toll','crumble','win2']) assert(src.includes(`  ${k}:`)&&src.includes('const fxs = {'),k);
assert(src.includes("try{ (fp.id === 'bomb' ? fxs.fuse : fxs[fp.id])(); }catch(e2){}")&&src.includes('try{ fxs[z.k](); }catch(e){}')&&src.includes('try{ fxs.trait(); }catch(e2){}'));
console.log('PASS: v395 achievements (King of the Hill, Called Shot, Before They Act, Final Rest) and sounds for powers, traits, hazards, goals; version.');
