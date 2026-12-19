// v414 Ernesto: "in practice you should be able to pick who goes first or pick random it should not be a dice roll".
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=414&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const i=src.indexOf('function rollPanel(){');assert(src.slice(i,i+300).includes('if(B.prac) return pracFirstPanel();'),'Practice gets the picker');
const j=src.indexOf('function pracFirstPanel(){');assert(j>0);const f=src.slice(j,j+1800);
for(const k of ["data-first=\"rand\">Random<",'data-first="me"','data-first="en"','data-first="rand"',"B.enemyOwes = true","enemyPhase(-1)"]) assert(f.includes(k),k);
console.log('PASS: v414 Practice picker: me / enemy / random (no dice), version.');
