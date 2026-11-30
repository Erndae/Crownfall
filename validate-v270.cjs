// Permanent outfits share one wallet debit with a recoverable ownership receipt.
const assert = require('node:assert/strict');
const c = require('./test-support/game-runtime.cjs');
const E = c.testEval;
E("MATCH=null; newCampaign(); newRun('downtown'); RUN.money=50; save()");
const buy = () => E('payForOutfit(OUTFIT.bag[2])');
assert(buy());
assert.equal(E('RUN.money'),14);
assert.equal(E('RUN.stats.spent'),36);
assert(!buy(), 'owned gear cannot be charged twice');
E("delete ACH.outfit_owned_iron; saveAch(); loadRun()");
assert(E('outfitOwned(OUTFIT.bag[2])'), 'a receipt repairs a missing collection entry');
assert.equal(E('RUN.money'),14);
assert(!E('payForOutfit(OUTFIT.bag[3])'), 'insufficient funds');
E("ACH.outfit_worn_bag='iron'; saveAch(); newCampaign()");
assert.equal(E('wornOutfit().bag'),'iron');
E("newRun('downtown'); RUN.money=40; save(); const disk=JSON.parse(localStorage.getItem('gambit-run'));disk.RUN.money=4;localStorage.setItem('gambit-run',JSON.stringify(disk))");
assert(!E('payForOutfit(OUTFIT.cloak[1])'), 'a stale wallet cannot overwrite a newer save');
assert.equal(E('RUN.money'),40);
E("ACH[landCrownId('greek')]=1");
const figure=E('runnerFigure()');
assert(figure.includes('charm-greek.webp') && !figure.includes('charm-street.webp'));
assert(figure.includes('outfit/runner-iron.webp'), 'v293+: the worn satchel is a fitted layer on the painting');
E("ACH.outfit_worn_cloak='ivory'");
assert.equal(E('wornOutfit().cloak'),'ash','unowned outfits fall back to the starter gear');
console.log('PASS: outfit price, duplicate charge, insufficient funds, receipt recovery, stale wallet, persistent gear and earned crown identities.');
for (const bag of E('OUTFIT.bag.map(item=>item.id)')) {
  const model = E(`runnerFigure({...wornOutfit(),bag:${JSON.stringify(bag)}})`);
  assert(bag === 'russet' ? !/outfit\/runner-russet/.test(model) : model.includes(`outfit/runner-${bag}.webp`), bag);   // v293+: russet is part of the base painting, other satchels are fitted layers
}

E("RUN.relics=['longshot','regicide'];RUN.land='street';ACH.outfit_worn_pin='oak'");
assert(E('runnerFigure()').includes('data-pin="longshot"'));
assert(!E('runnerFigure()').includes('oak.webp'));
E("RUN.relics.shift()");
assert(!E('runnerFigure()').includes('data-pin="longshot"'));
assert(E('runnerFigure()').includes('data-pin="regicide"'));
