// v455: power moves look and sound like what they do. Rally: Pawns march one after another with a hop, a drum on each landing and a horn
// (campaign and friend matches); Blink: the two pieces flash and trade places; Shield Call: a ring closes on the piece with a metal ring;
// Backup in friend matches drops the Pawns in with the horn and drum. Friend-match powers used to be silent with a plain glow.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=455&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("async function showRally(destinations, message, dir = 8){")&&src.includes("kit.kick((at + hop * .82) / 1000, .34)"),'a drum on each Pawn landing');
assert(src.includes("fill:'backwards'"),'each Pawn waits on its old square until its turn');
assert(!/try\{ fxs\.rally\(\); \}catch\(e\)\{\}\s*await showRally/.test(src),'no drum roll out of step with the steps');
assert(src.includes("async function swapFx(i, j)")&&src.includes("async function shieldFx(i)"));
assert(src.includes("if(P.id === 'rally'){ await showRally(rally, msg, side === 'me' ? -8 : 8); }"),'friend-match Rally marches');
assert(src.includes("else if(P.id === 'call'){ try{ fxs.call(); }catch(e){} await arriveFx(rally); }"),'friend-match Backup drops in with sound');
assert(css.includes('.shield-ring')&&css.includes('prefers-reduced-motion:reduce){#board .sq .shield-ring'));
console.log('PASS: v455 Rally march with drums, Blink swap, Shield ring, Backup drop, with sounds in campaign and friend matches.');
