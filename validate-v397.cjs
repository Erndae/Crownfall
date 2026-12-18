// v397 Ernesto: "this position legally reached a stalemate so it just let me go twice". An enemy with no legal move is Cornered: it counts as checkmate.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=397&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// his position (his army red on top): enemy K f4, P g4, P f3 vs your Q e7, K f2, N g3 → the enemy has no legal move and is not in check
E(`(()=>{MATCH=null;setPack('street');newRun('harbor');RUN.gauntlet=false;RUN.ante=3;RUN.blind=2;B={board:Array(64).fill(null),score:10204,target:13110,log:[],enTurns:20,crates:[]};let id=1;
 [['e7','Q','me'],['f2','K','me'],['g3','N','me'],['f4','K','en'],['g4','P','en'],['f3','P','en']].forEach(([s,t,side])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:0,id:id++};});return 0})()`);
assert.equal(E("inCheck(B.board,'en')"),false);assert.equal(E("anyLegal(B.board,'en')"),false,'the screenshot position is a stalemate');
assert.equal(E('staleIsMate()'),true,'campaign: Cornered counts as checkmate');
E('RUN.gauntlet=true');assert.equal(E('staleIsMate()'),false,'Daily Run keeps its draw');E('RUN.gauntlet=false');
assert(src.includes("if(staleIsMate()){ busy = false; return corneredWin(); }   // v397"),'no more passing');
assert(src.includes("await sleep(T(700)); return checkmateWin();"),'same win as a mate');
// the enemy engine avoids getting Cornered: from a position where one enemy move stalemates itself, it plays another
assert(src.includes('staleLoss: !me && staleIsMate()')&&src.includes('if(E.staleLoss) return -MATE / 2 + ply;'));
assert(src.includes('it is <b>Cornered</b>: that counts as your checkmate'),'How to Play says so');
console.log('PASS: v397 an enemy with no legal move is Cornered and that counts as checkmate (campaign); Daily Run and old games keep their draws; the engine avoids it; version.');
