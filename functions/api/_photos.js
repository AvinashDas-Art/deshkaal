/* पुरानी तस्वीरें अलग प्रोजेक्ट से (28 दिसंबर 2026)
   Cloudflare Pages के मुफ़्त प्लान में एक साइट में 20,000 फ़ाइलों की हद है। इसलिए build.js तारीख़ वाली पुरानी
   तस्वीरें (public/og, public/media) साइट में नहीं रखता। पते वही रहते हैं; /og/* और /media/* यहां आते हैं:
   1. फ़ाइल साइट में है (पिछले 10 दिन, या बिना तारीख़ वाली) तो वही।
   2. नहीं तो तस्वीरों वाले प्रोजेक्ट deshkaal-photos से (photos/build.js)।
   3. वह न दे पाए तो सीधे GitHub रिपॉज़िटरी से। */
const SOURCES = [["photos", "https://deshkaal-photos.pages.dev/"], ["github", "https://raw.githubusercontent.com/AvinashDas-Art/deshkaal/main/public/"]];
const TYPE = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };

export async function photo({ request, env, waitUntil }) {
  const asset = await env.ASSETS.fetch(request);
  if (asset.status !== 404) return asset;
  if (request.method !== "GET" && request.method !== "HEAD") return asset;

  const key = new URL(request.url).pathname.slice(1);
  const type = TYPE[(/^(?:og|media)\/[A-Za-z0-9_-]+\.(png|jpe?g|webp)$/.exec(key) || [])[1]];
  if (!type) return asset;
  const head = res => request.method === "HEAD" ? new Response(null, res) : res;

  const cache = caches.default, ck = new Request(new URL("/" + key, request.url));
  const hit = await cache.match(ck);
  if (hit) return head(hit);

  for (const [from, base] of SOURCES) {
    const src = await fetch(base + key).catch(() => null);
    if (!src || !src.ok) continue;
    const res = new Response(await src.arrayBuffer(), { headers: { "content-type": type, "cache-control": "public, max-age=2592000", "x-content-type-options": "nosniff", "x-photo": from } });
    waitUntil(cache.put(ck, res.clone()).catch(() => {}));
    return head(res);
  }
  return asset;
}
