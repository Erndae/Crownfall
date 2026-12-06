const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=340&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// the old game shows the guide face to face, like every campaign fight
assert(src.includes("const duel = duelOn() ? curPersona() : oldGame() ? oldGameFace() : null;"));
assert(src.includes("if(pp.oldgame) return `<span class=\"spk-face oface painted guide\""));
assert(src.includes("if(pp && pp.oldgame) return 'The old game';"));
// captured pieces: yours under your figure, the guide's in the guide's band; refreshed with the board
assert(src.includes('id="ogCapFoe"')&&src.includes('id="ogCapMe"')&&src.includes('if(oldGame()) oldGameCaps();   // v340'));
E("pieceSVG=(t,s)=>'<i>'+t+'</i>'");const caps=(board)=>{E(`MATCH={oldgame:'street'};B={board:${board}};document.getElementById=id=>window.__el[id]||(window.__el[id]={innerHTML:''});window.__el={};oldGameCaps()`);
  const n=id=>(E(`window.__el.${id}.innerHTML`).match(/class="ogc"/g)||[]).length; return [n('ogCapMe'),n('ogCapFoe')];};
assert.deepEqual(caps('matchStandardBoard()'),[0,0],'nothing taken at the start');
assert.deepEqual(caps('(()=>{const b=matchStandardBoard();b[3]=null;b[9]=null;b[50]=null;return b})()'),[2,1],'enemy Queen and Pawn taken; one of yours');
assert.deepEqual(caps("(()=>{const b=matchStandardBoard();b[48]=null;b[20]={t:'Q',side:'me',id:99};return b})()"),[0,0],'a promotion is not a capture');
assert(css.includes('.duelfoe .ogcap.foe{flex-basis:100%')&&css.includes('body.oldgame-on .pblind .rtag{color:#151217}'));
E('MATCH=null');
console.log('PASS: v340 the old game face to face (guide portrait, your Crownrunner) with each side’s taken pieces, promotion-safe, readable tag, version.');
