// v413 Ernesto: "The practice is showing rock paper scissors we do not use that mechanic anymore": every fight rolls the dice.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=413&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const i=src.indexOf('function rollPanel(){');assert(src.slice(i,i+300).includes('  return dicePanel();'),'rollPanel always rolls the dice');
assert(src.includes("if((B.roll && B.roll.state !== 'done' || document.querySelector('.modal, .dch, #tip')) && n++ < 1200) return setTimeout(note, 500);"),'the lesson note waits for the dice');
console.log('PASS: v413 dice for every fight (Practice and Crown Matches too), the lesson note waits for the roll, version.');
