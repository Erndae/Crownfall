// v304 minimalist title screen: music, sound, speed, volume and Save code move into one Settings window; the best-record
// line shows only once there is a record.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=304&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const t=src.slice(src.indexOf('function title()'),src.indexOf('function title()')+9000);
assert(t.includes('<button class="btn ghost savecodebtn tsetbtn" id="tsettings">Settings<small>')&&t.includes("$('#tsettings').onclick = () => titleSettings();"));
assert(!t.includes('id="mus"')&&!t.includes("musicControls('mvol')"),'no switches on the title itself');
const ts=src.slice(src.indexOf('function titleSettings()'),src.indexOf('function saveCodeScreen()'));
for(const id of ['mus','snd','spd','savecode','tsdone'])assert(ts.includes(`id="${id}"`),id);
assert(ts.includes("bindMusicControls(m, 'mvol');"));
assert(t.includes('${inC && (BEST.ante || BEST.hand || bestCampaign()) ? `<div class="bests">'));
console.log('PASS: v304 minimalist title (one Settings window for music, sound, speed, volume and Save code; best line only with a record)');
