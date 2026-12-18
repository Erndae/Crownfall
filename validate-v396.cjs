// v396 Ernesto: a knockback look for ALL attacks on Armored pieces: a plain hit flings the attacker back off the Armor.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=396&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("const plain = kb == null && !(inCheck(nb0, 'me') && ckbSquare(B.board, from, asq) != null);"),'your plain hit is known before the lunge');
assert(src.includes("if(plain){ drawBoard(); try{ await knockFx(asq, from); }catch(e){} }"),'your attacker is flung back');
assert(src.includes("await enSafe('bounce fx', async () => { drawBoard(); try{ await knockFx(to, from); }catch(e){} kit.clap(0, 0.4);"),'the enemy attacker is flung back');
assert(src.includes("// v396: the Armored piece takes the hit"),'the Armored piece shudders on every hit');
// all four knockbacks from v390 still use it
for(const k of ['knockFx(asq, ckb)','knockFx(to, eckb)','knockFx(to, kb)','knockFx(asq, kb)']) assert(src.includes(k),k);
console.log('PASS: v396 every Armor hit (yours and the enemy\u2019s) gets the knockback look; version.');
