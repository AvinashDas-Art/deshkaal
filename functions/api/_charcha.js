// देशकाल की चौपाल (लेखों पर पाठकों की राय): साझा मदद
// कोई खाता ज़रूरी नहीं। IP पता नहीं रखा जाता, सिर्फ़ उसका एकतरफ़ा हैश (दर-सीमा और दोहराव रोकने के लिए).
export const CK = env => env.CHARCHA_KEY || env.RESEND_API_KEY || "deshkaal-charcha";
const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
export async function hmac(env, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(CK(env)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
export const ipHash = async (env, request) => (await hmac(env, "ip|" + (request.headers.get("cf-connecting-ip") || "0"))).slice(0, 32);
export async function ensure(db) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS charcha(id INTEGER PRIMARY KEY AUTOINCREMENT, thread TEXT NOT NULL, parent INTEGER, name TEXT, place TEXT, text TEXT, lang TEXT, url TEXT, created INTEGER, status TEXT DEFAULT 'ok', member INTEGER DEFAULT 0, likes INTEGER DEFAULT 0, iph TEXT)"),
    db.prepare("CREATE INDEX IF NOT EXISTS charcha_thread ON charcha(thread, status)"),
    db.prepare("CREATE INDEX IF NOT EXISTS charcha_iph ON charcha(iph, created)"),
    db.prepare("CREATE TABLE IF NOT EXISTS charcha_likes(cid INTEGER, iph TEXT, PRIMARY KEY(cid, iph))")
  ]);
}
export const okThread = t => typeof t === "string" && /^[a-z]{2,6}:[a-z0-9][a-z0-9-]{1,110}$/.test(t);
// साफ़ टेक्स्ट: नियंत्रण-अक्षर हटाना, ज़्यादा ख़ाली पंक्तियां समेटना
export const clean = (s, max) => String(s || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‍⁠﻿]/g, "").replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
export const escH = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ऐसी टिप्पणी सीधे नहीं छपती, पहले संपादक देखते हैं: कड़ी, फ़ोन नंबर, गाली या नफ़रत के शब्द, चीख़ते बड़े अक्षर
const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|in|net|org|xyz|info|link|ly|me|io|co|ru|top|site|shop|click)\b|t\.me\/|wa\.me\/|bit\.ly)/i;
const PHONE = /(\+?\d[\d\s-]{9,}\d)/;
const BAD = /(madarchod|behenchod|bhenchod|bhosd|chutiy|randi|harami|gaand|\blund\b|\bmc\b|\bbc\b|fuck|bitch|slut|whore|kafir|katu[aw]?|mulle|jihadi|sickular|libtard|presstitute|मादरचोद|बहनचोद|भेनचोद|भोसड़|चूतिय|रंडी|हरामी|गांड|लौड़|कटुआ|कटवा|मुल्ले|जिहादी|सिकुलर|प्रेस्टीट्यूट|حرامی|رنڈی|کتیا)/i;
export function verdict(text, name) {
  const all = text + " " + name;
  if (LINK.test(all) || PHONE.test(all)) return "held";
  if (BAD.test(all)) return "held";
  const latin = text.replace(/[^A-Za-z]/g, "");
  if (latin.length > 30 && latin.replace(/[^A-Z]/g, "").length / latin.length > 0.6) return "held";
  if (/(.)\1{9,}/u.test(text)) return "held";
  return "ok";
}
