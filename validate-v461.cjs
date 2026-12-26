// v461: lighter first download. The four Land relic sheets were never shown anywhere, so they're no longer downloaded up front;
// the later Lands' opponent faces moved to the after-first-session top-up (and load on demand when shown before that).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=461&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const list=name=>{const s=sw.indexOf(`const ${name} = [`),e=sw.indexOf('];',s);return [...sw.slice(s,e).matchAll(/'(\.\/[^']+)'/g)].map(m=>m[1]);};
const core=list('FILES'),later=list('LATER');
for(const n of ['medieval','greek','fantasy','throne']) assert(!core.includes(`./assets/relics/${n}.webp`),'unused relic sheet not downloaded: '+n);
for(const n of ['iron-kingdom','olympian-court','shattered-realm','fallen-throne']) assert(later.includes(`./assets/opponents/${n}.webp`)&&!core.includes(`./assets/opponents/${n}.webp`));
for(const n of ['crown-city','road-company','road-opponents']) assert(core.includes(`./assets/opponents/${n}.webp`),'Crown City faces stay in the first download');
assert(sw.includes("redrawnArt.filter(path => FILES.includes(path))"),'install fetches only first-download art');
const mb=core.reduce((a,f)=>a+fs.statSync(__dirname+'/'+f.slice(2).split('?')[0]).size,0)/1e6; assert(mb<6.5,'first download '+mb.toFixed(2)+' MB');
console.log('PASS: v461 first download', mb.toFixed(2), 'MB (was about 8).');
