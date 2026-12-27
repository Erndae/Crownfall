// v469: screen readers: every board square says what's on it ("e2: your Pawn, 1 Armor, under attack", "e4: empty, you can move here")
// and each move or event is read aloud; sound settings: an Effects volume (music keeps its own) and All sounds / Key moments / No effects.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=469&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('role="button" aria-label="${CrownfallPolish.escape(sr)}"')&&src.includes("sr.setAttribute('aria-live', 'polite')"));
assert(src.includes("if(fxMode === 'off' || (fxMode === 'key' && !FX_KEY.has(k))) return;")&&src.includes('id="fxvol"')&&src.includes('data-fxm="${k}"'));
const synth=src.slice(src.indexOf('/* ---------- sound ---------- */'), src.indexOf('const fxs = {'));
assert(!/\.connect\((a|AC)\.destination\)/.test(synth.replace(/FXBUS\.connect\(a\.destination\)/,'')),'every effect goes through the effects volume');
console.log('PASS: v469 board read aloud, effects volume and modes.');
