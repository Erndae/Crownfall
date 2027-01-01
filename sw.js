// Crownfall offline cache. Bump VERSION when you upload a new index.html.
// Music in soundtrack/ is cached on demand.
const VERSION = 'crownfall-v500';
// v229: the first visit downloads only what the first session needs (the page once, scripts, icons, land and crown art,
// portraits, Crown City's walk-in). Later art (the other Lands' walk-ins, the ending paintings) is cached the first time
// it is shown, and topped up quietly a little after launch on a good connection, so the game still works offline.
const FILES = [
  './assets/arenas/board-inlays.webp',
  './assets/intro/outfit/iron-fitting.webp', './assets/intro/outfit/nightwatch.webp',
  './assets/intro/outfit/burgundy.webp',
  './assets/intro/outfit/courier.webp',
  './assets/intro/outfit/iron.webp',
  './assets/intro/outfit/ivory.webp',
  './assets/intro/outfit/laurel.webp',
  './assets/intro/outfit/moon.webp',
  './assets/intro/outfit/oak.webp',
  './assets/intro/outfit/raven.webp',
  './assets/intro/outfit/slate.webp',
  './outfitter.css?v=500', './storybook.css?v=500', './assets/cards/playbooks.webp', './assets/relics/mythic.webp',
  './assets/relics/commonwealth.webp',
  './assets/opponents/crown-city.webp', './assets/opponents/road-company.webp', './assets/intro/outfit/satchel-return.webp', './assets/opponents/road-opponents.webp', './assets/intro/bg-street.webp',
  './assets/intro/fig-city.webp', './assets/splash/crown-city-night.webp', './assets/splash/royal-courtyard.webp', './assets/splash/road-to-the-crown.webp',
  './gameplay-polish.js?v=500', './gameplay-polish.css?v=500', './assets/rulers/raven.webp', './assets/rulers/stag.webp',
  './assets/rulers/owl.webp', './assets/rulers/lion.webp', './assets/rulers/fox.webp', './piece-designs.js?v=500',
  './character-style.js?v=500', './character-style.css?v=500', './campaign-opponents.js?v=500', './campaign-dialogue.js?v=500',
  './city-board.css?v=500', './ruler-style.css?v=500', './downtown-journey.webp', './index.html',
  './manifest.webmanifest?v=5', './cf-icon-192.png?v=500', './cf-icon-512.png?v=500', './cf-touch-180.png?v=500',
  './cf-favicon-32.png?v=500', './crownfall-logo.webp', './crown-city.webp', './iron-kingdom.webp',
  './olympian-court.webp', './shattered-realm.webp', './fallen-throne.webp', './spray-paint-crown.webp',
  './iron-circlet.webp', './olive-wreath.webp', './moonstone-tiara.webp'
];
const LATER = [
  './assets/rivals/penny.webp', './assets/rivals/reginald.webp', './assets/rivals/tilly.webp', './assets/rivals/grub.webp',
  './assets/rivals/dj.webp', './assets/rivals/grandma.webp', './assets/rivals/snackula.webp', './assets/rivals/kevin.webp',
  './assets/rivals/coach.webp', './assets/rivals/shellby.webp', './assets/rivals/barnacle.webp', './assets/rivals/gazpacho.webp',
  './assets/rivals/snoozle.webp', './assets/rivals/souffle.webp', './assets/rivals/sprinkles.webp', './assets/rivals/tusk.webp',
  // v461: the later Lands' opponent faces come after the first session (each Land's faces are also fetched when first shown)
  './assets/opponents/iron-kingdom.webp', './assets/opponents/olympian-court.webp', './assets/opponents/shattered-realm.webp', './assets/opponents/fallen-throne.webp',
  './assets/intro/outfit/charm-street.webp',   // v460: only shown once the Crown City crown is earned
  './assets/intro/outfit/charm-medieval.webp',   // v456: only shown once the Iron Kingdom crown is earned
  './assets/intro/outfit/charm-greek.webp',   // v454: only shown once the Greek crown is earned
  './assets/intro/outfit/charm-fantasy.webp',   // v451: only shown once the Fantasy crown is earned
  './assets/arenas/pit.webp', './assets/arenas/grand.webp', './assets/arenas/eternal.webp',
  './assets/story/crownless-vigil.webp', './assets/story/balcony-overlook.webp',
  './assets/story/circuit-street-1.webp', './assets/story/circuit-street-2.webp', './assets/story/circuit-street-3.webp', './assets/story/circuit-street-4.webp',
  './assets/story/circuit-medieval-1.webp', './assets/story/circuit-medieval-2.webp', './assets/story/circuit-medieval-3.webp', './assets/story/circuit-medieval-4.webp',
  './assets/story/circuit-greek-1.webp', './assets/story/circuit-greek-2.webp', './assets/story/circuit-greek-3.webp', './assets/story/circuit-greek-4.webp',
  './assets/story/circuit-fantasy-1.webp', './assets/story/circuit-fantasy-2.webp', './assets/story/circuit-fantasy-3.webp', './assets/story/circuit-fantasy-4.webp',
  './assets/story/circuit-throne-1.webp', './assets/story/circuit-throne-2.webp', './assets/story/circuit-throne-3.webp', './assets/story/circuit-throne-4.webp',
  './assets/story/crown-raised.webp', './assets/story/palace-balcony.webp',
  './assets/ending/shards-detail.webp', './assets/ending/shards-detail.mp4',
  './assets/story/exchange-street.webp',
  './assets/story/exchange-medieval.webp',
  './assets/story/exchange-greek.webp',
  './assets/story/exchange-fantasy.webp',
  './assets/story/echo-street.webp',
  './assets/story/echo-medieval.webp',
  './assets/story/echo-greek.webp',
  './assets/story/echo-fantasy.webp',
  './assets/story/echo-throne.webp',
  './assets/story/hall-light.webp',
  './assets/story/wreath-received.webp',
  './assets/story/sovereign-crown.webp',
  './assets/intro/outfit/violet.webp',
  './assets/story/amber.webp',
  './assets/story/arms.webp',
  './assets/story/ash.webp',
  './assets/story/bent.webp',
  './assets/story/carts.webp',
  './assets/story/cellar.webp',
  './assets/story/chess.webp',
  './assets/story/fallen.webp',
  './assets/story/footsteps.webp',
  './assets/story/fracture.webp',
  './assets/story/gates.webp',
  './assets/story/guide.webp',
  './assets/story/hood.webp',
  './assets/story/horizon.webp',
  './assets/story/kneel.webp',
  './assets/story/marble.webp',
  './assets/story/march.webp',
  './assets/story/name.webp',
  './assets/story/pedestal.webp',
  './assets/story/plank.webp',
  './assets/story/rail.webp',
  './assets/story/morwen-offer.webp', './assets/story/morwen-tiara.webp', './assets/story/morwen-gloves.webp',
  './assets/story/athena-offer.webp', './assets/story/athena-wreath.webp', './assets/story/athena-gloves.webp',
  './assets/story/iron-aldric.webp', './assets/story/iron-hooks.webp', './assets/story/iron-offer.webp', './assets/story/iron-seam.webp',
  './crown-of-crowns.webp', './obsidian-crown.webp', './shard-crown.webp',
  './assets/story/iron-circlet-close.webp',
  './assets/story/iron-gloves.webp',
  './assets/story/rift.webp',
  './assets/story/ring.webp',
  './assets/story/scatter.webp',
  './assets/story/shadows.webp',
  './assets/story/sleep.webp',
  './assets/story/space.webp',
  './assets/story/sun.webp',
  './assets/story/throne.webp',
  './assets/story/title.webp',
  './assets/story/together.webp',
  './assets/story/trees.webp',
  './assets/story/village.webp',
  './assets/story/violet.webp',
  './assets/story/watch.webp',
  './assets/story/whisper.webp',

  './assets/intro/outfit/ledgerquill.webp','./assets/intro/outfit/oakmark.webp','./assets/intro/outfit/sprig.webp','./assets/intro/outfit/emberglass.webp',
  './assets/intro/bram.webp', './assets/intro/thalia.webp', './assets/intro/vesper.webp', './assets/intro/linnet.webp',
  './assets/intro/ada-ledger.webp', './assets/intro/outfit/runner-ash.webp',
  './assets/intro/outfit/rear-glove-left.png',
  './assets/intro/outfit/rear-glove-right.png',
  './assets/intro/outfit/rear-boot-left.png',
  './assets/intro/outfit/rear-boot-right.png',
  './assets/intro/outfit/front-runner.webp',
  './assets/intro/outfit/front-russet.webp',
  './assets/intro/outfit/mask-linen.webp',
  './assets/intro/outfit/mask-iron.webp',
  './assets/intro/outfit/mask-laurel.webp',
  './assets/intro/outfit/runner-belt-iron.webp',
  './assets/intro/outfit/runner-belt-laurel.webp',
  './assets/intro/outfit/gauntlet-fit.svg',
  './assets/intro/outfit/gauntlet-olympian.webp',
  './assets/intro/outfit/gauntlet-oxblood.webp',
  './assets/intro/outfit/gauntlet-silver.webp',
  './assets/intro/outfit/runner-burgundy.webp',
  './assets/intro/outfit/runner-courier.webp',
  './assets/intro/outfit/runner-dockhand.webp', './assets/intro/outfit/front-dockhand.webp',
  './assets/intro/outfit/runner-copperwing.webp', './assets/intro/outfit/front-copperwing.webp',
  './assets/intro/outfit/runner-grandmaster.webp', './assets/intro/outfit/front-grandmaster.webp',
  './assets/intro/outfit/runner-ironwatch.webp', './assets/intro/outfit/front-ironwatch.webp',
  './assets/intro/outfit/runner-ember.webp', './assets/intro/outfit/runner-regalia.webp', './assets/intro/outfit/front-regalia.webp',
  './assets/intro/outfit/runner-iron.webp',
  './assets/intro/outfit/runner-ivory.webp',
  './assets/intro/outfit/runner-laurel.webp',
  './assets/intro/outfit/runner-nightwatch.webp',
  './assets/intro/outfit/runner-pine.webp',
  './assets/intro/outfit/runner-slate.webp',
  './assets/intro/outfit/runner-violet.webp',

  './assets/intro/outfit/hung-amber.webp',
  './assets/intro/outfit/hung-blue.webp',
  './assets/intro/outfit/hung-verdigris.webp',
  './assets/intro/outfit/wrapped-courier.webp',
  './assets/intro/outfit/wrapped-iron.webp',
  './assets/intro/outfit/wrapped-laurel.webp',

  './assets/intro/outfit/belt-courier.webp',
  './assets/intro/outfit/belt-iron.webp',
  './assets/intro/outfit/belt-laurel.webp',
  './assets/intro/outfit/worn-belt-courier.webp',
  './assets/intro/outfit/worn-belt-iron.webp',
  './assets/intro/outfit/worn-belt-laurel.webp',
  './assets/intro/outfit/worn-bracer-olympian.webp',
  './assets/intro/outfit/worn-bracer-oxblood.webp',
  './assets/intro/outfit/worn-bracer-silver.webp',

  './assets/intro/outfit/lantern-amber.webp',
  './assets/intro/outfit/lantern-blue.webp',
  './assets/intro/outfit/lantern-verdigris.webp',
  './assets/intro/outfit/bracer-olympian.webp',
  './assets/intro/outfit/bracer-silver.webp',
  './assets/intro/outfit/bracer-oxblood.webp',

  './assets/intro/outfit/pine.webp','./assets/intro/outfit/ember.webp',
  './assets/cards/medieval.webp','./assets/cards/greek.webp','./assets/cards/fantasy.webp','./assets/cards/throne.webp',
  './assets/intro/bg-medieval.webp', './assets/intro/bg-greek.webp', './assets/intro/bg-fantasy.webp', './assets/intro/bg-throne.webp',
  './assets/intro/fig-c1.webp', './assets/intro/fig-c2.webp', './assets/intro/fig-c3.webp', './assets/intro/fig-c4.webp',
  './assets/ending/arrival.webp', './assets/ending/broken.webp', './assets/ending/turn.webp', './assets/ending/surrender.webp',
  './assets/ending/transformation.webp', './assets/ending/crown-refused.webp', './assets/ending/throne-approach.webp', './assets/ending/throne-walker.webp',
  './assets/ending/crown-lift.webp', './assets/ending/kingdom-balcony.webp'
];
// v351 PICTURES FIRST: art (pictures and fonts) lives in its own cache that survives updates, and is shown straight from the
// phone; a quick check in the background picks up any picture that changed (it costs almost nothing when nothing did).
// Before this, every picture waited for the network first, and every update threw the whole art cache away, so after
// an update all ~20 MB of art came down again while the game was trying to show it.
const ART = 'crownfall-art';
const isArt = p => /\.(webp|png|jpe?g|svg|gif)$/i.test(p);
const pick = f => isArt(f.split('?')[0]) ? ART : VERSION;
// Cache each file on its own so one missing file can never stop the whole cache from installing; art already on the phone is kept.
const cacheAll = list => Promise.allSettled(list.map(f => caches.open(pick(f)).then(c => c.match(f).then(hit => hit || c.add(f)))));
// the page asks for the rest once the first session is under way (see swTopUp in index.html)
self.addEventListener('message', e => { if(e.data && e.data.type === 'topup') e.waitUntil(cacheAll(LATER)); });
// Replace the old illustrated faces and crown profiles before this build takes control of an existing installation.
const redrawnArt = [
  ...['crown-city','iron-kingdom','olympian-court','shattered-realm','fallen-throne','downtown-journey'].map(n => './'+n+'.webp'),
  ...['crown-city-night','royal-courtyard','road-to-the-crown'].map(n => './assets/splash/'+n+'.webp'),
  ...['street','medieval','greek','fantasy','throne'].map(n => './assets/intro/bg-'+n+'.webp'),
  ...['street','medieval','greek','fantasy','throne','commonwealth'].map(n => './assets/cards/'+n+'.webp'),
  ...['commonwealth','mythic','street','greek','fantasy','throne'].map(n => './assets/relics/'+n+'.webp'),
  ...['street','medieval','greek','fantasy'].map(n => './assets/intro/outfit/charm-'+n+'.webp')
];
self.addEventListener('install', e => {
  const replaceArt = caches.open(ART).then(cache => cache.addAll(redrawnArt.filter(path => FILES.includes(path)).map(path => new Request(new URL(path,self.location.href),{cache:'reload'}))));   // v461: only art the first download needs
  e.waitUntil(Promise.all([replaceArt,cacheAll(FILES.filter(f => !redrawnArt.includes(f)))]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^crownfall-v\d+$/.test(k) && k !== VERSION).map(k => caches.open(k).then(old =>
  // move any art an older version cached into the lasting art cache, then drop the old version
  old.keys().then(rs => caches.open(ART).then(art => Promise.all(rs.filter(r => isArt(new URL(r.url).pathname)).map(r => art.match(r).then(hit => hit || old.match(r).then(res => res && art.put(r, res))))))).then(() => caches.delete(k))))))
  .then(() => self.clients.claim())); });
const fresh = {};   // pictures already re-checked since this worker started
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if(url.origin === location.origin && url.pathname.endsWith('.mp4')) return; // Let the browser handle byte ranges.
  const keep = (r, name) => { if(r && r.ok){ const copy = r.clone(); caches.open(name || VERSION).then(c => c.put(e.request, copy)); } return r; };  // never cache 404s
  if(url.origin === location.origin && url.pathname.endsWith('.mp3')){
    // music: cache first (fetched on demand the first time a track is needed, then reused)
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(keep)));
  } else if(url.origin === location.origin && isArt(url.pathname)){
    // pictures: straight from the phone; re-checked once per launch in the background
    e.respondWith(caches.open(ART).then(c => c.match(e.request, {ignoreSearch:true}).then(hit => {
      const check = () => fetch(e.request, {cache:'no-cache'}).then(r => keep(r, ART));
      if(hit){ if(!fresh[url.pathname]){ fresh[url.pathname] = 1; e.waitUntil(check().catch(() => {})); } return hit; }
      fresh[url.pathname] = 1; return check().catch(() => caches.match(e.request).then(r => r || Response.error()));
    })));
  } else if(url.origin === location.origin && url.searchParams.has('v')){
    // scripts and styles carry the build number in their address, so the copy on the phone is always the right one
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(keep)));
  } else if(url.origin === location.origin){
    // the page itself: network first so updates show up; cache only as offline fallback
    e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
  } else if(url.hostname.includes('fonts.g')){
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(r2 => keep(r2, ART))));
  }
});
// v443: tapping a "your move" alert brings the game back
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const id = String(e.notification.tag || '').replace(/^crownfall-/, '');   // v451: open the match the alert was about
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(cs => { const c = cs.find(x => 'focus' in x);
    if(c){ if(id) c.postMessage({olMatch:id}); return c.focus(); } return self.clients.openWindow(id ? './?match=' + encodeURIComponent(id) : './'); }));
});
// v444: a "your move" push from the Play a friend sender (Cloudflare) (shown only when the game isn't on screen)
self.addEventListener('push', e => {
  let d = {}; try{ d = e.data ? e.data.json() : {}; }catch(_){ d = {body:e.data && e.data.text()}; }
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(cs => {
    const on = cs.find(c => c.visibilityState === 'visible');   // v458: open on screen is enough (some phones never report focus)
    if(on){ on.postMessage({olPush:d.tag || '', body:d.body || ''}); return; }   // you're looking at the game already (v451: it decides whether to say so)
    return self.registration.showNotification(d.title || 'Crownfall', {body:d.body || 'Your move!', tag:d.tag || 'crownfall-turn', renotify:true, icon:'cf-icon-192.png', badge:'cf-favicon-32.png'});
  }));
});
