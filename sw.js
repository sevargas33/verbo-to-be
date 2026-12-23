/* Bis sin conexión
   La app se abre siempre desde la copia guardada en el dispositivo y, por detrás, se compara con la web.
   Si algo ha cambiado, se guarda la versión nueva entera y se estrena en la visita siguiente: así no se
   mezclan archivos de dos versiones. La lista de archivos sale del propio index.html. */
'use strict';

const BASE = new URL('./', self.location).pathname;
const APP = 'bis-app-', LETTERS = 'bis-letras';
const FILES = /(?:src|href)="([^":#]+\.(?:css|js|png|webmanifest))"/g;
const FONTS = /href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/;
let using = null; /* la copia con la que se ha abierto la página */

/* ---------- Copias ---------- */
/* Cada archivo se lee entero al llegar: con treinta respuestas a medias el navegador se queda sin conexiones */
async function grab(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  const headers = {};
  for (const k of ['content-type', 'etag']) if (r.headers.get(k)) headers[k] = r.headers.get(k);
  return new Response(await r.arrayBuffer(), { headers });
}
async function download() {
  const page = await grab('./');
  const html = await page.clone().text();
  const names = [...new Set([...html.matchAll(FILES)].map((m) => m[1]))];
  letters(html).catch(() => {}); /* sin ellas se ve con las letras del sistema */
  return [['./', page], ...(await Promise.all(names.map(async (n) => [n, await grab(n)])))];
}
async function save(files) {
  const cache = await caches.open(APP + Date.now());
  await Promise.all(files.map(([name, r]) => cache.put(name, r)));
  await cache.put('completa', new Response('1'));
}
async function latest() {
  const names = (await caches.keys()).filter((n) => n.startsWith(APP)).sort().reverse();
  for (const name of names) {
    const cache = await caches.open(name);
    if (await cache.match('completa')) return { name, cache };
  }
  return null;
}
async function tidy() {
  const now = await latest();
  for (const n of await caches.keys()) if (n.startsWith(APP) && now && n !== now.name && n < now.name) await caches.delete(n);
}

/* ---------- Versión nueva ---------- */
const tag = (r) => (r.headers.get('etag') || '').replace(/^W\//, '');
async function equal(a, b) {
  if (!a) return false;
  return (tag(a) && tag(a) === tag(b)) || (await a.text()) === (await b.clone().text());
}
async function refresh() {
  const old = await latest(), files = await download();
  if (old) {
    const same = await Promise.all(files.map(async ([name, r]) => equal(await old.cache.match(name), r)));
    if (same.every(Boolean)) return tidy();
  }
  await save(files);
  if (old) for (const page of await self.clients.matchAll({ type: 'window' })) page.postMessage('nueva');
}

/* ---------- Letras de Google Fonts ---------- */
async function letters(html) {
  const [, css] = html.match(FONTS) || [];
  if (!css) return;
  const cache = await caches.open(LETTERS);
  if (await cache.match(css)) return;
  const r = await grab(css), text = await r.clone().text();
  const files = [...text.matchAll(/\/\* latin \*\/[^}]+?url\(([^)]+)\)/g)].map((m) => m[1]);
  await Promise.all(files.map(async (f) => cache.put(f, await grab(f))));
  await cache.put(css, r);
}
async function letter(request) {
  const cache = await caches.open(LETTERS);
  const hit = await cache.match(request.url, { ignoreVary: true });
  if (hit) return hit;
  const r = await fetch(request);
  if (r.ok) cache.put(request.url, r.clone()).catch(() => {});
  return r;
}

/* ---------- Peticiones de la página ---------- */
async function file(request, open) {
  if (open || !using) using = await latest();
  const hit = using && (await using.cache.match(open ? './' : request, { ignoreSearch: true, ignoreVary: true }));
  return hit || fetch(request);
}

self.addEventListener('install', (e) => e.waitUntil(download().then(save).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(tidy().then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.host)) { e.respondWith(letter(request)); return; }
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  const open = request.mode === 'navigate' && (url.pathname === BASE || url.pathname === BASE + 'index.html');
  e.respondWith(file(request, open));
  if (open) e.waitUntil(refresh().catch(() => {})); /* sin conexión no hay nada que comparar */
});
