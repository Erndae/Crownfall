// v466: offline check + accessibility pass. Offline, Play a friend says you're offline and offers Try again and friend-rules
// practice (the campaign and Practice already work offline). Taller power chips (30px), the whole VS block opens the arena
// explanation, a 24px Crown Meter bar, 32px name/picture links (WCAG 2.2 target size).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=466&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("navigator.onLine === false) ? 'You’re offline. Friend matches need the internet; the campaign and Practice work without it.'"));
assert(src.includes('id="olsolo2">Practice friend rules offline')&&src.includes('id="olretry">Try again'));
assert(css.includes('button.olpw{min-height:30px')&&css.includes('.play .pbar.goal-button{min-height:24px}')&&css.includes('#olname,#olpic2{min-height:32px'));
console.log('PASS: v466 offline friends screen, bigger tap targets.');
