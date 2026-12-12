// देशकाल की चौपाल: किसी लेख की राय पढ़ना (GET) और नयी राय या "सहमत" भेजना (POST)
// GET  /api/charcha?t=lekh:some-id          → छपी हुई राय
// POST /api/charcha {t, name, place, text, parent, lang, url, el, web}   → नयी राय
// POST /api/charcha {op:"like", id}          → "सहमत"
import { json, currentUser, sendMail, mailShell, REPLY } from "./_lib.js";
import { ensure, okThread, clean, verdict, ipHash, hmac, escH } from "./_charcha.js";

const MSG = {
  hi: { name: "अपना नाम लिखिए।", short: "बात थोड़ी और खुल कर लिखिए, कम से कम दस अक्षर।", wait: "थोड़ा ठहरिए, आपकी पिछली बात अभी-अभी आयी है।", dup: "यह बात चौपाल में पहले से है।", ok: "शुक्रिया! आपकी बात चौपाल में आ गयी।", held: "शुक्रिया! आपकी बात संपादक की नज़र से गुज़र कर जल्द दिखेगी।", bad: "अभी बात भेजी नहीं जा सकी। थोड़ी देर बाद फिर कोशिश कीजिए।" },
  en: { name: "Please write your name.", short: "Say a little more: at least ten characters.", wait: "Give it a moment, your last note just arrived.", dup: "This is already in the Chaupal.", ok: "Thank you! Your note is in the Chaupal.", held: "Thank you! Your note will appear once an editor has read it.", bad: "Could not send right now. Please try again in a while." },
  ur: { name: "اپنا نام لکھیے۔", short: "بات تھوڑی کھل کر لکھیے، کم از کم دس حروف۔", wait: "ذرا ٹھہریے، آپ کی پچھلی بات ابھی ابھی آئی ہے۔", dup: "یہ بات چوپال میں پہلے سے ہے۔", ok: "شکریہ! آپ کی بات چوپال میں آ گئی۔", held: "شکریہ! آپ کی بات مدیر کی نظر سے گزر کر جلد دکھائی دے گی۔", bad: "ابھی بات بھیجی نہیں جا سکی۔ تھوڑی دیر بعد پھر کوشش کیجیے۔" }
};
const nostore = { "cache-control": "no-store" };

export async function onRequestGet({ request, env }) {
  const t = new URL(request.url).searchParams.get("t") || "";
  if (!okThread(t)) return json({ ok: false }, 400, nostore);
  if (!env.DB) return json({ ok: false, offline: true }, 503, nostore);
  await ensure(env.DB);
  const iph = await ipHash(env, request);
  const { results } = await env.DB.prepare(
    "SELECT c.id,c.parent,c.name,c.place,c.text,c.lang,c.created,c.status,c.member,c.likes,(SELECT 1 FROM charcha_likes l WHERE l.cid=c.id AND l.iph=?) mine FROM charcha c WHERE c.thread=? AND c.status IN ('ok','pick') ORDER BY c.created ASC LIMIT 600"
  ).bind(iph, t).all();
  const list = (results || []).map(r => ({ id: r.id, parent: r.parent || 0, name: r.name, place: r.place || "", text: r.text, lang: r.lang, t: r.created, pick: r.status === "pick", member: !!r.member, likes: r.likes || 0, mine: !!r.mine }));
  return json({ ok: true, count: list.length, list }, 200, nostore);
}

export async function onRequestPost({ request, env, waitUntil }) {
  let b = {}; try { b = await request.json(); } catch {}
  const lg = ["hi", "en", "ur"].includes(b.lang) ? b.lang : "hi", M = MSG[lg];
  if (!env.DB) return json({ ok: false, offline: true, msg: M.bad }, 503);
  await ensure(env.DB);
  const iph = await ipHash(env, request), now = Date.now();

  if (b.op === "like") {
    const id = parseInt(b.id, 10);
    if (!id) return json({ ok: false }, 400);
    const r = await env.DB.prepare("INSERT OR IGNORE INTO charcha_likes(cid,iph) VALUES(?,?)").bind(id, iph).run();
    if (r.meta && r.meta.changes) await env.DB.prepare("UPDATE charcha SET likes=likes+1 WHERE id=?").bind(id).run();
    const row = await env.DB.prepare("SELECT likes FROM charcha WHERE id=?").bind(id).first();
    return json({ ok: true, likes: row ? row.likes : 0 });
  }

  const t = String(b.t || "");
  if (!okThread(t)) return json({ ok: false, msg: M.bad }, 400);
  // बॉट-जाल: छिपा हुआ खाना भरा हो या फ़ॉर्म तीन सेकंड से पहले भेजा गया हो, तो चुपचाप "हो गया" कह दो
  if (b.web || !(Number(b.el) >= 3000)) return json({ ok: true, status: "held", msg: M.held });

  const user = await currentUser(env, request).catch(() => null);
  const name = clean(b.name || (user && user.name), 40), place = clean(b.place, 40).replace(/\n/g, " "), text = clean(b.text, 1500);
  if (name.length < 2) return json({ ok: false, field: "name", msg: M.name }, 400);
  if (text.replace(/\s/g, "").length < 10) return json({ ok: false, field: "text", msg: M.short }, 400);
  const path = /^\/[a-z0-9\/\-]{0,160}$/i.test(String(b.url || "")) ? b.url : "";

  // दर-सीमा: 30 सेकंड में एक, घंटे में आठ से ज़्यादा हो तो संपादक के पास
  const recent = await env.DB.prepare("SELECT COUNT(*) n, MAX(created) last FROM charcha WHERE iph=? AND created>?").bind(iph, now - 3600e3).first();
  if (recent && recent.last && now - recent.last < 30e3) return json({ ok: false, msg: M.wait }, 429);
  const dup = await env.DB.prepare("SELECT id FROM charcha WHERE thread=? AND text=? LIMIT 1").bind(t, text).first();
  if (dup) return json({ ok: false, msg: M.dup }, 409);

  let parent = parseInt(b.parent, 10) || null;
  if (parent) { const p = await env.DB.prepare("SELECT id,parent FROM charcha WHERE id=? AND thread=?").bind(parent, t).first(); parent = p ? (p.parent || p.id) : null; }

  let status = env.CHARCHA_PREMOD === "1" ? "held" : verdict(text, name);
  if (recent && recent.n >= 8) status = "held";
  const r = await env.DB.prepare("INSERT INTO charcha(thread,parent,name,place,text,lang,url,created,status,member,iph) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
    .bind(t, parent, name, place, text, lg, path, now, status, user ? 1 : 0, iph).run();
  const id = r.meta && r.meta.last_row_id;

  // संपादक को ईमेल: हर राय, एक-क्लिक कार्रवाई के साथ (लिंक खोलने पर पहले पुष्टि का पन्ना आता है)
  if (env.RESEND_API_KEY && env.CHARCHA_MAIL !== "0" && id) {
    const origin = new URL(request.url).origin;
    const act = async a => `${origin}/api/charcha-mod?id=${id}&a=${a}&k=${(await hmac(env, `mod|${id}|${a}`)).slice(0, 40)}`;
    const btn = (href, label, bg) => `<a href="${href}" style="display:inline-block;background:${bg};color:#fff;text-decoration:none;padding:9px 16px;margin:0 6px 8px 0;font-size:15px">${label}</a>`;
    const links = status === "held"
      ? btn(await act("ok"), "छापें", "#2E3F8F") + btn(await act("del"), "मिटाएं", "#A63E26")
      : btn(await act("pick"), "संपादक की पसंद बनाएं", "#B27D1E") + btn(await act("hide"), "छिपाएं", "#555963") + btn(await act("del"), "मिटाएं", "#A63E26");
    const inner = `<p style="font-size:15px;color:#555963">${status === "held" ? "<b style=\"color:#A63E26\">रुकी हुई राय</b> (कड़ी, नंबर या आपत्तिजनक शब्द), आपकी मंज़ूरी के बिना नहीं छपेगी।" : "यह राय छप चुकी है।"} ${path ? `लेख: <a href="${origin}${escH(path)}#charcha" style="color:#2E3F8F">${escH(path)}</a>` : escH(t)}</p>
<blockquote style="margin:14px 0;padding:14px 18px;background:#E6E8E1;font-size:17px;line-height:1.8;white-space:pre-wrap">${escH(text)}</blockquote>
<p style="font-size:15px">${escH(name)}${place ? ", " + escH(place) : ""}${user ? " (पंजीकृत पाठक)" : ""}${parent ? " · जवाब" : ""}</p><p>${links}</p>`;
    const p = sendMail(env, { to: env.CHARCHA_MOD_TO || REPLY(env), subject: `चौपाल: ${name} की राय${status === "held" ? " (रुकी हुई)" : ""}`, html: mailShell("चौपाल में नयी राय", inner) }).catch(() => {});
    if (waitUntil) waitUntil(p); else await p;
  }
  const item = { id, parent: parent || 0, name, place, text, lang: lg, t: now, pick: false, member: !!user, likes: 0, mine: false };
  return json({ ok: true, status, msg: status === "held" ? M.held : M.ok, item: status === "held" ? null : item });
}
