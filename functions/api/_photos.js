/* पुरानी तस्वीरें R2 से (28 दिसंबर 2026)
   Cloudflare Pages के मुफ़्त प्लान में एक साइट में 20,000 फ़ाइलों की हद है। इसलिए build.js तारीख़ वाली पुरानी
   तस्वीरें (public/og, public/media) साइट में नहीं रखता। पते वही रहते हैं; /og/* और /media/* यहां आते हैं:
   1. फ़ाइल साइट में है (पिछले 10 दिन, या बिना तारीख़ वाली) तो वही।
   2. नहीं तो R2 (binding: PHOTOS)।
   3. वहां भी नहीं तो GitHub रिपॉज़िटरी से एक बार लाकर R2 में रख दी जाती है। इसलिए अलग से चढ़ाना नहीं पड़ता। */
const REPO = "https://raw.githubusercontent.com/AvinashDas-Art/deshkaal/main/public/";
const TYPE = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };
const KEEP = "public, max-age=2592000";

export async function photo({ request, env, waitUntil }) {
  const asset = await env.ASSETS.fetch(request);
  if (asset.status !== 404) return asset;
  if (request.method !== "GET" && request.method !== "HEAD") return asset;

  const key = new URL(request.url).pathname.slice(1);
  const type = TYPE[(/^(?:og|media)\/[A-Za-z0-9_-]+\.(png|jpe?g|webp)$/.exec(key) || [])[1]];
  if (!type) return asset;

  const cache = caches.default, ck = new Request(new URL("/" + key, request.url));
  const reply = (body, from) => new Response(body, { headers: { "content-type": type, "cache-control": KEEP, "x-content-type-options": "nosniff", "x-photo": from } });
  const send = (body, from) => {
    const res = reply(body, from);
    waitUntil(cache.put(ck, res.clone()).catch(() => {}));
    return request.method === "HEAD" ? new Response(null, res) : res;
  };

  const hit = await cache.match(ck);
  if (hit) return request.method === "HEAD" ? new Response(null, hit) : hit;

  const saved = env.PHOTOS && await env.PHOTOS.get(key).catch(() => null);
  if (saved) return send(await saved.arrayBuffer(), "r2");

  const src = await fetch(REPO + key).catch(() => null);
  if (!src || !src.ok) return asset;
  const body = await src.arrayBuffer();
  if (env.PHOTOS) waitUntil(env.PHOTOS.put(key, body, { httpMetadata: { contentType: type, cacheControl: KEEP } }).catch(() => {}));
  return send(body, "github");
}
