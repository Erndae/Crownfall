// v430 Ernesto: "I don't like the new chess piece design. Go back to the original design" (v426 had redrawn the silhouettes).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),pd=fs.readFileSync(__dirname+'/piece-designs.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=430&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(pd.includes(`P:'<circle cx="20" cy="12.5" r="5.2"/><path d="M13.5 31 Q14.5 22 17.5 18.5 L22.5 18.5 Q25.5 22 26.5 31 Z"/>'`),'original Pawn');
assert(pd.includes(`K:'<rect x="18.8" y="3.5" width="2.4" height="11"/>`),'original King');
assert(!pd.includes('M9.5 10.2L16 16.5L20 5L24 16.5'),'v426 Queen gone');
assert(src.includes(`const crown='<path fill="#fbd56b" d="M12 7 13 2.5 17 5 20 1 23 5 27 2.5 28 7 26 10 14 10Z"/>`),'original crown mark');
assert(!src.includes('class="edge-inlay"')&&!src.includes('class="thorn-vine"'),'v426 piece decorations gone');
console.log('PASS: v430 original piece designs restored, version.');
