// v385 Ernesto: the undead mechanic on more enemies, especially the Crownless King, with a countdown to the rising.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=385&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(land,circuit,extra='')=>E(`(()=>{MATCH=null;ACH.ngplus=0;setPack('${land}');newRun('${circuit}');RUN.gauntlet=false;RUN.ante=1;RUN.blind=2;B={board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0};let id=1;
  [['e1','K','me'],['d1','Q','me'],['e8','K','en'],['b4','N','en'],['g5','R','en'],['h7','P','en']].forEach(([s,t,side])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:0,id:id++};});${extra}return 0})()`);
const mark=()=>{E(`thrallMark(B.board[${sq('b4')}],${sq('b4')})`);E(`thrallMark(B.board[${sq('g5')}],${sq('g5')})`);return JSON.parse(E('JSON.stringify(thrallList())'));};
// an ordinary foe: nothing (cycle 0)
setup('greek','harbor');assert.equal(E('undeadFoe()'),0);assert.deepEqual(mark(),[]);
// an undead foe: one capture rises, after 3 enemy moves
setup('throne','downtown',"UNDEAD_BOSS[bossName(bossId())]=1;");
assert.equal(E('undeadFoe()'),1);let L=mark();assert.equal(L.length,1,'one Thrall');assert.equal(L[0].at,3,'rises after 3 enemy moves');
// the grave shows the countdown on an empty square, then disappears once it rises
let g=JSON.parse(E('JSON.stringify(thrallGraves(B.board))'));const gi=Object.keys(g);assert.equal(gi.length,1);assert.equal(g[gi[0]].left,3);assert.equal(E(`B.board[${gi[0]}]`),null);
E('B.enTurns=2');assert.equal(JSON.parse(E('JSON.stringify(thrallGraves(B.board))'))[gi[0]].left,1);
E('B.enTurns=3;thrallRise()');assert(E('B.board.some(q=>q&&q.thrall)'),'risen');assert.equal(E('Object.keys(thrallGraves(B.board)).length'),0);
// the Crownless King: two captures rise, faster
setup('throne','ruler',"RUN.bosses=['ruler'];");
assert.equal(E('isCrownless()'),true);assert.equal(E('undeadFoe()'),2);L=mark();assert.equal(L.length,2,'two Thralls');assert.equal(L[0].at,2,'faster');
// Daily Run / old game: never
setup('throne','ruler',"RUN.bosses=['ruler'];RUN.gauntlet=true;");assert.equal(E('undeadFoe()'),0);
// New Game+ 5 unchanged: two, after 2
E('ACH.ngplus=5');setup('greek','harbor','ACH.ngplus=5;');L=mark();assert.equal(L.length,2);assert.equal(L[0].at,2);
// the board draws a grave marker with the count
assert(src.includes('const graves = thrallGraves(displayBoard);')&&src.includes("cls.push('grave'); inner += `<span class=\"grave-mark\""));
assert(css.includes('#board .sq.grave .grave-mark b{'));
for(const n of ['Gallery Revenant','Stable Mourner','Pale Bridgekeeper','Debtor Wraith','The Hourglass Wraith','The Ruined Knight','The Ash Herald','The Hollow Crown','The Fallen Grandmaster']) assert.equal(E(`UNDEAD_BOSS[${JSON.stringify(n)}]`),1,n);
console.log('PASS: v385 undead foes raise 1 capture after 3 enemy moves, the Crownless King raises 2 after 2, NG+5 unchanged, grave countdown on the board, version.');
