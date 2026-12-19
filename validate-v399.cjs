// v399 Ernesto: a piece coming back needs its own visual, not just appearing: riseFx (seal, mist, climbs out of the square).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=399&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('async function riseFx(i, side){'));
assert(src.includes("try{ await riseFx(revived, 'me'); }catch(e){} pop(revived, 'Rises again!', 'fxg');"),'your Undead army piece climbs back (gold)');
assert(src.includes("try{ await riseFx(i, 'en'); }catch(e3){}   // v399"),'a Thrall climbs out (green)');
for(const k of ['.rise-seal{','.rise-seal.rise-en{','.rise-seal.rise-me{','.rise-mist{','@keyframes riseSeal','@keyframes riseMist','.sq.rise-calm.rise-me{']) assert(css.includes(k),k);
assert(/if\(calm\)\{ sq\.classList\.add\('rise-calm', col\)/.test(src),'reduced motion: a glow only');
console.log('PASS: v399 rising effect for your returning piece (gold) and Thralls (green), reduced-motion glow, version.');
