// v309 Face to face: in a campaign fight against a named opponent, their face, name and fighting style sit above the
// board (with the enemy mood tag) and your Crownrunner, as dressed in the Outfitter, sits below it with the hint line and
// your tiles. Crown Matches, rematches and the Daily Run keep the old rows.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=309&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
E("MATCH=null;window.__noRoll=true;setPack('throne');newRun('downtown');startBlind()");
assert.equal(E('duelOn()'),true,'a campaign fight against a named opponent is face to face');
assert.equal(E("duelStyle({style:'tricky'})"),'Tricky');assert.equal(E("duelStyle({ruler:true})"),'Ruler');
E("RUN.gauntlet=true");assert.equal(E('duelOn()'),false,'not in the Daily Run');E("RUN.gauntlet=false;MATCH={}");assert.equal(E('duelOn()'),false,'not in Crown Matches or rematches');E('MATCH=null');
// the fight screen: their band above the board (with the mood tag), yours below (hint line + tiles); the old rows otherwise
const pb=src.slice(src.indexOf('function playBlind('),src.indexOf('bindRelicTips(app);',src.indexOf('function playBlind(')));
assert(pb.includes('const duel = duelOn() ? curPersona() : oldGame() ? oldGameFace() : null;'));   /* v340: the old game shows its guide too */
const foe=pb.indexOf('<div class="duelfoe" id="duelFoe">${portrait(duel)}'),board=pb.indexOf('<div class="boardArea">'),me=pb.indexOf('<div class="duelme" id="duelMe">'),pinfo=pb.indexOf('<div class="pinfo" id="pinfo">');
assert(foe>0&&foe<board&&board<me&&me<pinfo,'opponent band > board > your band > piece info');
assert(pb.slice(foe,board).includes('<span class="mood" id="mood">'),'the mood tag moved into their band');
assert(pb.slice(me,pinfo).includes('${runnerPortrait()}')&&pb.slice(me,pinfo).includes('<span class="hand" id="hand">')&&pb.slice(me,pinfo).includes(": relicRow()}"),'your Crownrunner, hint line and tiles');   /* v340: the old game shows taken pieces instead of tiles */
assert(pb.includes(': `<div class="handrow"><span id="chariotCall" role="status" hidden></span><span class="hand" id="hand">'),'the old rows when not face to face');
assert(css.includes('#app.duelslim .duelfoe,#app.duelslim .duelme{border:0'),'slim strips when space is short (v310: decided by the board, not the screen height)');
E('RUN=null;B=null');
console.log('PASS: v309 face to face (opponent band above the board, your Crownrunner, hint and tiles below; campaign only)');
