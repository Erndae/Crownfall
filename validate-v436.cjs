// v436: a Final Stand offer queued for a board that has since changed no longer crashes (found by the Hard test campaign).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=436&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("fs = finalStand(B.board, 'me'); if(!fs || !B.board[fs.to] || !B.board[fs.from]) return;   // v436"));
const r=E(`(async()=>{ const b=Array(64).fill(null); b[60]={t:'K',side:'me',id:1}; b[4]={t:'K',side:'en',id:2}; B={board:b,crates:[]}; try{ await offerFinalStand({from:51,to:52,kb:44}); return 'ok'; }catch(e){ return 'E '+e.message } })()`);
Promise.resolve(r).then(v=>{ assert.equal(v,'ok','a stale offer is dropped quietly'); console.log('PASS: v436 a stale Final Stand offer is dropped instead of crashing, version.'); });
