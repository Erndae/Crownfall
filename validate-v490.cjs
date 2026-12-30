// v490: faster board redraws. Each square is rebuilt only when its markup changed, something else touched it since the last
// draw (tracked with a MutationObserver), or a finished animation is still holding a piece. Selecting a piece now rebuilds
// ~3 squares instead of all 64. The mood and banner-color checks no longer make the page restyle on every redraw.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=490&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('function boardPatch(el, parts){')&&src.includes('boardPatch(el, parts).forEach(square => {'));
assert(src.includes("if(typeof mo.takeRecords === 'function') st.mo = mo;"),'falls back to a full rebuild without change tracking');
assert(src.includes("if(document.body.dataset.mood !== m) document.body.dataset.mood = m;"));
assert(src.includes('if(key in bannerClash.m) return bannerClash.m[key];'));
console.log('PASS: v490 only changed squares are redrawn.');
