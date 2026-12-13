// POKE ANALYTICS service worker
// - アプリ本体(HTML・JS・CSS・アイコン): インストール時に丸ごと保存。HTML は通信優先(最新を取り、だめなら保存分)
// - ポケモン画像(PokeAPI sprites): 一度見たものを保存。次からは通信なしで表示
const VERSION = 'v2'
const APP_CACHE = `app-${VERSION}`
const IMG_CACHE = `img-${VERSION}`
const SPRITE_HOST = 'raw.githubusercontent.com'
const SCOPE = self.registration.scope

async function precache() {
  const cache = await caches.open(APP_CACHE)
  const res = await fetch(SCOPE, { cache: 'reload' })
  const html = await res.clone().text()
  await cache.put(SCOPE, res)
  const urls = new Set(['manifest.webmanifest', 'logo.png', 'logo-mark.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-32.png'])
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const u = new URL(m[1], SCOPE)
    if (u.origin === location.origin) urls.add(u.pathname.replace(new URL(SCOPE).pathname, ''))
  }
  await Promise.all([...urls].map((u) => cache.add(new URL(u, SCOPE)).catch(() => {})))
}

self.addEventListener('install', (e) => {
  e.waitUntil(precache().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![APP_CACHE, IMG_CACHE].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)

  // 画像: 保存済みなら即表示。なければ取りに行って保存
  if (url.host === SPRITE_HOST && url.pathname.includes('/PokeAPI/sprites/')) {
    e.respondWith(
      caches.open(IMG_CACHE).then(async (cache) => {
        const hit = await cache.match(req)
        if (hit) return hit
        const res = await fetch(req)
        if (res.ok || res.type === 'opaque') cache.put(req, res.clone())
        return res
      }),
    )
    return
  }

  if (url.origin !== location.origin || !url.href.startsWith(SCOPE)) return

  // 画面(HTML): 通信優先、だめなら保存分
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(APP_CACHE).then((c) => c.put(SCOPE, copy))
          return res
        })
        .catch(() => caches.match(SCOPE).then((r) => r ?? Response.error())),
    )
    return
  }

  // JS・CSS・アイコン等(ファイル名にハッシュ付き): 保存優先
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ??
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(APP_CACHE).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})
