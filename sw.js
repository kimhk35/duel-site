'use strict';
/* 수학자의 결투 오프라인 도우미(서비스 워커). 처음 한 번 열면 게임과 작은 초상화를 저장해 두어 인터넷 없이도 열린다.
   첫 화면은 인터넷이 되면 늘 새 판을 받아 쓴다(앱들이 저절로 새 판이 되는 이유). 새 판을 올리면 VERSION이 바뀌어 옛 저장본을 지운다.
   게임 기록(localStorage)은 건드리지 않는다. 판 번호와 미리 받을 그림 목록은 tools/build-site.mjs가 채운다. */
const VERSION = '8.0-3f38224c', CACHE = 'duel-' + VERSION;
const CORE = ['./', 'manifest.webmanifest', 'favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const ASSETS = ["assets/portraits/pythagoras-320.webp","assets/portraits/euclid-320.webp","assets/portraits/archimedes-320.webp","assets/portraits/descartes-320.webp","assets/portraits/gauss-320.webp","assets/portraits/euler-320.webp","assets/portraits/newton-320.webp","assets/portraits/leibniz-320.webp","assets/portraits/noether-320.webp","assets/portraits/ramanujan-320.webp","assets/portraits/turing-320.webp","assets/portraits/hypatia-320.webp","assets/portraits/thales-320.webp","assets/portraits/zeno-320.webp","assets/portraits/diophantus-320.webp","assets/portraits/liuhui-320.webp","assets/portraits/zuchongzhi-320.webp","assets/portraits/aryabhata-320.webp","assets/portraits/brahmagupta-320.webp","assets/portraits/alkhwarizmi-320.webp","assets/portraits/khayyam-320.webp","assets/portraits/seki-320.webp","assets/portraits/choiseokjeong-320.webp","assets/portraits/fibonacci-320.webp","assets/portraits/cardano-320.webp","assets/portraits/fermat-320.webp","assets/portraits/pascal-320.webp","assets/portraits/lagrange-320.webp","assets/portraits/galois-320.webp","assets/portraits/cauchy-320.webp","assets/portraits/riemann-320.webp","assets/portraits/lovelace-320.webp","assets/portraits/kovalevskaya-320.webp","assets/portraits/cantor-320.webp","assets/portraits/hilbert-320.webp","assets/portraits/poincare-320.webp","assets/portraits/godel-320.webp","assets/portraits/mirzakhani-320.webp"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
async function prefetch() { const c = await caches.open(CACHE); for (const a of ASSETS) { try { if (!(await c.match(a))) { const r = await fetch(a); if (r.ok) await c.put(a, r); } } catch (e) {} } }
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('duel-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => { prefetch(); }));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // 첫 화면: 새 판을 먼저 받고, 인터넷이 없으면 저장본. 게임 첫 화면만 저장한다(/download/ 같은 다른 페이지는 손대지 않음).
  if (r.mode === 'navigate') {
    const p = new URL(r.url).pathname, root = new URL(self.registration.scope).pathname;
    if (p !== root && p !== root + 'index.html') return;
    e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); } return res; }).catch(() => caches.match('./')));
    return;
  }
  // 그림·아이콘: 저장본이 있으면 바로, 없으면 받아서 저장
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; })));
});
