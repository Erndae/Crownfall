// v405 Ernesto: remove the Gauntlet (Daily Run) mode.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=405&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("const MODE = 'campaign';")&&src.includes("if(rawGet('crownfall-mode') === 'gauntlet') rawSet('crownfall-mode', 'campaign');"),'anyone in the Daily Run comes back to the Campaign');
assert(!src.includes('id="gnew"')&&!src.includes('id="gcont"')&&!src.includes("goMode('gauntlet', 'new'));\n"),'no Daily Run buttons on the title');
console.log('PASS: v405 the Daily Run (Gauntlet) is removed from the title, and an old Daily Run save returns to the Campaign; version.');
