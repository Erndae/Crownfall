const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=359&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const E=require('./test-support/game-runtime.cjs').testEval;
// Ernesto's report: the enemy King struck his Armored Rook although capturing it would have put that King in check.
// A King may only strike an Armored piece it could legally capture (an undefended one), on both sides.
const setup=(defended,side)=>E(`(()=>{const b=Array(64).fill(null);
  const me=${side==='en'?"'me'":"'en'"}, k=${side==='en'?"'en'":"'me'"};
  b[ix(3,3)]={t:'K',side:k}; b[ix(3,4)]={t:'R',side:me,sh:2}; b[ix(7,0)]={t:'K',side:me};
  ${defended?"b[ix(5,6)]={t:'B',side:me};":''}
  B={board:b,ep:[]}; return JSON.stringify(legalFor(b, ix(3,3)).includes(ix(3,4)));})()`);
assert.equal(setup(false,'en'),'true','an enemy King may strike an undefended Armored Rook');
assert.equal(setup(true,'en'),'false','an enemy King may NOT strike a defended Armored Rook (the bishop covers it)');
assert.equal(setup(false,'me'),'true','your King may strike an undefended Armored piece');
assert.equal(setup(true,'me'),'false','your King may not strike a defended Armored piece');
assert(src.includes("if(inCheck(applyMove(b, k, t), K0.side)) return [];   // v359"));
assert(src.includes("it can only attack a piece that isn’t defended."));
console.log('PASS: v359 a King can only strike an Armored piece it could legally capture (both sides); rules text; version.');
