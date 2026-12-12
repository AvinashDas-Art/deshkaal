/* देशकाल की चौपाल: लेख के नीचे पाठकों की राय (पढ़ना, लिखना, जवाब, "सहमत") */
(function(){
const S=document.getElementById("charcha");if(!S)return;
const LG=S.dataset.lang||"hi",TH=S.dataset.thread,$=s=>S.querySelector(s);
const TX={
 hi:{n:n=>n?`${n} राय`:"",jump0:"चौपाल में अपनी बात कहिए",jump:n=>`चौपाल: ${n} राय`,
  empty:"<b>चौपाल अभी ख़ाली है।</b> पहली बात आपकी हो सकती है। जो सोचा, जो देखा, जो खटका, लिख डालिए।",
  reply:"जवाब दें",to:n=>`${n} को जवाब`,cancel:"रद्द करें",agree:"सहमत",pick:"संपादक की पसंद",member:"पंजीकृत पाठक",
  fresh:"नयी पहले",top:"सबसे ज़्यादा सहमति",old:"पहले की",more:n=>`और ${n} राय देखिए`,left:n=>`${n} अक्षर बाक़ी`,
  now:"अभी",min:n=>`${n} मिनट पहले`,hr:n=>`${n} घंटे पहले`,day:n=>`${n} दिन पहले`,
  name:"अपना नाम लिखिए।",short:"बात थोड़ी और खुल कर लिखिए, कम से कम दस अक्षर।",fail:"अभी बात भेजी नहीं जा सकी। थोड़ी देर बाद फिर कोशिश कीजिए।",
  off:"चौपाल थोड़ी देर में खुलेगी। तब तक लेख पढ़िए, फिर लौटिए।",sending:"भेज रहे हैं...",yours:"आपकी राय"},
 en:{n:n=>n?`${n} ${n===1?"voice":"voices"}`:"",jump0:"Have your say in the Chaupal",jump:n=>`Chaupal: ${n} ${n===1?"voice":"voices"}`,
  empty:"<b>The Chaupal is empty so far.</b> The first word could be yours. What you thought, what you saw, what bothered you: write it down.",
  reply:"Reply",to:n=>`Replying to ${n}`,cancel:"Cancel",agree:"Agree",pick:"Editor's pick",member:"Registered reader",
  fresh:"Newest",top:"Most agreed",old:"Oldest",more:n=>`Show ${n} more`,left:n=>`${n} characters left`,
  now:"just now",min:n=>`${n} min ago`,hr:n=>`${n} h ago`,day:n=>`${n} ${n===1?"day":"days"} ago`,
  name:"Please write your name.",short:"Say a little more: at least ten characters.",fail:"Could not send right now. Please try again in a while.",
  off:"The Chaupal opens shortly. Read on, and come back.",sending:"Sending...",yours:"Your note"},
 ur:{n:n=>n?`${n} آرا`:"",jump0:"چوپال میں اپنی بات کہیے",jump:n=>`چوپال: ${n} آرا`,
  empty:"<b>چوپال ابھی خالی ہے۔</b> پہلی بات آپ کی ہو سکتی ہے۔ جو سوچا، جو دیکھا، جو کھٹکا، لکھ ڈالیے۔",
  reply:"جواب دیں",to:n=>`${n} کو جواب`,cancel:"منسوخ",agree:"متفق",pick:"مدیر کا انتخاب",member:"رجسٹرڈ قاری",
  fresh:"نئی پہلے",top:"سب سے زیادہ اتفاق",old:"پرانی پہلے",more:n=>`مزید ${n} آرا`,left:n=>`${n} حروف باقی`,
  now:"ابھی",min:n=>`${n} منٹ پہلے`,hr:n=>`${n} گھنٹے پہلے`,day:n=>`${n} دن پہلے`,
  name:"اپنا نام لکھیے۔",short:"بات تھوڑی کھل کر لکھیے، کم از کم دس حروف۔",fail:"ابھی بات بھیجی نہیں جا سکی۔ تھوڑی دیر بعد پھر کوشش کیجیے۔",
  off:"چوپال تھوڑی دیر میں کھلے گی۔ تب تک مضمون پڑھیے، پھر لوٹیے۔",sending:"بھیج رہے ہیں...",yours:"آپ کی رائے"}
}[LG]||{};
const st={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const COL=["var(--neel)","var(--geru)","var(--haldi)","var(--lal)","#3E7B5A","#6A4C93"];
const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.codePointAt(0))>>>0;return COL[h%COL.length]};
const ini=s=>{const t=String(s||"?").trim();const m=t.match(/^[\p{L}\p{M}]+/u);const w=m?m[0]:t;const seg=window.Intl&&Intl.Segmenter?[...new Intl.Segmenter(LG,{granularity:"grapheme"}).segment(w)][0]:null;return seg?seg.segment:[...w][0]||"?"};
const ago=t=>{const s=(Date.now()-t)/1e3;if(s<60)return TX.now;if(s<3600)return TX.min(Math.floor(s/60));if(s<86400)return TX.hr(Math.floor(s/3600));const d=Math.floor(s/86400);if(d<30)return TX.day(d);try{return new Date(t).toLocaleDateString(LG==="en"?"en-IN":LG==="ur"?"ur-IN":"hi-IN",{day:"numeric",month:"long",year:"numeric"})}catch(e){return ""}};
const para=t=>esc(t).split(/\n{2,}/).map(p=>`<p>${p.replace(/\n/g,"<br>")}</p>`).join("");

let list=[],sort=st.get("dk-ch-sort")||"top",shown=12,replyTo=null;
const F=$(".ch-form"),L=$(".ch-list"),msg=$(".ch-msg"),ta=F.querySelector("textarea"),nm=F.querySelector('[name=name]'),pl=F.querySelector('[name=place]'),av=F.querySelector(".ch-av");
const t0=Date.now();
nm.value=st.get("dk-ch-name")||(()=>{try{const u=JSON.parse(st.get("dk-user"));return u&&u.name||""}catch(e){return ""}})();pl.value=st.get("dk-ch-place")||"";
const paintAv=()=>{const n=nm.value.trim();av.textContent=n?ini(n):"?";av.style.background=n?hue(n):""};paintAv();nm.addEventListener("input",paintAv);
const left=$(".ch-left");const upd=()=>{const r=1500-ta.value.length;left.textContent=r<300?TX.left(r):"";ta.style.height="auto";ta.style.height=Math.min(ta.scrollHeight+2,520)+"px"};ta.addEventListener("input",upd);
ta.addEventListener("focus",()=>S.classList.add("ch-open"));

function card(c,kids){
  const me=st.get("dk-ch-mine-"+c.id);
  return `<li class="ch-c${c.pick?" pick":""}${me?" mine":""}" id="raay-${c.id}" style="--c:${hue(c.name)}">
  <div class="ch-ch"><span class="ch-av" aria-hidden="true">${esc(ini(c.name))}</span><p class="ch-by"><b>${esc(c.name)}</b>${c.member?`<i class="ch-badge" title="${TX.member}">✓</i>`:""}${c.place?`<small>${esc(c.place)}</small>`:""}</p><time datetime="${new Date(c.t).toISOString()}">${ago(c.t)}</time></div>
  ${c.pick?`<p class="ch-stamp">${TX.pick}</p>`:""}
  <div class="ch-tx"${c.lang!==LG?` lang="${c.lang}"${c.lang==="ur"?' dir="rtl"':""}`:""}>${para(c.text)}</div>
  <div class="ch-acts"><button type="button" class="ch-like" data-id="${c.id}" aria-pressed="${c.mine?"true":"false"}"><span aria-hidden="true">🤝</span> ${TX.agree}${c.likes?` <b>${c.likes}</b>`:""}</button>${c.parent?"":`<button type="button" class="ch-rep" data-id="${c.id}" data-n="${esc(c.name)}">${TX.reply}</button>`}</div>
  ${kids&&kids.length?`<ol class="ch-kids">${kids.map(k=>card(k)).join("")}</ol>`:""}</li>`;
}
function render(){
  const tops=list.filter(c=>!c.parent),kids=id=>list.filter(c=>c.parent===id).sort((a,b)=>a.t-b.t);
  const score=c=>c.likes+kids(c.id).length*0.5;
  tops.sort((a,b)=>(b.pick-a.pick)||(sort==="top"?score(b)-score(a)||b.t-a.t:sort==="old"?a.t-b.t:b.t-a.t));
  L.innerHTML=tops.slice(0,shown).map(c=>card(c,kids(c.id))).join("");
  const n=list.length,nEl=$(".ch-n");nEl.textContent=TX.n(n);nEl.hidden=!n;
  const E=$(".ch-empty");E.innerHTML=TX.empty;E.hidden=!!n;
  const bar=$(".ch-bar");bar.hidden=tops.length<3;
  bar.innerHTML=["top","fresh","old"].map(k=>`<button type="button" data-s="${k}" aria-pressed="${sort===k}">${TX[k]}</button>`).join("");
  const more=$(".ch-more");more.hidden=tops.length<=shown;more.textContent=TX.more(tops.length-shown);
  jump(n);
}
function jump(n){
  let j=document.querySelector(".ch-jump");
  if(!j){j=document.createElement("a");j.className="ch-jump";j.href="#charcha";
    const host=document.querySelector(".read .tools")||document.querySelector(".hw-by");
    if(host&&host.classList.contains("tools"))host.appendChild(j);
    else{const h=host||document.querySelector("article h1");if(!h)return;h.insertAdjacentElement("afterend",j)}}
  j.innerHTML=`<span aria-hidden="true">💬</span> ${esc(n?TX.jump(n):TX.jump0)}`;
}
S.addEventListener("click",async e=>{
  const s=e.target.closest("[data-s]");if(s){sort=s.dataset.s;st.set("dk-ch-sort",sort);shown=12;render();return}
  if(e.target.closest(".ch-more")){shown+=12;render();return}
  const r=e.target.closest(".ch-rep");if(r){replyTo=+r.dataset.id;const b=$(".ch-reply-to");b.hidden=false;b.querySelector("span").textContent=TX.to(r.dataset.n);b.querySelector("button").textContent=TX.cancel;
    r.closest(".ch-c").appendChild(F);S.classList.add("ch-open");ta.focus();return}
  if(e.target.closest(".ch-x")){resetReply();return}
  const lk=e.target.closest(".ch-like");if(lk&&lk.getAttribute("aria-pressed")!=="true"){lk.setAttribute("aria-pressed","true");const c=list.find(x=>x.id===+lk.dataset.id);
    try{const res=await fetch("/api/charcha",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({op:"like",id:+lk.dataset.id,lang:LG})});const d=await res.json();if(d.ok&&c){c.likes=d.likes;c.mine=true;lk.innerHTML=`<span aria-hidden="true">🤝</span> ${TX.agree} <b>${d.likes}</b>`}}catch(err){}}
});
function resetReply(){replyTo=null;$(".ch-reply-to").hidden=true;const anchor=$(".ch-q")||$(".ch-head");anchor.insertAdjacentElement("afterend",F)}
F.addEventListener("submit",async e=>{
  e.preventDefault();msg.className="ch-msg";
  const name=nm.value.trim(),text=ta.value.trim();
  if(name.length<2){msg.textContent=TX.name;msg.classList.add("bad");nm.focus();return}
  if(text.replace(/\s/g,"").length<10){msg.textContent=TX.short;msg.classList.add("bad");ta.focus();return}
  const btn=F.querySelector(".ch-send"),lbl=btn.textContent;btn.disabled=true;btn.textContent=TX.sending;
  try{
    const res=await fetch("/api/charcha",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({t:TH,name,place:pl.value.trim(),text,parent:replyTo,lang:LG,url:location.pathname,el:Date.now()-t0,web:F.querySelector('[name=web]').value})});
    const d=await res.json().catch(()=>({}));
    msg.textContent=d.msg||(res.ok?"":TX.fail);msg.classList.add(res.ok?"good":"bad");
    if(res.ok){st.set("dk-ch-name",name);st.set("dk-ch-place",pl.value.trim());ta.value="";upd();
      if(d.item){st.set("dk-ch-mine-"+d.item.id,"1");list.push(d.item);if(!d.item.parent&&sort==="old")sort="fresh";render();resetReply();
        const el=document.getElementById("raay-"+d.item.id);if(el){el.classList.add("ch-new");el.scrollIntoView({behavior:"smooth",block:"center"})}}
      else resetReply()}
  }catch(err){msg.textContent=TX.fail;msg.classList.add("bad")}
  btn.disabled=false;btn.textContent=lbl;
});
let loaded=false;
async function load(){if(loaded)return;loaded=true;
  try{const r=await fetch("/api/charcha?t="+encodeURIComponent(TH),{cache:"no-store"});
    if(!r.ok)throw 0;const d=await r.json();list=d.list||[];F.hidden=false;$(".ch-loading").remove();render();
    if(location.hash.startsWith("#raay-")){const el=document.querySelector(location.hash);if(el)el.scrollIntoView({block:"center"})}
  }catch(e){const l=$(".ch-loading");if(l)l.textContent=TX.off;jump(0)}
}
if("IntersectionObserver" in window&&!location.hash.match(/^#(charcha|raay-)/)){
  jump(0);const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();load()}},{rootMargin:"900px 0px"});io.observe(S);
  /* गिनती ऊपर वाली कड़ी में भी दिखे, इसलिए थोड़ी देर बाद वैसे भी लोड */
  setTimeout(()=>{if(!list.length&&$(".ch-loading")){io.disconnect();load()}},2500);
}else load();
})();
