// v314 Story calls (Ernesto's answers to the v313 overview): Vesper says she is no relation to Olympus's owl; Linnet's
// return line reads as the throne coming back to life after you pass; the first Crown City opponent already heard your
// name; the true ending's first lines fit a brand-new Crownrunner after a "wore the crown" turn of the Wheel.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=314&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Nesto'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
assert(E('ARRIVAL_TALK.fantasy.line').includes('no relation to the owl in Olympus'));
assert(E("ARRIVAL_TALK.throne.replies.find(r=>r.id==='footsteps').memory").includes('the place has started to wake up'));
assert(src.includes("o.intro = `So you’re ${nm}. Never heard of you. Let’s change that.`;")&&!src.includes('What do they call you?… ${nm}?'));
assert(src.includes("await E.say(freshRunner ? 'Someone else climbed these steps before you.' : 'You have climbed these steps before.'"));
assert(src.includes("await E.say(freshRunner ? 'You remember how it ended.' : 'You know what the throne is claiming.'"));
assert(src.includes("const freshRunner = (() => { const W = ngStory(); return !!(W && W.branch === 'wore'); })();"));
console.log('PASS: v314 story calls (Vesper vs Olympus owl, Linnet waking hall, name already heard, true ending for a new runner)');
