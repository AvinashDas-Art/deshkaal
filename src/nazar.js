// "देशकाल की नज़र" का शीर्षक डिब्बा ख़ुद लगाता है। लेख के nazar पाठ की शुरुआत में वही शीर्षक
// लिखा हो ("देशकाल की नज़र: ...", "देशकाल की नज़र में ..."), तो यहां हट जाता है, ताकि दो बार न छपे।
// यही नियम scripts/vartani.py (NAZAR_LABEL) में भी है, जो डेटा फ़ाइल ठीक करता है।
const LABEL = /^\s*(?:देशकाल की (?:नज़र|नज़र|नजर)(?:\s*[:：]|\s+में(?=[\s,]),?)|دیش ?کال کی نظر(?:\s*[:：]|\s+میں(?=[\s،])،?)|(?:In )?Deshkaal['’]s view\s*[:：,])\s*/i;
const stripLabel = p => {
  if (typeof p !== "string") return p;
  const out = p.replace(LABEL, "");
  return out === p || !out ? p : out[0].toUpperCase() + out.slice(1);
};
const cleanNazar = a => { if (Array.isArray(a.nazar)) a.nazar = a.nazar.map(stripLabel); return a; };
module.exports = { stripLabel, cleanNazar };
