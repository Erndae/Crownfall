// v384 Ernesto: change the Mythic tile from the stage screen just by tapping it.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=384&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("bindRelicTips(app, null, blindSelect); bindArmy(app);"),'the stage screen can swap');
assert(src.includes("if(onSell || reopen){"),'collection opens in the shop or on the stage screen');
assert(src.includes("if(onSell) shop(); else reopen();"),'redraws the screen you are on');
assert(src.includes('data-close>${onSell ? "Back to shop" : "Close"}'));
// in a fight the tap still only shows what the tile does
assert(/\n  bindRelicTips\(app\);\n/.test(src),'fight screen unchanged');
console.log('PASS: v384 tap the Mythic tile on the stage screen to open the collection and Equip; fights unchanged; version.');
