// देशकाल: न्यूज़लेटर segment की पूरी सूची (नाम-पते) सिर्फ़ sampark@ पर भेजना.
// यह एक-बार का औज़ार है. कोई ईमेल पता लॉग में नहीं छपता — सिर्फ़ गिनती.
const fs = require("fs");
const KEY = process.env.RESEND_API_KEY;
const SEG = process.env.RESEND_SEGMENT_ID || "e42dda3d-4db2-43ff-8c3d-15458393f636";
const TO = "sampark@deshkaal.xyz";
const H = { authorization: "Bearer " + KEY };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(u) {
  const r = await fetch("https://api.resend.com" + u, { headers: H });
  let b = null;
  try { b = await r.json(); } catch (e) {}
  return { status: r.status, body: b };
}

async function listAll(base) {
  let all = [], after = null;
  for (let i = 0; i < 100; i++) {
    const u = base + (base.includes("?") ? "&" : "?") + "limit=100" + (after ? "&after=" + encodeURIComponent(after) : "");
    const r = await get(u);
    if (r.status !== 200) { console.log("सूची नहीं मिली, status:", r.status); break; }
    const d = (r.body && r.body.data) || [];
    all = all.concat(d);
    if (d.length < 100) break;
    after = d[d.length - 1].id;
  }
  return all;
}

const inSeg = (c) => Array.isArray(c.segments) && c.segments.some((s) => (typeof s === "string" ? s : s.id) === SEG);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

(async () => {
  if (!KEY) { console.log("RESEND_API_KEY नहीं"); process.exit(1); }
  let members = await listAll("/contacts?segment_id=" + SEG);
  if (!members.length) {
    const all = await listAll("/contacts");
    members = all.filter(inSeg);
  }
  members.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));

  const q = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  const rows = [["email", "first_name", "last_name", "status", "added_on"]];
  for (const c of members) rows.push([c.email, c.first_name || "", c.last_name || "", c.unsubscribed ? "unsubscribed" : "active", String(c.created_at || "").slice(0, 10)]);
  const csv = rows.map((r) => r.map(q).join(",")).join("\n") + "\n";
  fs.writeFileSync("/tmp/audience.csv", csv, "utf8");

  const active = members.filter((c) => !c.unsubscribed);
  const lines = active.map((c, i) => `${i + 1}. ${c.email}${c.first_name || c.last_name ? " — " + [c.first_name, c.last_name].filter(Boolean).join(" ") : ""}`);
  const off = members.filter((c) => c.unsubscribed).map((c) => `${c.email}`);

  const when = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const intro = `देशकाल न्यूज़लेटर की segment (General) की पूरी सूची — यह मेल सिर्फ़ sampark@ पर गया है.
कुल दर्ज: ${members.length} · सक्रिय: ${active.length} · हटे (unsubscribed): ${off.length}
तारीख़: ${when}`;
  const plain = intro + "\n\nसक्रिय पते:\n" + lines.join("\n") + (off.length ? "\n\nहटे हुए पते:\n" + off.join("\n") : "") + "\n\nसाथ में audience.csv जुड़ा है.\n";
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.65">
<p>${intro.replace(/\n/g, "<br>")}</p>
<p><b>सक्रिय पते (${active.length})</b></p>
<pre style="font-size:13px;white-space:pre-wrap;background:#F1F2EE;padding:12px;border:1px solid #CFD2C8">${esc(lines.join("\n"))}</pre>
${off.length ? `<p><b>हटे हुए पते (${off.length})</b></p><pre style="font-size:13px;white-space:pre-wrap;background:#F1F2EE;padding:12px;border:1px solid #CFD2C8">${esc(off.join("\n"))}</pre>` : ""}
<p>साथ में <b>audience.csv</b> जुड़ा है — वही सूची, spreadsheet में खोलने लायक.</p></div>`;

  const payload = {
    from: "देशकाल <patra@deshkaal.xyz>", to: [TO],
    subject: `देशकाल न्यूज़लेटर · पूरी सूची (निजी) · ${when}`,
    html, text: plain,
    attachments: [{ filename: "deshkaal-audience.csv", content: Buffer.from(csv, "utf8").toString("base64") }]
  };
  let r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify(payload) });
  let st = r.status;
  if (st >= 300) {
    console.log("अटैचमेंट के साथ नहीं गया, status:", st, "— बिना अटैचमेंट दोबारा");
    delete payload.attachments;
    await sleep(1500);
    r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify(payload) });
    st = r.status;
  }
  console.log("मेल स्थिति:", st, st < 300 ? "भेजा" : "नहीं गया");
  console.log("कुल", members.length, "· सक्रिय", active.length, "· हटे", off.length);
  if (st >= 300) process.exit(1);
})().catch((e) => { console.error("त्रुटि:", e.message); process.exit(1); });
