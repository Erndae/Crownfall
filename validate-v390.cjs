// v390 Ernesto: knockbacks need their own look. Every knockback uses knockFx (burst + shards, board jolt, tumble, dust).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=390&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('async function knockFx(from, to){'));
assert(src.includes('try{ await knockFx(asq, ckb); }catch(e){}'),'you knock an enemy checker back');
assert(src.includes('try{ await knockFx(to, eckb); }catch(e){}'),'the enemy knocks your checker back');
assert(src.includes('try{ await knockFx(to, kb); }catch(e){}'),'the enemy King bounces off your Armor');
assert(src.includes('if(kb != null){ try{ await knockFx(asq, kb); }catch(e){} }'),'your King bounces off enemy Armor');
assert(!/animateMove\(asq, ckb\)|animateMove\(to, eckb\)/.test(src),'no more silent slides');
for(const k of ['.kb-burst{','.kb-shard{','.kb-dust{','.sq.kb-flash{','@keyframes kbBurst','@keyframes kbShard','@keyframes kbDust']) assert(css.includes(k),k);
assert(/if\(calm\)\{ sa\.classList\.add\('kb-flash'\)/.test(src),'reduced motion: a flash only');
console.log('PASS: v390 knockback effect on all four knockbacks, reduced-motion flash, version.');
