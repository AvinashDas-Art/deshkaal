// देशकाल: Facebook पेज और Instagram पर अपने आप पोस्ट (Meta Graph API).
const fs = require("fs"), path = require("path");
const SITE = "https://deshkaal.xyz", G = "https://graph.facebook.com/v21.0";
const env = process.env, DRY = !!env.DRY_RUN;
const IG_SINGLES = +(env.IG_SINGLES || 6);

const M = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
const istDay = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const day = env.DAY || istDay();
const file = path.join("data/days", day + ".json");
const CHECK = process.argv[2] === "check";
if (!CHECK && !fs.existsSync(file)) { console.log("आज का अंक नहीं मिला:", day); process.exit(0); }
const items = CHECK ? [] : (j => Array.isArray(j) ? j : j.items)(JSON.parse(fs.readFileSync(file, "utf8"))); /* नये अंकों में {voices, items} */
const news = items.filter(a => a.cat !== "साहित्य"), lit = items.filter(a => a.cat === "साहित्य");
const d = new Date(day + "T00:00:00Z"), label = `${d.getUTCDate()} ${M[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const url = a => `${SITE}/lekh/${a.id}/`;
const short = a => `${SITE}/k/${a.id.slice(2).replace(/-/g, "")}`;
const img = n => `${SITE}/ig/${n}.jpg`;
const TAG = { "देश": "#भारत", "दुनिया": "#दुनिया", "समाज": "#समाज", "अर्थ": "#अर्थव्यवस्था", "पर्यावरण": "#पर्यावरण", "स्त्री": "#स्त्री", "संस्कृति": "#संस्कृति", "साहित्य": "#साहित्य" };
const tags = a => ["#देशकाल", TAG[a.cat], "#हिंदी", "#ज़रूरी_ख़बरें"].filter(Boolean).join(" ");
const cut = (t, n) => t.length > n ? t.slice(0, n - 1).trim() + "…" : t;

const stateFile = path.join("data/social", day + ".json");
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, "utf8")) : { fb: {}, ig: {} };
const save = () => { if (DRY) return; fs.mkdirSync("data/social", { recursive: true }); fs.writeFileSync(stateFile, JSON.stringify(state, null, 1)); };

async function api(p, params = {}, method = "POST") {
  if (DRY && method === "POST") { console.log("  [DRY]", p, Object.keys(params).join(",")); return { id: "dry-" + Math.random().toString(36).slice(2, 8) }; }
  const body = new URLSearchParams({ ...params, access_token: p.startsWith("/" + env.IG_USER_ID) ? (env.IG_TOKEN || env.FB_PAGE_TOKEN) : env.FB_PAGE_TOKEN });
  const r = method === "POST" ? await fetch(G + p, { method, body }) : await fetch(G + p + "?" + body);
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`${p}: ${JSON.stringify(j.error || j)}`);
  return j;
}
const fbOn = () => env.FB_PAGE_ID && env.FB_PAGE_TOKEN;
const igOn = () => env.IG_USER_ID && (env.IG_TOKEN || env.FB_PAGE_TOKEN);

function morningText(forIG) {
  const L = news[0];
  const line = (a, i) => forIG ? `${i}. ${a.h}` : `${i}. ${a.h}\n${short(a)}`;
  return [`देशकाल · ${label}`, "ज़रूरी ख़बरों तक जाती एक पगडंडी", "",
    "आज की बड़ी बहस", L.h, L.dek, "", `आज का सवाल: ${L.sawal}`, "",
    "आज की टिप्पणियां", ...news.slice(1, 10).map((a, i) => line(a, i + 2)), "",
    ...(lit.length ? ["साहित्य", ...lit.slice(0, 3).map(a => forIG ? `· ${a.h}` : `· ${a.h}\n${short(a)}`), ""] : []),
    forIG ? "पूरा अंक deshkaal.xyz पर, लिंक बायो में।" : `पूरा अंक: ${SITE}`,
    "", "#देशकाल #हिंदी #ज़रूरी_ख़बरें #आज_की_ख़बरें"].join("\n");
}
function storyText(a, forIG) {
  const nz = (a.nazar || [])[0] || "";
  return [a.h, "", a.dek, "", ...(nz ? [cut(nz, forIG ? 600 : 400), ""] : []),
    `मूल: ${a.by} · ${a.pub}`, forIG ? `पूरा सार: deshkaal.xyz (लिंक बायो में)` : "", "", tags(a)].filter((x, i, arr) => !(x === "" && arr[i - 1] === "")).join("\n");
}

async function igReady(id) {
  if (DRY) return;
  for (let i = 0; i < 20; i++) {
    const j = await api("/" + id, { fields: "status_code" }, "GET");
    if (j.status_code === "FINISHED") return;
    if (j.status_code === "ERROR") throw new Error("Instagram ने तस्वीर नहीं ली: " + id);
    await new Promise(r => setTimeout(r, 4000));
  }
  throw new Error("Instagram कंटेनर तैयार नहीं हुआ: " + id);
}
async function igPublish(creation) {
  await igReady(creation);
  // Instagram कभी FINISHED के बाद भी "Media ID is not available" (9007) लौटाता है: थोड़ा रुककर तीन बार और कोशिश
  for (let i = 0; ; i++) {
    try { return await api(`/${env.IG_USER_ID}/media_publish`, { creation_id: creation }); }
    catch (err) {
      if (i >= 3 || !/9007|not ready|not available/i.test(err.message)) throw err;
      await new Promise(r => setTimeout(r, 15000));
    }
  }
}

async function morning() {
  const slides = [`${day}-cover`, ...news.slice(0, 8).map(a => a.id), `${day}-end`];
  if (fbOn() && !state.fb.morning) {
    try {
      const ids = [];
      for (const s of slides.slice(0, 9)) ids.push((await api(`/${env.FB_PAGE_ID}/photos`, { url: img(s), published: "false" })).id);
      const r = await api(`/${env.FB_PAGE_ID}/feed`, { message: morningText(false), attached_media: JSON.stringify(ids.map(id => ({ media_fbid: id }))) });
      state.fb.morning = r.id; save(); console.log("Facebook: सुबह का अंक", r.id);
    } catch (err) {
      console.error("Facebook सुबह का अंक फ़ेल:", err.message);
    }
  }
  if (igOn() && !state.ig.morning) {
    try {
      const kids = [];
      for (const s of slides) kids.push((await api(`/${env.IG_USER_ID}/media`, { image_url: img(s), is_carousel_item: "true" })).id);
      for (const k of kids) await igReady(k);
      const c = await api(`/${env.IG_USER_ID}/media`, { media_type: "CAROUSEL", children: kids.join(","), caption: morningText(true) });
      const r = await igPublish(c.id); state.ig.morning = r.id; save(); console.log("Instagram: कैरोसेल", r.id);
    } catch (err) {
      console.error("Instagram कैरोसेल फ़ेल (ब्लॉक या सीमा):", err.message);
      state.ig.morning = "skipped-" + Date.now();
      save();
    }
  }
}

async function next() {
  state.fb.items ||= {}; state.ig.items ||= {};
  if (fbOn()) {
    try {
      const a = items.find(x => !state.fb.items[x.id]);
      if (a) { const r = await api(`/${env.FB_PAGE_ID}/feed`, { message: storyText(a, false), link: url(a) }); state.fb.items[a.id] = r.id; save(); console.log("Facebook:", a.id, r.id); }
    } catch (err) {
      console.error("Facebook पोस्ट फ़ेल:", err.message);
    }
  }
  if (igOn()) {
    try {
      const done = Object.keys(state.ig.items).length;
      state.ig.tick = (state.ig.tick || 0) + 1; save();
      const pick = [...news.slice(0, IG_SINGLES - 1), ...lit.slice(0, 1)].find(x => !state.ig.items[x.id]);
      if (pick && done < IG_SINGLES && state.ig.tick % 3 === 1) {
        const c = await api(`/${env.IG_USER_ID}/media`, { image_url: img(pick.id), caption: storyText(pick, true) });
        const r = await igPublish(c.id); state.ig.items[pick.id] = r.id; save(); console.log("Instagram:", pick.id, r.id);
      }
    } catch (err) {
      console.error("Instagram सिंगल पोस्ट फ़ेल:", err.message);
    }
  }
  const fbLeft = fbOn() && items.some(x => !state.fb.items[x.id]);
  const igLeft = igOn() && Object.keys(state.ig.items).length < IG_SINGLES && [...news.slice(0, IG_SINGLES - 1), ...lit.slice(0, 1)].some(x => !state.ig.items[x.id]);
  if (!fbLeft && !igLeft) { console.log("आज का सब जा चुका"); fs.writeFileSync(".social-done", "1"); }
}

(async () => {
  if (!fbOn() && !igOn() && !DRY) return console.log("Facebook/Instagram: secret नहीं, छोड़ा");
  if (fbOn() && !DRY) {
    try {
      const j = await (await fetch(`${G}/${env.FB_PAGE_ID}?fields=access_token&access_token=${encodeURIComponent(env.FB_PAGE_TOKEN)}`)).json();
      if (j.access_token) { env.FB_PAGE_TOKEN = j.access_token; console.log("पेज टोकन मिला"); }
      else if (j.error) console.log("पेज टोकन नहीं मिला:", j.error.message);
    } catch (e) { console.log("पेज टोकन मांगने में दिक़्क़त:", e.message); }
  }
  const mode = process.argv[2] || "next";
  if (mode === "check") {
    try {
      if (fbOn()) { const p = await api(`/${env.FB_PAGE_ID}`, { fields: "name" }, "GET"); console.log("Facebook पेज ठीक:", p.name); }
      if (igOn()) { const u = await api(`/${env.IG_USER_ID}`, { fields: "username" }, "GET"); console.log("Instagram ठीक: @" + u.username); }
    } catch (e) { console.error(e.message); process.exitCode = 1; }
    return;
  }
  // पहले छपी पोस्ट का कैप्शन सुधारना: node scripts/social.js fixcaption <post-id>
  // (सुर्ख़ियों में कोई शब्द बाद में बदला हो, तो उसी दिन की पोस्ट दोबारा लिखी जा सके.)
  if (mode === "fixcaption") {
    const id = process.argv[3];
    if (!id) { console.error("पोस्ट की id चाहिए"); process.exitCode = 1; return; }
    try {
      const msg = morningText(false);
      const r = await api(`/${id}`, { message: msg }, "POST");
      console.log("कैप्शन बदला:", id, JSON.stringify(r));
      const back = await api(`/${id}`, { fields: "message" }, "GET");
      const got = back.message || "";
      console.log("सुधरा शीर्षक कैप्शन में मिला:", got.includes("सत्ता का नहीं"), "· लंबाई:", got.length);
    } catch (e) { console.error("कैप्शन नहीं बदला:", e.message); process.exitCode = 1; }
    return;
  }
  const missedMorning = (fbOn() && !(state.fb || {}).morning) || (igOn() && !(state.ig || {}).morning);
  try {
    if (mode === "morning" || missedMorning) await morning();
    else await next();
  } catch (e) {
    save(); console.error(e.message);
    if (mode !== "morning" && state.fb.morning) { try { await next(); } catch (e2) { save(); console.error(e2.message); } }
  }
  if (DRY) { console.log("\n--- सुबह, Facebook ---\n" + morningText(false) + "\n\n--- एक ख़बर, Instagram ---\n" + storyText(news[1], true)); }
})();
