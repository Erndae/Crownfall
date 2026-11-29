// v286 screen-check fixes: one "Tap to continue" on cards that have their own prompt; "Stage 1/4" on small phones;
// Crown Match names fit; the Journey's Campaign Record bar stays on one line; the Outfitter tab row shows it scrolls;
// the piece line drops its hint on small phones.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=286&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("const tapCue = el => { if(el && !el.querySelector('.tapcue, .otap, .ri-tap, .lc-tap')) el.insertAdjacentHTML"),'no second prompt');
assert(src.includes('`Stage ${RUN.ante}<i class="sof"> of ${nStages()}</i><i class="sofs">/${nStages()}</i>`'));
assert(css.includes('@media (max-width:360px){.pblind i.sof{display:none}.pblind i.sofs{display:inline}}'));
assert(src.includes("<b>${x.name.replace(/master$/, '&shy;master')}</b>")&&css.includes('.mdiffs .circ.mdiff b{font-size:clamp(13px,4.3vw,17px)'));
assert(css.includes('.jrecord b{white-space:nowrap'));
assert(css.includes('.fit-layout .fit-tabs button{flex:0 0 auto;padding-inline:12px}')&&css.includes('mask-image:linear-gradient(to right,#000 86%'));
assert(src.includes('${lc.ko} KOs<i class="lahint"> · tap name for profile</i></span>')&&css.includes('@media (max-width:360px){.pinfo .lacar i.lahint{display:none}}'));
console.log('PASS: v286 screen-check fixes (single tap prompt, Stage 1/4, Crown Match names, record bar, tab scroll cue, piece line)');
