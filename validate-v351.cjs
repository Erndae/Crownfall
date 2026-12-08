const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=351&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// pictures come straight from the phone (a lasting art cache that updates never throw away), re-checked quietly in the background
assert(sw.includes("const ART = 'crownfall-art';"));
assert(sw.includes("} else if(url.origin === location.origin && isArt(url.pathname)){"));
assert(sw.includes("if(hit){ if(!fresh[url.pathname]){ fresh[url.pathname] = 1; e.waitUntil(check().catch(() => {})); } return hit; }"));
assert(/keys\.filter\(k => \/\^crownfall-v\\d\+\$\/\.test\(k\) && k !== VERSION\)/.test(sw),'only old build caches are dropped (the art cache stays)');
assert(!/crownfall-art/.test(sw.match(/filter\(k => [^)]*\)/)[0]));
// scripts/styles with the build number in their address come from the phone; the page itself still checks the network first
assert(sw.includes("} else if(url.origin === location.origin && url.searchParams.has('v')){"));
assert(sw.includes("// the page itself: network first so updates show up"));
// story art that was missing from the offline lists
for(const f of ['iron-hooks','iron-offer','iron-seam'])assert(sw.includes(`'./assets/story/${f}.webp'`));
for(const f of ['crown-of-crowns','obsidian-crown','shard-crown'])assert(sw.includes(`'./${f}.webp'`));
// every picture the game names is in one of the offline lists
const named=new Set([...(src+fs.readFileSync(__dirname+'/outfitter.css','utf8')+fs.readFileSync(__dirname+'/storybook.css','utf8')+fs.readFileSync(__dirname+'/city-board.css','utf8')).matchAll(/['"(]((?:\.\/)?(?:assets\/[\w\-\/]+|[\w\-]+)\.webp)['")]/g)].map(m=>m[1].replace(/^\.\//,'')));
const miss=[...named].filter(f=>fs.existsSync(__dirname+'/'+f)&&!sw.includes(`'./${f}'`));
assert.deepEqual(miss,[],'pictures missing from the offline lists');
console.log('PASS: v351 pictures load from the phone first (lasting art cache, background re-check); versioned scripts from the phone; missing story art cached; version.');
