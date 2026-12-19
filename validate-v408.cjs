// v408 Hard eases its sharper AI to half in Crown City (+75 instead of +150); full from the Iron Kingdom.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=408&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('const HARD_STREET_AI = 75;'));
assert(src.includes("(cdiff() === 'easy' ? easyRating() : cdiff() === 'hard' && land() === 'street' ? hardStreetAI() : DX('rating'))"));   // (v418: per Circuit)
assert(src.includes('a sharper enemy AI (eased in Crown City)'));
console.log('PASS: v408 Hard AI +75 in Crown City, +150 after; difficulty text says so; version.');
