// v284 First-fight guide: tutorial cards for moving, the enemy's reply, check, the move limit and lives (one per move,
// each waits for "Got it"); players who have played before skip them once; How to play can replay the tutorial;
// the guide's reading text is no longer caught by the Daily Run's all-caps style.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=284&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
for(const k of ['move','reply','check','blitz','lives']){assert.equal(E(`!!COACH.${k}`),true,k);assert.equal(E(`ONBOARD_KEYS.includes('${k}')`),true,k+' is a Tutorial card (Skip tutorial covers it)');}
assert.equal(E('COACH.move.pri > COACH.score.pri'),true,'how to move comes before scoring');
assert.equal(E("COACH.move.text()[0]"),'Make your move');
// triggers
assert(src.includes("if(!sv.move) coach('move'); if(blitzOn() && !sv.blitz) coach('blitz'); if(!sv.lives && !(RUN && RUN.gauntlet) && $('.pblind .hearts')) coach('lives');"));
assert(src.includes("if(!MATCH){ if(!sv.reply) coach('reply'); if(!sv.check && inCheck(B.board, 'me')) coach('check'); } }   // v284"));
// players who already played: marked once (g284); a brand-new player is not
const mig=src.slice(src.indexOf('(function migrateGuide(){'),src.indexOf('function replayTutorial(){'));
assert(mig.includes("if(exp) GUIDE_KEYS.forEach(k => sv[k] = 1);")&&mig.includes('sv.g284 = 1'));
// replay: clears every tutorial card except the opening scene, and Skip
E(`localStorage.setItem('crownfall-tips',JSON.stringify({v2:1,g284:1,intro:1,score:1,move:1,reply:1,skipped:1,cards:4,shop:1,marks:1}))`);E('replayTutorial()');
assert.deepEqual(JSON.parse(E('JSON.stringify(coachSeen())')),{v2:1,g284:1,intro:1,shop:1,marks:1});
assert(src.includes('<button class="btn ghost savecodebtn" id="gtut">Replay the tutorial<small>The tips come back in your next fight</small></button>'));
assert(css.includes('.guide .gbody{font-family:var(--body,system-ui,sans-serif);letter-spacing:normal;text-transform:none'));
console.log('PASS: v284 first-fight guide (move, reply, check, move limit, lives), once for new players, replayable from How to play; guide text readable');
