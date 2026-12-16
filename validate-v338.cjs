const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8');
const sw=fs.readFileSync(__dirname+'/sw.js','utf8');assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=338&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// Hoarder: +1 Brilliance per $4, capped at +10
const hoard=m=>E(`R('hoarder').on({money:${m}})`);
assert.equal(hoard(3),null);assert.equal(hoard(8).m,2);assert.equal(hoard(40).m,10);assert.equal(hoard(300).m,10,'a full purse no longer gives +75');
assert(E(`R('hoarder').desc`).includes('up to'));
// Chain Reaction ×2
assert.equal(E(`R('chain').on({streak:1}).x`),2);assert.equal(E(`R('chain').fx`),'×2');assert.equal(E(`R('chain').on({streak:0})`),null);
// outfit perks
const o=id=>JSON.parse(E(`JSON.stringify(OUTFIT.suit.find(i=>i.id==='${id}'))`));
const cw=o('copperwing'),iw=o('ironwatch'),rg=o('regalia');
assert.equal(cw.brilliance,2);assert(!cw.material);assert(cw.ability.includes('+2 Brilliance'));
assert.equal(iw.brilliance,2);assert.equal(iw.range,3);assert(iw.ability.includes('+2 Brilliance'));
assert.equal(rg.tactic,1);assert(!rg.piece&&!rg.brilliance);assert(rg.ability.includes('+10 Material on captures'));assert.equal(rg.cost,80);assert(rg.requiresEnding);
assert(src.includes("if(activeCampaignOutfit()?.tactic){ if(B.tac.n < TAC_MAX) B.tac.n++; else B.swaps++; }"),'Regalia: battle bonus, or swap at cap');
// nothing rewards King captures any more
assert(!/King(’s|'s)? (next )?captures?/.test(src.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'').match(/desc:'[^']*'|ability:'[^']*'|goal:'[^']*'/g).join(' ')),'no card, tile, circuit or perk text about King captures');
assert(!/a === 'K' && (isC|B\.kingX)/.test(src));
assert.equal(E(`R('royalguard').on({a:'K'})`),null);assert.equal(E(`R('royalguard').on({a:'Q'}).m`),6);
assert(E(`CIRCUITS.find(c=>c.id==='rooftop').ability`).includes('give check get ×2'));
assert(src.includes("if(check && isC('rooftop')){ mult *= 2;")&&src.includes("if(check && B.kingX){ mult *= B.kingX;"));
assert(src.includes("if(res.check && !res.rep) B.kingX = 0;"),'the Decree is spent on the check it boosted');
assert.equal(E(`CHALLENGES.kingcap.need`),2);assert(E(`CHALLENGES.kingcap.check`));
assert(E(`ACHS.find(a=>a.id==='rt_king').desc`).includes('check 5 times'));
assert(src.includes("RUN.stats.checks = (RUN.stats.checks || 0) + 1; if(RUN.stats.checks >= 5) unlockAch('rt_king');"));
console.log('PASS: v338 balance: Hoarder capped at +10, Chain Reaction ×2, Copperwing / Ironwatch +2 Brilliance, Regalia +10 Material; King-capture rewards now reward checks (Rooftop, Royal Decree, King’s Hand, Royal Hunt), Royal Guard Queen +6, version.');
