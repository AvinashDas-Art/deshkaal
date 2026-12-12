// देशकाल की चौपाल: संपादक की कार्रवाई (ईमेल के बटन से)
// GET पर सिर्फ़ पुष्टि का पन्ना (ताकि ईमेल-स्कैनर लिंक खोल कर कुछ बदल न दें), POST पर असल कार्रवाई.
import { hmac, ensure, escH } from "./_charcha.js";
const ACT = { ok: ["छापें", "ok"], pick: ["संपादक की पसंद बनाएं", "pick"], hide: ["छिपाएं", "hidden"], del: ["मिटाएं", null] };
const page = (title, inner, status = 200) => new Response(`<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>चौपाल · देशकाल</title></head>
<body style="margin:0;background:#F1F2EE;font-family:'Noto Sans Devanagari',Arial,sans-serif;color:#1F2126"><div style="max-width:620px;margin:0 auto;padding:32px 22px">
<div style="font-size:38px;font-weight:700">देश<span style="color:#CF3A2E">काल</span> <small style="font-size:16px;color:#555963;font-weight:400">चौपाल</small></div>
<h1 style="font-size:22px;margin:22px 0 12px">${title}</h1>${inner}</div></body></html>`, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

async function check(env, url) {
  const id = parseInt(url.searchParams.get("id"), 10), a = url.searchParams.get("a") || "", k = url.searchParams.get("k") || "";
  if (!id || !ACT[a] || !env.DB) return null;
  const good = (await hmac(env, `mod|${id}|${a}`)).slice(0, 40);
  if (k.length !== good.length) return null;
  let diff = 0; for (let i = 0; i < k.length; i++) diff |= k.charCodeAt(i) ^ good.charCodeAt(i);
  return diff ? null : { id, a, k };
}
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), c = await check(env, url);
  if (!c) return page("यह लिंक काम नहीं कर रहा", "<p>लिंक अधूरा है या बदल गया है।</p>", 400);
  await ensure(env.DB);
  const row = await env.DB.prepare("SELECT name,place,text,status,url FROM charcha WHERE id=?").bind(c.id).first();
  if (!row) return page("यह राय अब नहीं है", "<p>शायद पहले ही मिटा दी गयी।</p>", 404);
  return page(`${ACT[c.a][0]}?`, `<blockquote style="margin:0 0 14px;padding:14px 18px;background:#E6E8E1;font-size:17px;line-height:1.8;white-space:pre-wrap">${escH(row.text)}</blockquote>
<p>${escH(row.name)}${row.place ? ", " + escH(row.place) : ""} · अभी की स्थिति: <b>${{ ok: "छपी हुई", pick: "संपादक की पसंद", held: "रुकी हुई", hidden: "छिपी हुई" }[row.status] || row.status}</b></p>
<form method="post"><button style="background:${c.a === "del" ? "#A63E26" : "#2E3F8F"};color:#fff;border:0;padding:12px 22px;font-size:17px;cursor:pointer">हां, ${ACT[c.a][0]}</button></form>`);
}
export async function onRequestPost({ request, env }) {
  const url = new URL(request.url), c = await check(env, url);
  if (!c) return page("यह लिंक काम नहीं कर रहा", "<p>लिंक अधूरा है या बदल गया है।</p>", 400);
  await ensure(env.DB);
  const row = await env.DB.prepare("SELECT url FROM charcha WHERE id=?").bind(c.id).first();
  if (!row) return page("यह राय अब नहीं है", "<p>शायद पहले ही मिटा दी गयी।</p>", 404);
  if (c.a === "del") {
    await env.DB.batch([env.DB.prepare("DELETE FROM charcha WHERE id=? OR parent=?").bind(c.id, c.id), env.DB.prepare("DELETE FROM charcha_likes WHERE cid=?").bind(c.id)]);
  } else {
    await env.DB.prepare("UPDATE charcha SET status=? WHERE id=?").bind(ACT[c.a][1], c.id).run();
  }
  const back = row.url ? `<p><a href="${escH(row.url)}#charcha" style="color:#2E3F8F">लेख की चौपाल देखिए →</a></p>` : "";
  return page("हो गया", `<p>${{ ok: "राय छप गयी।", pick: "राय अब संपादक की पसंद के रूप में सबसे ऊपर दिखेगी।", hide: "राय छिपा दी गयी।", del: "राय (और उसके जवाब) मिटा दिये गये।" }[c.a]}</p>${back}`);
}
