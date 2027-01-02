// 암호화된 파일을 이 기기 안에서 풀어 앱에 건넨다. 코드가 없거나 막힌 코드면 코드 넣는 화면이 나온다.
const CA = 'goji-enc', BASE = new URL('./', self.location).pathname;
const db = () => new Promise((ok, no) => { const r = indexedDB.open('goji-gate', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const kv = async (m, ...a) => { const d = await db(); try { return await new Promise((ok, no) => { const r = d.transaction('k', m == 'get' ? 'readonly' : 'readwrite').objectStore('k')[m](...a); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); } finally { d.close(); } };
const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), open = (k, u) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12));
const gun = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
let cur = null, job = null;
async function bin(id) { const c = await caches.open(CA); let r = await c.match(id); if (!r) { r = await fetch(id); if (!r.ok) throw Error('net'); await c.put(id, r.clone()); } return new Uint8Array(await r.arrayBuffer()); }
// fresh: 새 버전이 있는지 먼저 확인한다. 인터넷이 없으면 받아 둔 버전으로 연다.
async function load(fresh) {
  if (cur && !fresh) return cur;
  const code = await kv('get', 'code'); if (!code) return cur = null; // code: 꺼내 볼 수 없는 열쇠 재료
  let v; try { const r = await fetch('v.json', { cache: 'no-cache' }); if (!r.ok) throw 0; v = await r.json(); } catch { v = await kv('get', 'v'); if (!v) throw Error('net'); }
  if (cur && cur.main == v.main) return cur;
  const w = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un(v.salt), iterations: v.it }, code, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let raw = null; for (const x of v.who) try { raw = await open(w, un(x)); break; } catch {}
  if (!raw) { await kv('delete', 'code'); await kv('delete', 'v'); await caches.delete(CA); return cur = null; }
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']), u = await gun(await open(key, await bin(v.main))), n = new DataView(u.buffer).getUint32(0, true), files = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n)));
  await kv('put', v, 'v'); cur = { main: v.main, key, files, u, at: 4 + n };
  const keep = new Set([v.main, ...Object.values(files).filter(x => typeof x == 'string')].map(x => new URL(x, self.location).href)), c = await caches.open(CA); for (const q of await c.keys()) if (!keep.has(q.url)) c.delete(q);
  // 큰 자료도 미리 받아 둔다. 쓰는 중에 새 버전이 올라가거나 인터넷이 끊겨도 열린다.
  (async () => { for (const id of Object.values(files)) if (typeof id == 'string') await bin(id); })().catch(() => {});
  return cur;
}
const get = fresh => fresh ? job ||= load(true).finally(() => job = null) : job || load(false);
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png' };
async function serve(p, fresh) {
  const a = await get(fresh); if (!a) return null; const f = a.files[p]; if (!f) return null;
  const b = typeof f == 'string' ? await gun(await open(a.key, await bin(f))) : a.u.slice(a.at + f[0], a.at + f[0] + f[1]);
  return new Response(b, { headers: { 'content-type': (T[p.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8', 'cache-control': 'no-store' } });
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('message', e => { if (e.data == 'check') e.waitUntil((async () => { let r; try { cur = null; r = (await get(true)) ? 'ok' : 'no'; } catch (x) { r = 'net'; } e.ports[0].postMessage(r); })()); });
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (u.origin != self.location.origin || e.request.method != 'GET' || !u.pathname.startsWith(BASE)) return;
  const p = decodeURIComponent(u.pathname.slice(BASE.length)) || 'index.html', top = e.request.mode == 'navigate' && p == 'index.html'; if (/^(v\.json|sw\.js|manifest\.webmanifest|icons\/|d\/)/.test(p)) return;
  e.respondWith(serve(p, top).catch(() => null).then(r => r || fetch(e.request))); });
