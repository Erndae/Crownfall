// v459: in friend matches and friend-rules practice, each special event (a power, a card, a board square, Armor stopping a hit,
// a Final Stand, check breaking Armor) pops up a small card: a mini board of the moment with the squares marked, what happened, and the rule.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=459&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("try{ if(olOn()) olExplain(B.log[B.log.length - 1]); }catch(err){}"),'every logged event is checked');
const r=JSON.parse(E(`(()=>{ const t=n=>{ const h=OL_WHY.find(([re])=>re.test(n)); return h?h[2]:null; };
  return JSON.stringify([t('Shield Call: your Pawn gains Armor'),t('Blink: your friend’s Queen on d4 trades places with the Pawn on c3'),t('Rally: 3 of your Pawns step forward'),
    t('Backup: 2 Pawns join your army'),t('Arrows: your Knight is shot down'),t('Altar: your Rook is blessed with Armor'),t('The floor crumbles. Once that piece leaves, the square is a hole'),
    t('Your Final Stand: Pawn e3 rushes to d4 and knocks the Queen back to d5'),t('Enemy: Rook attacks your Armored Queen and bounces off'),t('You: Queen to d4'),t('Initiative: you rolled 4')]); })()`));
assert.deepEqual(r,['Shield Call','Blink','Rally','Backup','Arrow slit','Temple altar','Crumbling floor','Final Stand','Armor holds',null,null]);
console.log('PASS: v459 what-just-happened cards for powers, board squares, Armor, Final Stand and cards (plain moves stay quiet).');
