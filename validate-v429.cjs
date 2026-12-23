// v429 Ernesto: "My character is not showing in the box" (the small battle portrait, #duelMe .dme-fig, on iPhone).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
const sb=fs.readFileSync(__dirname+'/storybook.css','utf8'),gp=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=429&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(sb.includes('body[data-pack] #app .dme-fig>.outfit-figure{left:-67.5%;transform:none;filter:none}'),'figure placed without transform/filter');
assert(sb.lastIndexOf('.dme-fig>.outfit-figure{left:-67.5%')>sb.indexOf(':is(.runner-portrait,.dme-fig)>.outfit-figure{'),'and after the shared rule');
assert(gp.includes('#app.duelslim .duelme .dme-fig{width:34px;min-height:0;border-radius:5px;border:1.5px solid #e8c25a;background:radial-gradient(ellipse at 43% 18%,#79664d,#302a2b 64%,#201c21)}'),'lit backdrop in the slim box');
console.log('PASS: v429 the battle portrait figure is drawn plainly (no transform/filter) on a lit backdrop, version.');
