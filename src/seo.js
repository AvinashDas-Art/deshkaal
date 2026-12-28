/* Build the sitemap from actual generated, indexable, self-canonical pages. */
const fs = require('node:fs'), path = require('node:path');
const xml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function pagesIn(root, site) {
  const pages=[];
  function walk(dir) {
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})) {
      const file=path.join(dir,entry.name);
      if(entry.isDirectory()){walk(file);continue}
      if(entry.name!=='index.html')continue;
      const html=fs.readFileSync(file,'utf8');
      const url=site+'/'+path.relative(root,file).split(path.sep).join('/').replace(/index\.html$/,'');
      const canonical=html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
      const robots=html.match(/<meta name="robots" content="([^"]+)"/i)?.[1]||'';
      const indexable=!/(?:^|[\s,])noindex(?:$|[\s,])/i.test(robots);
      if(indexable&&canonical!==url)throw Error(`Wrong canonical for ${url}: ${canonical}`);
      const published=html.match(/<meta property="article:published_time" content="(\d{4}-\d{2}-\d{2})/i)?.[1];
      pages.push({url,html,indexable,published});
    }
  }
  walk(root);return pages.sort((a,b)=>a.url.localeCompare(b.url));
}
/* सूची वाले पन्ने (पहला पन्ना, श्रेणियां, कार्टूनिस्ट, हमसफ़र वग़ैरह): इनकी अपनी तारीख़ नहीं होती,
   इसलिए lastmod उनमें लगी सबसे नयी सामग्री की तारीख़ है। नीति, निजता, जुड़िए और भेजिए जैसे पन्ने जानबूझकर
   बाहर हैं: Google lastmod तभी मानता है जब वह सच हो। */
const LISTING=/^\/(?:(?:en|ur)\/)?(?:(?:weekly|purane|hamsafar|morcha|live|cartoon\/[a-z][a-z0-9-]*|shreni\/[a-z0-9-]+)\/)?$/;
function lastmod(page,site) {
  if(page.published)return page.published;
  const p=page.url.slice(site.length);
  const own=p.match(/\/(?:akhbar|live)\/(\d{4}-\d{2}-\d{2})\/$/)?.[1];
  if(own)return own;
  if(!LISTING.test(p))return '';
  const lang=p.match(/^\/(?:en|ur)(?=\/)/)?.[0]||'';
  const section=p.match(/\/(?:live|cartoon\/[^/]+)\/$/)?p:lang+'/';
  const newest=prefix=>[...page.html.matchAll(/href="(\/[^"]*?(\d{4}-\d{2}-\d{2})[^"]*)"/g)]
    .filter(m=>m[1].startsWith(prefix)).map(m=>m[2]).sort().pop()||'';
  /* राजेंद्र धोड़पकर के कार्टून सीधे /cartoon/तारीख़/ पर हैं, कलाकार के नाम वाले पते पर नहीं */
  return newest(section)||(/\/cartoon\//.test(p)?newest(lang+'/cartoon/2'):'');
}
/* साइटमैप में सिर्फ़ वे पन्ने जिन्हें Google पहले पढ़े (28 दिसंबर 2026): Google रोज़ गिने-चुने नये पन्ने ही पढ़ता है और
   7,000 से ज़्यादा क़तार में थे। उर्दू टिप्पणियां और कार्टूनों के अंग्रेज़ी-उर्दू पन्ने खोज में आ सकते हैं (noindex नहीं हैं,
   hreflang और भाषा के मेन्यू से जुड़े हैं), बस साइटमैप में आगे नहीं किये जाते। */
const inSitemap=(page,site)=>page.indexable&&!/^\/(?:ur\/lekh|(?:en|ur)\/cartoon)\/./.test(page.url.slice(site.length));
function sitemap(root,site) {
  const pages=pagesIn(root,site).filter(p=>inSitemap(p,site));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p=>{const d=lastmod(p,site);return `<url><loc>${xml(p.url)}</loc>${d?`<lastmod>${d}</lastmod>`:''}</url>`}).join('\n')}\n</urlset>\n`;
}
function newsSitemap(root,site){
  /* Google News सिर्फ़ पिछले दो दिन के लेख मांगता है: आज और कल (भारतीय समय) */
  const cut=new Date(Date.now()+5.5*36e5-864e5).toISOString().slice(0,10);
  const pages=pagesIn(root,site).filter(p=>p.indexable&&p.published&&p.published>=cut&&!/\/(en|ur)\//.test(p.url.slice(site.length)));
  const title=h=>(h.match(/<meta property="og:title" content="([^"]*)"/i)||[])[1]||(h.match(/<title>([^<]*)<\/title>/i)||[])[1]||'';
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${pages.map(p=>`<url><loc>${xml(p.url)}</loc><news:news><news:publication><news:name>देशकाल</news:name><news:language>hi</news:language></news:publication><news:publication_date>${p.published}</news:publication_date><news:title>${xml(title(p.html).replace(/&quot;/g,'"').replace(/&amp;/g,'&'))}</news:title></news:news></url>`).join('\n')}\n</urlset>\n`;
}
module.exports={pagesIn,inSitemap,lastmod,sitemap,newsSitemap};
