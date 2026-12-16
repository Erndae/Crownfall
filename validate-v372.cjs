const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=372&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const E=require('./test-support/game-runtime.cjs').testEval;
// Ruler titles name their Land
const t=JSON.parse(E(`JSON.stringify(Object.fromEntries(Object.entries(RULERS).map(([k,r])=>[k,r.title])))`));
assert.deepEqual(t,{street:'Ruler of Crown City',medieval:'Ruler of the Iron Kingdom',greek:'Ruler of the Olympian Court',fantasy:'Ruler of the Shattered Realm',throne:'Ruler of the Fallen Throne'});
// no name is used twice inside a Land (circuits, circuit bonuses, cards, tiles, shop words)
const N=JSON.parse(E('JSON.stringify(NAMES)'));
for(const l of Object.keys(N)){const bag={};const add=(k,v)=>{if(!v)return;const n=v.toLowerCase().replace(/^the /,'').replace(/’s|'s/g,'');(bag[n]=bag[n]||[]).push(k)};
  for(const [c,[n,a]] of Object.entries(N[l].circ||{})){add('circuit '+c,n);add('bonus '+c,a)}
  for(const [k,v] of Object.entries(N[l].card||{}))add('card '+k,v);
  for(const [k,v] of Object.entries(N[l].relic||{}))add('tile '+k,v);
  for(const [k,v] of Object.entries(N[l].ui||{}))if(k!=='drill')add('ui '+k,v);
  const d=Object.entries(bag).filter(([,ks])=>ks.length>1);assert.deepEqual(d,[],l+' has a name used twice');}
// the check-the-King bonus has its own name in every Land
const jewel=Object.keys(N).map(l=>N[l].circ.rooftop[1]);assert.equal(new Set(jewel).size,jewel.length,jewel.join(', '));
assert.equal(N.greek.circ.rooftop[0],'Hall of Heroes');
console.log('PASS: v372 names: Ruler titles name their Land; no name used twice in a Land; a check-the-King bonus name per Land; Hall of Heroes; version.');
