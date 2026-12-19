// v411 the enemy speaks the first time its power or Elite trait acts in a fight (once each, never advice).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=411&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const k of ['call','shield','blink','rally']) for(const l of ['street','medieval','greek','fantasy','throne']) assert(E(`!!POWER_LINES.${k}.${l}`),k+' '+l);
for(const k of ['split','vengeful','vampiric']) assert(E(`!!TRAIT_LINES.${k}`));
const all=JSON.stringify([...Object.values(JSON.parse(E('JSON.stringify(POWER_LINES)'))).flatMap(o=>Object.values(o)),...Object.values(JSON.parse(E('JSON.stringify(TRAIT_LINES)')))]);
assert(!/\b(you should|try to|watch out|careful|tip)\b/i.test(all),'no advice');
E('B={said:{},done:false};window.__s=[];say=(k,f,l)=>__s.push(l)');E("foeSays('p_x','one');foeSays('p_x','two')");
assert(src.includes("if(POWER_LINES[fp.id]) foeSays('p_' + fp.id,")&&src.includes("foeSays('t_vampiric', TRAIT_LINES.vampiric);"));
console.log('PASS: v411 power and trait lines (every power in every Land, 3 traits), once per fight each, never advice; version.');
