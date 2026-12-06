// Tombola: uso anche senza internet.
// Pagine, script e librerie: prima la rete (gli aggiornamenti arrivano subito); se la rete manca o è lenta, la copia salvata.
// Audio dei proverbi: salvati dalla pagina nel dispositivo e serviti da qui, anche a pezzi (Safari li chiede così).
const COPIE = 'tombola-copie-v1';
const AUDIO = 'tombola-audio-v2';
const BASE = ['./', 'index.html', 'temi.js', 'cartelle.js', 'analytics.js', 'i18n.js', 'lang/en.js', 'lang/proverbi-en.js', 'lang/proverbi-es.js', 'lang/proverbi-de.js', 'lang/proverbi-pt.js', 'lang/es.js', 'lang/de.js', 'lang/pt.js', 'stampa.html', 'privacy.html',
  'lib/peerjs.min.js', 'lib/qrcode.js', 'lib/zxing.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(COPIE).then(c => Promise.all(BASE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== COPIE && k !== AUDIO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function audio(req) {
  const c = await caches.open(AUDIO);
  const salvato = await c.match(req.url);
  if (!salvato) return fetch(req);
  const range = req.headers.get('range');
  if (!range) return salvato;
  const buf = await salvato.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const inizio = m[1] ? +m[1] : 0, fine = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(inizio, fine + 1), {
    status: 206,
    headers: { 'Content-Type': salvato.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${inizio}-${fine}/${buf.byteLength}`, 'Content-Length': String(fine - inizio + 1), 'Accept-Ranges': 'bytes' }
  });
}

async function reteOCopia(req) {
  const copia = () => caches.match(req, { ignoreSearch: true });
  const rete = fetch(req).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(COPIE).then(c => c.put(req, cp)); }
    return res;
  });
  try {
    // se la rete è lenta (oltre 4 secondi) e c'è una copia salvata, si usa quella
    const lenta = new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 4000));
    return await Promise.race([rete, lenta]);
  } catch (err) {
    const h = await copia();
    if (h) return h;
    try { return await rete; } catch (e2) {
      return (req.mode === 'navigate' && await caches.match('index.html')) || Response.error();
    }
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (/\/audio\/ginosa\//.test(u.pathname)) { e.respondWith(audio(req)); return; }
  e.respondWith(reteOCopia(req));
});
