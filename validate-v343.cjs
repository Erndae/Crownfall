const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=343&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// every Land has retry openers, a third-try line and comeback lines that fit any retry
for(const l of ['street','medieval','greek','fantasy','throne']){const t=JSON.parse(E(`JSON.stringify(REMATCH_TALK.${l})`));
  assert(t.again.length>=3&&t.back.length>=3&&t.third.length>10,l);assert(!t.back.some(x=>/second|twice|round two/i.test(x)),l+': comeback lines fit a third try too');}
for(const r of ['Kingpin Vex','King Aldric the Iron-Handed','Athena, Queen of Olympus','Morwen the Shadow Queen'])assert(E(`!!REMATCH_RULER[${JSON.stringify(r)}]`),r);
// wiring: a lost life marks the fight; a different fight clears it; the lines come last in storyLines
assert(src.includes("if(RUN && lives() > 1){ rematchMark(); return loseLife(why); }"));
assert(src.includes("if(RUN && RUN.lostTo && RUN.lostTo.k !== rematchKey()) delete RUN.lostTo;"));
const sl=src.slice(src.indexOf('function storyLines(o){'));assert(sl.indexOf('rematchLines(o, baseLose);')<sl.indexOf('\n  return o;'));
// behaviour
E(`PACK='street';RUN={land:'street',circuit:'downtown',ante:2,blind:2,lives:3,bosses:['a','b','c','d']};MATCH=null;`);
const o=()=>JSON.parse(E(`(()=>{const o={name:'Brickwall Benny',intro:'Nothing gets past Benny.',lose:'First crack in thirty years.'};rematchLines(o,o.lose);return JSON.stringify(o)})()`));
assert.equal(o().intro,'Nothing gets past Benny.','a first try keeps the usual lines');
E('rematchMark()');assert(E('REMATCH_TALK.street.again').includes(o().intro));assert(E('REMATCH_TALK.street.back').includes(o().lose));
E('rematchMark()');assert.equal(o().intro,E('REMATCH_TALK.street.third'));
// story lines are kept: a Ruler's concession, and the special opponents
assert.equal(JSON.parse(E(`(()=>{const o={name:'Kingpin Vex',ruler:true,intro:'x',lose:'story'};rematchLines(o,'base');return JSON.stringify(o)})()`)).lose,'story');
assert.equal(JSON.parse(E(`(()=>{const o={name:'Kingpin Vex',ruler:true,intro:'x',lose:'story'};rematchLines(o,'base');return JSON.stringify(o)})()`)).intro,E(`REMATCH_RULER['Kingpin Vex']`));
assert.equal(JSON.parse(E(`(()=>{const o={name:'The Crownless King',ruler:true,intro:'x',lose:'y'};rematchLines(o,'y');return JSON.stringify(o)})()`)).intro,'x');
assert.equal(JSON.parse(E(`(()=>{const o={name:'Night Owl Nico',intro:'x',lose:'story'};rematchLines(o,'base');return JSON.stringify(o)})()`)).lose,'story','a story concession wins');
E('RUN.gauntlet=true');assert.equal(E('rematchN()'),0,'not in the Daily Run');
console.log('PASS: v343 rematch lines: a retry after a lost life gets a "you again" opener (third try has its own), a comeback concession on a win, Ruler openers, story lines kept, version.');
