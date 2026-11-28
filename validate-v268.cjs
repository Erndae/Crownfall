// v268 The circuit arrival card closes on a tap. It is full-screen, so every tap lands on it, and the v154 rules swallow
// the click that follows a tap on a card; listening for click left it stuck once v265 removed its timer.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=268&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const n=src.indexOf('function circuitArrival(){'),body=src.slice(n,src.indexOf('\n}\n',n));
assert(body.includes("el.addEventListener('pointerdown', () => { if(performance.now() - t0 > 350) done(); });"),'arrival card closes on the tap itself');
assert(!body.includes("addEventListener('click', done)"),'not on a click the tap rules would swallow');
assert(src.includes("else if(x._gone && !x._ownTap) setTimeout(() => { if(x.isConnected && !x.classList.contains('out')) x._gone(); }, 0); }); return; }"),'any card that can close itself does on a tap inside it');
// no full-screen card waits only for a click
for(const m of src.matchAll(/className = '(carrive|landintro|lachap|recintro|oppin)[^']*'/g)){const s=src.slice(m.index,m.index+4000);const end=s.indexOf('tapTimer(');assert(end>0&&!/addEventListener\('click', (done|gone)\)/.test(s.slice(0,end)),m[1]+' closes on pointerdown');}
console.log('PASS: v268 the circuit arrival card (and every card) closes on a tap');
