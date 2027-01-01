// v500 outfit fit check: the back satchel strap bends onto each outfit's shoulder, armored outfits keep their own
// gauntlets (no dye spilling onto the robe), and the Outfitter hides gear tabs that can't show on the outfit you wear.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'x',palette:'gold'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),css=fs.readFileSync(__dirname+'/outfitter.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=500);
const o=JSON.parse(E(`(()=>{ for(const items of Object.values(OUTFIT)) for(const i of items) ACH['outfit_owned_'+i.id]=1;
  const base={suit:'suit-none',cloak:'ash',bag:'courier',belt:'belt-courier',lantern:'lantern-none',mask:'mask-linen',glove:'glove-blue',boot:'boot-blue',pin:'oakmark'};
  const f=(w,front)=>runnerFigure({...base,...w},false,front);
  return JSON.stringify({cw:f({suit:'copperwing'}), gm:f({suit:'grandmaster'}), iw:f({suit:'ironwatch'}), ash:f({}), regF:f({suit:'regalia'},true), regB:f({suit:'regalia'}), ashF:f({},true)}); })()`));
assert(/back-bag-strap" style="transform:matrix/.test(o.cw)&&/back-bag-strap/.test(o.gm),'strap bent on Copperwing and Grandmaster');
assert(!/back-bag-strap/.test(o.iw)&&!/back-bag-strap/.test(o.ash),'outfits that already fit are untouched');
assert(/back-bag-strap[^>]*>[^]*data-pin|back-bag-strap[^>]*>[^]*oakmark/.test(o.cw),'keepsake pins ride on the bent strap');
assert(!/dye-glove/.test(o.regF)&&!/dye-glove/.test(o.regB),'Regalia keeps its own gauntlets'); assert(/dye-boot/.test(o.regF),'Regalia boots still take a color');
assert(/front-dye-glove/.test(o.ashF),'cloaks still take glove colors');
assert(css.includes('.back-bag-strap{transform-origin:0 40.69%'));
assert(src.includes("worn.suit==='regalia' ? ['belt','lantern','glove'] : ['belt','lantern','glove','boot','mask']"),'gear tabs follow the outfit');
console.log('PASS: v500 outfit fit: back strap on every shoulder, Regalia gauntlets, gear tabs match the outfit.');
