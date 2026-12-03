// v325 The "Take the crown / Break the crown" card fits a brand-new Crownrunner after a turning of the Wheel where the
// last one wore the crown ("Someone stood here before you…"), the same way v314 varied the true ending's first lines.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=325&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const ch=src.slice(src.indexOf('function endingChoose(opts){'),src.indexOf('function fallenWas()'));
assert(ch.includes("W && W.branch === 'wore'; })() ? 'Someone stood here before you. You remember what it wanted.' : 'You have stood here before. You know what it wants.'"));
console.log('PASS: v325 the ending choice fits a new Crownrunner');
