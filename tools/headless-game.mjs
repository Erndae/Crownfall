// Loads the whole game into a fake browser page (happy-dom) with no waiting, so automatic players can run
// hundreds of fights quickly. Not part of the game and not run by GitHub's checks.
// Needs happy-dom (npm i happy-dom), or set CROWNFALL_DOM_MODULE to its lib/index.js, as the DOM tests do.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export async function loadGame({seed = 1} = {}){
  const {Window} = await import(process.env.CROWNFALL_DOM_MODULE || 'happy-dom');
  const window = new Window({url:'http://localhost:8018/', width:393, height:708, settings:{disableCSSFileLoading:true, disableJavaScriptFileLoading:true, disableJavaScriptEvaluation:true, disableIframePageLoading:true}});
  const errors = [];
  window.addEventListener('error', e => errors.push(String(e.error && e.error.stack || e.message).slice(0, 400)));
  window.matchMedia = () => ({matches:true, addEventListener(){}, removeEventListener(){}});   // reduced motion: short animations
  window.fetch = async () => ({ok:false, arrayBuffer:async () => null, json:async () => null});
  window.HTMLElement.prototype.animate = () => ({finished:Promise.resolve(), cancel(){}, onfinish:null});
  let s = seed >>> 0; window.Math.random = () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  window.document.write(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ''));
  for(const f of ['gameplay-polish.js', 'piece-designs.js', 'character-style.js', 'campaign-opponents.js', 'campaign-dialogue.js'])
    window.eval(fs.readFileSync(path.join(ROOT, f), 'utf8') + (f === 'campaign-opponents.js' ? ';window.campaignOpponentName=campaignOpponentName;' : ''));
  for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) if(!/src=/.test(m[1])){
    let code = m[2];
    if(code.includes('const GAME_VERSION')){
      code = code.replace('const sleep = ms => new Promise(r => setTimeout(r, ms));', 'const sleep = ms => new Promise(r => setTimeout(r, 0));');
      const at = code.lastIndexOf('})();'); code = code.slice(0, at) + 'window.__t = s => eval(s);' + code.slice(at);
    }
    window.eval(code);
  }
  const T = js => window.__t(js);
  T(`soundOn=false;musicOn=false;`);
  const tick = (ms = 0) => new Promise(r => window.setTimeout(r, ms));
  return {window, document:window.document, T, tick, errors};
}
