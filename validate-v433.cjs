// v433 Ernesto: "Why did the rook turn into a bishop" (the enemy's Blink swapped them; the message didn't say which squares).
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=433&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const k of ["msg = `Blink: enemy ${TYPE[b[j].t].name} on ${sqName(i)} trades places with its ${TYPE[b[i].t].name} on ${sqName(j)}`",
  "swap ? {mv:[[swap[0], swap[1]], [swap[1], swap[0]]]} : null","const snapMv = (sn.x && (sn.x.mv || (sn.x.bl && sn.x.bl.mv))) || [];"]) assert(src.includes(k),k);
console.log('PASS: v433 Blink names both pieces and squares; both squares flash; the review draws the swap, version.');
