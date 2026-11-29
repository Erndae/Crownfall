// v282 Hunger's Thralls (New Game+ 5 and on): the first enemy piece you capture in each fight rises again for the enemy
// after its second reply, on its home rows near its old file, never giving check; take it again and it stays down.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=282&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(ng,pcs,extra='')=>E(`(()=>{MATCH=null;ACH.ngplus=${ng};setPack('greek');newRun('harbor');RUN.gauntlet=false;B={board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:0,id:id++};});${extra}return 0})()`);
const pcs=[['e1','K','me'],['d1','Q','me'],['e8','K','en'],['b4','N','en'],['g5','R','en'],['h7','P','en']];
// before cycle 5: nothing
setup(4,pcs);E(`thrallMark(B.board[${sq('b4')}],${sq('b4')})`);assert.equal(E('JSON.stringify(thrallList())'),'[]','cycle 4: no Thralls');
// cycle 5: marked on the first capture only, never a King, never in the Daily Run or a Crown Match
setup(5,pcs);E(`thrallMark(B.board[${sq('b4')}],${sq('b4')})`);
assert.deepEqual(JSON.parse(E('JSON.stringify(thrallList()[0])')),{t:'N',file:1,at:2,done:false});
E(`thrallMark(B.board[${sq('g5')}],${sq('g5')})`);E(`thrallMark(B.board[${sq('h7')}],${sq('h7')})`);assert.equal(E('thrallList().map(t=>t.t).join()'),'N,R','v283: the first two captures only');
setup(5,pcs,'RUN.gauntlet=true;');E(`thrallMark(B.board[${sq('b4')}],${sq('b4')})`);assert.equal(E('JSON.stringify(thrallList())'),'[]','not in the Daily Run');
setup(5,pcs,'MATCH={};');E(`thrallMark(B.board[${sq('b4')}],${sq('b4')})`);assert.equal(E('JSON.stringify(thrallList())'),'[]','not in Crown Matches');E('MATCH=null');
setup(5,pcs);E(`thrallMark(B.board[${sq('e8')}],${sq('e8')})`);assert.equal(E('JSON.stringify(thrallList())'),'[]','never a King');
setup(5,pcs);E(`(()=>{const v=B.board[${sq('b4')}];v.thrall=1;thrallMark(v,${sq('b4')});return 0})()`);assert.equal(E('JSON.stringify(thrallList())'),'[]','a Thrall taken again stays down');
// the rise: after the second reply, near its file on the home rows, never giving check
const rise=async(extraPcs,thr)=>{setup(5,pcs.filter(p=>p[0]!=='b4').concat(extraPcs||[]),`B.thrall=${JSON.stringify(thr)};`);};
rise([],{t:'N',file:1,at:2,done:false});E('B.enTurns=1');E('thrallRise()');assert.equal(E('thrallList()[0].done'),false,'not after the first reply');
E('B.enTurns=2');E('thrallRise()');
let at=+E('thrallList()[0].sq');assert.equal(at,sq('b8'),'a Knight rises on the back row at its own file');
assert.equal(E(`B.board[${at}].t+'|'+B.board[${at}].side+'|'+B.board[${at}].thrall`),'N|en|1');
E('thrallRise()');assert.equal(E('B.board.filter(q=>q&&q.thrall).length'),1,'only once');
// a Rook on the e-file would give check down an open file: it goes elsewhere
setup(5,[['e1','K','me'],['a8','K','en']],`B.thrall={t:'R',file:4,at:0,done:false};`);E('thrallRise()');at=+E('thrallList()[0].sq');
assert.notEqual(at%8,4,'never on the open file to the King');assert.equal(E('inCheck(B.board,"me")'),false,'never gives check');
// Pawns rise on rows 7 or 6, never the back row
setup(5,[['e1','K','me'],['a8','K','en']],`B.thrall={t:'P',file:3,at:0,done:false};`);E('thrallRise()');at=+E('thrallList()[0].sq');assert.equal(at,sq('d7'));
// a won fight never raises one
setup(5,[['e1','K','me'],['a8','K','en']],`B.thrall={t:'Q',file:3,at:0,done:false};B.won=true;`);E('thrallRise()');assert.equal(E('thrallList()[0].done'),false);
// wired: on your captures, after the enemy reply and before reinforcements; glow; told in the story
assert(src.includes("thrallMark(victim, to);   // v282 Hunger's Thralls"));
assert(src.includes("await thrallRise();   // v282 Hunger's Thralls (before reinforcements"));
assert(src.includes("if(p?.thrall && p.side === 'en'){ cls.push('thrall');"));
assert(src.includes('<li><b>Hunger’s Thralls</b>: the Hunger no longer lets the fallen rest.'),'the New Game+ offer');   // (v283: the first two, no points)
assert(src.includes("${next === THRALL_NG ? `<p class=\"ng-thrall\">${THRALL_STORY}</p>` : ''}"),'the story, when the sixth turning begins');
assert(src.includes("if(ngLevel() >= THRALL_NG) await E.say('Across the Lands, the Thralls fall still.")&&src.includes("if(ngLevel() >= THRALL_NG) await E.say('Every Thrall it ever raised kneels"),'both endings');
assert(fs.readFileSync(__dirname+'/gameplay-polish.css','utf8').includes('#board .sq.thrall::after'));
E('ACH.ngplus=0');
console.log("PASS: v282 Hunger's Thralls from New Game+ 5: first capture rises for the enemy after 2 replies (home rows, near its file, never check); stays down when retaken; never Daily/Matches; offer, story and endings");
