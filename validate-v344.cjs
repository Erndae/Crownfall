const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=344&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// title: one big button (Continue, or New Campaign on a fresh save), every other choice a row on one sheet, small links at the foot
const t=src.slice(src.indexOf('function title(){'),src.indexOf('/* v262 SAVE CODE'));
assert(t.includes('<section class="screen tsheet-screen"'));
assert(t.includes('<button class="btn contbtn tmaincta" id="cont">')&&t.includes("${camp.cont ? '' : `<button class=\"btn contbtn tmaincta\" id=\"new\">New Campaign"));
assert(t.includes('<div class="tsheet">')||t.includes('<div class="tgrid">'));   // (v440: a 2x2 collection grid)
for(const id of ['new',src.includes('id="recb"')?'recb':'lands',src.includes('id="recb"')?'recb':'achb','customCharacter',src.includes('id="recb"')?'tsettings':'how','tsettings'])assert(t.includes(`id="${id}"`)||(id==='recb'&&src.includes('id="recb"')),id);   // v499: Journey/Achievements live behind Records; How to play in Practice
assert(!/modecard|titlenav|gbtns/.test(t),'the old boxes are gone');
assert(t.includes('<div class="tfoot"><button class="tlink" id="how">How to play</button>')||t.includes('<div class="tfoot"><button class="btn ghost savecodebtn tsetbtn" id="tsettings">'));   // v499: How to play moved into Practice
// every handler is still wired
for(const h of (t.includes('id="recb"')?["$('#new').onclick","$('#tsettings').onclick","$('#recb')","$('#customCharacter').onclick"]:["$('#new').onclick","$('#how').onclick","$('#tsettings').onclick","$('#achb').onclick","$('#lands').onclick","$('#customCharacter').onclick"]))assert(t.includes(h),h);
// shop: the stall holds your tiles, cards, army and the Outfitter, below the sticky header
const sh=src.slice(src.indexOf('function shop(){'));const a=sh.indexOf('<div class="stall"'),inv=sh.indexOf('<div class="inv">'),fit=sh.indexOf('id="openOutfitter"'),head=sh.indexOf('<div class="shophead">');
assert(head>0&&head<a&&a<inv&&inv<fit,'header, then the stall with the inventory and the Outfitter');
assert(sh.includes("--stall-art:url('assets/intro/bg-${land()}.webp')"));
for(const l of ['street','medieval','greek','fantasy','throne'])assert(fs.existsSync(__dirname+'/assets/intro/bg-'+l+'.webp'),l);
for(const r of ['.tsheet{','.trow{','.tfoot{','.shopscr .stall{','.stall .relics::after{','.stall .apc{background:none!important'])assert(css.includes(r),r);
console.log('PASS: v344 one-sheet title screen and market-stall shop (same buttons and handlers, fewer boxes), version.');
