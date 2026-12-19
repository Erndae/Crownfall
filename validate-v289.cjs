// v289 Ruler rematch: replay a beaten Land Ruler from the Journey as practice. Runs as a Crown Match, so the campaign
// save, lives, money, crowns, achievements, the Hunger and New Game+ are untouched; it is never saved (and never touches
// the Crown Match save). Ruler formation, rules, voice and Land; a full army for that Land; Easy/Normal/Hard.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=289&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({})};
// a full army for the Land, on the home squares
for(const [l,n] of [['street',9],['medieval',11],['greek',13],['fantasy',15]]){
  const r=JSON.parse(E(`(()=>{const x=rematchBoard('${l}');return JSON.stringify({n:x.roster.length,k:x.roster.filter(t=>t==='K').length,q:x.roster.filter(t=>t==='Q').length,sq:x.b.map((q,i)=>q?i:-1).filter(i=>i>=0).every(i=>i>=48)})})()`));
  assert.equal(r.n,n,l+' army size');assert.equal(r.k,1);assert(r.q<=1);assert.equal(r.sq,true,'all on the home rows');
}
// strength: Normal is the campaign Ruler, Easy is softer, Hard sharper; never above the engine maximum
for(const l of ['street','medieval','greek','fantasy']){const e=+E(`rematchRating('${l}','easy')`),n=+E(`rematchRating('${l}','normal')`),h=+E(`rematchRating('${l}','hard')`);
  assert.equal(n,+E(`AI_LADDER['${l}'][4]`));assert(e<n&&h>n&&h<=+E('AI_MAX'),l);}
// an Easy rematch also drops a Pawn from the formation; Normal doesn't
E("MATCH={ruler:'street',diff:'easy'};RUN={circuit:'ruler',land:'street'}");assert.equal(E('easyRuler()'),true);
E("MATCH={ruler:'street',diff:'normal'}");assert.equal(E('easyRuler()'),false);
// never saved, never the Crown Match save
E("localStorage.removeItem('crownfall-match');MATCH={ruler:'street',diff:'normal'};RUN={match:true,circuit:'ruler',land:'street'};B={board:[]};matchWrite()");
assert.equal(E("localStorage.getItem('crownfall-match')"),null);E('MATCH=null;RUN=null;B=null');
// the record per Ruler
E("localStorage.removeItem('crownfall-rematch-rec');rematchNote('greek',true);rematchNote('greek',false)");assert.deepEqual(JSON.parse(E('JSON.stringify(rematchRec())')),{greek:{w:2-1,n:2}});
// wired: Journey button for beaten Land Rulers only, the rematch keeps its Land's look, no money in a rematch, its own result
assert(src.includes("${won && REMATCH_LANDS.includes(l) ? `<button class=\"jrematch\" data-rm=\"${l}\">"));
assert(!E('REMATCH_LANDS.includes("throne")'),'the Fallen Throne is not offered');
assert(src.includes("if(RUN.match && (RUN.rematch || RUN.oldgame || (RUN.practice && RUN.land !== 'arena'))){ document.body.dataset.pack = RUN.land;"))   /* v339: the old game keeps its Land look too */;
assert(src.includes("if(RULE('tax') && !MATCH){"));
assert(src.includes("if(MATCH.ruler) return rematchResultShow();   // v289")&&src.includes("if(MATCH.ruler) rematchNote(MATCH.ruler, win);   // v289"));
assert(src.includes("if(RUN && !MATCH) save();   // the campaign in memory is safe in storage before the rematch takes the board"));
assert(src.includes("  return dicePanel();   // v413: every fight rolls the dice"),"v290 rematches roll the dice; v413 every fight does (Rock Paper Scissors retired)");
console.log('PASS: v289/v290 Ruler rematch (dice for who moves first) (full Land army, Ruler formation/rules/voice, Easy/Normal/Hard, never saved, campaign and Crown Match untouched, record per Ruler)');
