// v313 Story check: six places where the story did not add up.
// 1 the gate clerk already has your name (you typed it a moment before) and asks what to write next to it;
// 2 the Fallen Throne arrival happens at the gate at the foot of the steps (the hall is reached at the end of the climb);
// 3 the road out of Olympus quotes what Athena actually says on a first win; 4 a Ruler's own-Land Hunger line and the
// campaign-wide one never contradict each other; 5 after a broken-crown ending, the Ruler whose face the throne took
// says so in their own Land; 6 your reply to Bram offers him a hand instead of asking for one.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=313&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Nesto'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
// 1
assert(E('ARRIVAL_TALK.street.named').includes('writes your name: {N}'));assert(src.includes("line.textContent=scene.named && bearerName() ? scene.named.replace('{N}', bearerName()) : scene.line;"));
// 2
const T=JSON.parse(E('JSON.stringify(ARRIVAL_TALK.throne)'));assert(T.line.startsWith('At the foot of the steps'));assert(!JSON.stringify(T).includes('hall'),'no hall at the start of the climb');
// 3
const athenaFresh=src.match(/if\(o\.name === 'Athena, Queen of Olympus'\) o\.lose = '([^']+)'/)[1];assert(athenaFresh.toLowerCase().includes('ask who has been carrying all of us'));
assert(E('LAND_PASSAGE.fantasy.lines[1]').includes('ask who has been carrying all of us'),'the passage quotes her real last words');
// 6
assert.equal(E("ARRIVAL_TALK.medieval.replies[0].text"),'Let me give you a hand with that plank.');
// 4 and 5 run through storyLines
E("MATCH=null;setPack('medieval');newRun('ruler');ACH.campaign_epoch=ACH.campaign_epoch||0;ACH.hunger={ep:ACH.campaign_epoch,fed:1,refused:3,byLand:{medieval:1},refByLand:{medieval:3}}");
const ald=E("storyLines({name:'King Aldric the Iron-Handed',ruler:true,intro:'x',lose:'y'}).intro");
assert(ald.startsWith('You fed it in my kingdom'),ald);assert(!ald.includes('You have been refusing it'),'no contradiction: '+ald);
E("ACH.hunger={ep:ACH.campaign_epoch,fed:2,refused:0,byLand:{medieval:2}}");
assert(E("storyLines({name:'King Aldric the Iron-Handed',ruler:true,intro:'x',lose:'y'}).intro").includes('You smell of the Hunger'),'agreeing lines still stack');
assert(src.includes("if(W && W.branch === 'broke' && o.ruler && o.name !== 'The Crownless King' && W.rulerLand === land()) o.intro = 'The throne wears my face now."));
assert(E("wheelLine({branch:'broke',ruler:'Athena'})").includes('The throne took the face of the one who fed the Hunger most: <b>Athena</b>'));
E('RUN=null');
console.log('PASS: v313 story check (clerk has your name, throne gate, Athena’s last words, Hunger lines agree, the Ruler the throne copied, your reply to Bram)');
