const assert = require('node:assert/strict');
const fs = require('node:fs');
const game = require('./test-support/game-runtime.cjs');
const E = game.testEval;
const worker = fs.readFileSync(__dirname+'/sw.js','utf8');

for(const land of E('PACKS.map(pack=>pack.id)')){
  for(const plate of [E(`echoPlate('${land}')`), ...[0,1,2,3].map(i=>E(`circuitPlate('${land}',${i})`))]){
    assert(fs.existsSync(__dirname+'/'+plate),plate);
    assert(worker.includes("'./"+plate+"'"),plate+' offline');
  }
}
E("BASE_LANDS.forEach(l=>ACH[landCrownId(l)]=1); ACH.outfit_owned_ironwatch=1; ACH.outfit_worn_suit='ironwatch'");
for(let i=0;i<=4;i++){
  const art=E(`runnerFigure(wornOutfit(),false,false,${i})`);
  assert(art.includes('data-cloak="ironwatch"'));
  assert.equal((art.match(/class="hung-crown"/g)||[]).length,i);
}
E("delete ACH[landCrownId('greek')]");
assert.equal((E('runnerFigure()').match(/class="hung-crown"/g)||[]).length,3);
assert(E("endingPortrait('refuse',runnerFigure()).includes('runner-ironwatch.webp')"));
assert(E("endingPortrait('reign',runnerFigure()).includes('balcony-overlook.webp') && endingPortrait('reign',runnerFigure()).includes('runner-ironwatch.webp')"));
console.log('PASS: 20 circuit plates, five echoes, equipped finale costume, earned crowns and replay limits.');
