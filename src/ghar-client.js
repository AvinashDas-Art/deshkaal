/* होमपेज "चार पहर": थ्रीडी मास्टहेड, धागे पर सूरज, पहर की अदला-बदली, लिफ़ाफ़े का फटना और मोहल्ला लाइव की भीड़।
   पहर, क्रम और रंग का आधार window.DKP है (src/ghar.js की headScript)। applyMode client.js से आता है। */
{
const P=DKP.kram,K=Object.keys(P),now=DKP.ab;
const $=i=>document.getElementById(i),root=document.documentElement,bs=K.map(k=>$('b-'+k));
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let cur='';
function show(p){
 if(p===cur)return;cur=p;DKP.saja(p);applyMode();
 bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===p));paint();
}

// पगडंडी: हाथ से खींची लगभग सीधी लकीर, जो देशकाल के बीच से गुज़रती है
const top_=$('top');let mid=50;
const haath=x=>mid+Math.sin(x*.0061+.8)*1.9+Math.sin(x*.0172+2.1)*1.1+Math.sin(x*.047)*.45;
const yAt=x=>haath(x/100*W)/H*100;
let stops=[10,30,70,90],W=0,H=0,sx=2,raf=0,tilt=[0,0],aim=[0,0];
// हर पहर की रोशनी: ऊंचाई (परछाईं की लंबाई), ऊपर से आने का कोण, और सूरज का रंग। बीच में रंग घुलता जाता है।
const beech=(x,v)=>{const X=[0,...stops,100],V=[v[0],...v,v[3]];let i=1;while(i<5&&x>X[i])i++;return V[i-1]+(V[i]-V[i-1])*(x-X[i-1])/(X[i]-X[i-1])};
const lift=x=>beech(x,[70,190,60,95]),oopar=x=>beech(x,[22,105,18,50]),chaand=x=>beech(x,[0,0,0,1]);
const RANG=[[.97,.52,.42],[.98,.73,.13],[.86,.24,.09],[.95,.92,.83]],rang_=x=>[0,1,2].map(c=>beech(x,RANG.map(k=>k[c])));
const near=x=>K[stops.reduce((m,s,i)=>Math.abs(s-x)<Math.abs(stops[m]-x)?i:m,0)];

// थ्रीडी मास्टहेड: अक्षर उठी हुई परत हैं, सूरज असली गोला, परछाईं उसी की जगह से बनती है
const cv=$('gl'),gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false});let U=null;
const FS=`precision highp float;uniform vec2 R,sun,ls,tilt,c;uniform float dpr,zs,em,rs,night,moon;uniform vec4 box;uniform vec3 ink,side,red,ball;uniform sampler2D M;
vec2 cov(vec2 p){vec2 u=(p-box.xy)/box.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec2(0.);return texture2D(M,u).rg;}
vec4 over(vec4 a,vec3 k,float o){return vec4(k*o+a.rgb*(1.-o),o+a.a*(1.-o));}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*dpr-gl_FragCoord.y)/dpr;float h=em*.15,b=em*.06,aa=1./dpr;
 vec2 d=p-sun,s=(p-ls)/zs;s*=min(1.,3.2/max(length(s),.001));
 vec2 q=(p+tilt*b*.6-c)/(em*.43);float l=length(q),nz=sqrt(max(0.,1.-l*l)),g=l<1.?nz*b:0.,sh=0.;
 for(int i=0;i<30;i++){float f=float(i)/29.,z=mix(b*.4,h,f);vec2 m=cov(p-s*max(z-g,0.));sh=max(sh,smoothstep(.2,.8,mix(m.x,m.y,.25+.75*f))*(1.-.45*f));}
 vec4 o=vec4(0.);
 o=over(o,ball,(night>.5?.2:.24)*exp(-length(d)/(em*.7)));
 o=over(o,vec3(0.),.35*smoothstep(1.12,.8,length((p-s*b*1.3-c)/(em*.43))));
 float dk=night>.5?.75:.42;
 if(l<1.+aa){vec3 n=normalize(vec3(q,nz+.02)),L=normalize(vec3(ls-c,zs*.9));float df=max(dot(n,L),0.),sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),22.);
  o=over(o,red*(.74+.42*df)+vec3(1.,.75,.6)*sp*.35,smoothstep(1.+aa/(em*.43),1.-aa/(em*.43),l));}
 o=over(o,vec3(.03,.02,.03),sh*dk*(l<1.?.42:1.));
 float r=length(d)/rs;if(r<1.2){float z=sqrt(max(0.,1.-r*r));vec3 k=ball*mix(.7+.42*z,.86+.16*z,moon)+vec3(1.,.9,.6)*pow(z,6.)*.16*(1.-moon);
  if(moon>.01){vec2 e=d/rs;float g=.17*smoothstep(.42,.2,length((e-vec2(-.32,-.28))*vec2(1.,1.25)))+.15*smoothstep(.34,.14,length(e-vec2(.18,-.38)))+.13*smoothstep(.4,.16,length((e-vec2(-.42,.2))*vec2(1.2,.9)))+.12*smoothstep(.26,.1,length(e-vec2(.42,-.02)))+.07*smoothstep(.2,.08,length(e-vec2(.05,.12)));k*=1.-g*moon;k+=.1*moon*smoothstep(.13,.05,length(e-vec2(-.05,.62)));}
  o=over(o,k,smoothstep(1.+.7/rs,1.-.7/rs,r));}
 vec2 dir=normalize(ls-p);float e=em*.025;
 for(int i=0;i<16;i++){float f=float(i)/15.;vec2 w=p+tilt*mix(b,h,f);float a=smoothstep(.3,.7,cov(w).x);if(a>.003){vec2 gr=vec2(cov(w+vec2(e,0.)).y-cov(w-vec2(e,0.)).y,cov(w+vec2(0.,e)).y-cov(w-vec2(0.,e)).y);float lt=dot(-gr,dir)*3.2;o=over(o,side*(.6+.3*f+clamp(lt,-.25,.5)),a);}}
 vec2 w=p+tilt*h;float a=smoothstep(.3,.7,cov(w).x);vec2 gr=vec2(cov(w+vec2(e,0.)).y-cov(w-vec2(e,0.)).y,cov(w+vec2(0.,e)).y-cov(w-vec2(0.,e)).y);
 float lt=clamp(dot(-gr,dir)*1.3,-.12,.26);o=over(o,ink+(night>.5?vec3(.5,.42,.3):vec3(.62,.34,.22))*lt,a);
 gl_FragColor=o;}`;
function boot(img){
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
 for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 U=Object.fromEntries('R sun ls moon tilt c dpr zs em rs night box ink side red ball'.split(' ').map(n=>[n,gl.getUniformLocation(pr,n)]));top_.classList.add('gl');paint();
}
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
function paint(){
 const y=yAt(sx);for(const i of ['sun','grab']){$(i).style.left=sx+'%';$(i).style.top=y+'%'}
 const gola=rang_(sx);$('sun').style.background=`rgb(${gola.map(v=>v*255|0)})`;
 if(!U||!W)return;const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(W*dpr),h=Math.round(H*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);
 const m=document.querySelector('.g-mast'),r=m.getBoundingClientRect(),t=top_.getBoundingClientRect(),em=parseFloat(getComputedStyle(m).fontSize),k=em*.15,x=r.left-t.left,q=r.top-t.top,night=root.dataset.theme==='dark',css=getComputedStyle(root),v=n=>rgb(css.getPropertyValue(n).trim());
 gl.uniform2f(U.R,W,H);gl.uniform2f(U.sun,sx/100*W,y/100*H);gl.uniform2f(U.ls,sx/100*W,y/100*H-oopar(sx)*(W<560?.6:1));gl.uniform1f(U.moon,chaand(sx));gl.uniform2f(U.tilt,tilt[0],tilt[1]+.34);gl.uniform2f(U.c,x+r.width*.47,q+r.height*.56);
 gl.uniform1f(U.dpr,dpr);gl.uniform1f(U.zs,lift(sx)*Math.max(.45,Math.min(1,W/1280)));gl.uniform1f(U.em,em);gl.uniform1f(U.rs,(W<560?10:12.5)*(1+.1*chaand(sx)));gl.uniform1f(U.night,night?1:0);gl.uniform4f(U.box,x-k,q-k,r.width+2*k,r.height+2*k);
 gl.uniform3fv(U.ink,v('--ink'));gl.uniform3fv(U.side,night?[.5,.45,.38]:[.5,.23,.16]);gl.uniform3fv(U.red,v('--lal'));gl.uniform3fv(U.ball,gola);gl.drawArrays(gl.TRIANGLES,0,3);
}
// सूरज का सफ़र और हल्का झुकाव। हिलना रुकते ही चित्र बनना भी रुक जाता है।
let from=0,to=0,t0=0,dur=0;
function step(t){
 raf=0;let go=false;
 if(dur){const f=Math.min(1,(t-t0)/dur),e=f<.5?2*f*f:1-(2-2*f)**2/2;sx=from+(to-from)*e;if(f<1)go=true;else dur=0}
 for(const i of [0,1]){tilt[i]+=(aim[i]-tilt[i])*.14;if(Math.abs(aim[i]-tilt[i])>.004)go=true}
 paint();if(go)wake();
}
const wake=()=>{raf=raf||requestAnimationFrame(step)};
function travel(x,ms=1100){if(calm.matches){sx=x;dur=0;paint();return}from=sx;to=x;t0=performance.now();dur=ms;wake()}
function go(p,ms){show(p);travel(stops[K.indexOf(p)],ms)}
function size(){const r=top_.getBoundingClientRect();W=r.width;H=r.height;{const m=document.querySelector('.g-mast').getBoundingClientRect();mid=m.top-r.top+m.height*.56}stops=W<560?[9,26,75,91]:W<861?[9,27,73,91]:[10,30,70,90];bs.forEach((b,i)=>b.style.left=stops[i]+'%');if(cur&&!dur&&!hold)sx=stops[K.indexOf(cur)];dhaga();paint()}
// धागा: पगडंडी की लीक पर ज़रा कांपती लकीर, बटे धागे का उभार, और नौ बारीक रेशे
function dhaga(){
 const f=haath,P2=[];for(let x=0;x<=W+6;x+=6)P2.push(x+' '+f(x).toFixed(2));
 const d='M'+P2.join('L'),rs=[.045,.17,.215,.36,.44,.585,.67,.81,.955].map((a,i)=>{const x=a*W,y=f(x),l=6+i*5%7,u=i%3?-1:1;return `M${x} ${y}q${l*.5} ${u*l*.15} ${l} ${u*l*.75}`}).join('');
 $('dhaga').innerHTML=`<path class="g-rs" d="${rs}"/><path class="g-dh" d="${d}"/><path class="g-bt" d="${d}"/>`;
}
let hold=false;const grab=$('grab');
grab.addEventListener('pointerdown',e=>{hold=true;dur=0;grab.setPointerCapture(e.pointerId)});
grab.addEventListener('pointermove',e=>{if(!hold)return;const r=top_.getBoundingClientRect();sx=Math.max(2,Math.min(98,(e.clientX-r.left)/r.width*100));show(near(sx));paint()});
const drop=()=>{if(!hold)return;hold=false;const p=near(sx);history.replaceState(null,'','#'+p);go(p,450)};grab.addEventListener('pointerup',drop);grab.addEventListener('pointercancel',drop);
if(!calm.matches){
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||scrollY>H+80)return;aim=[(e.clientX/innerWidth-.5)*1.1,(e.clientY/innerHeight-.5)*.7];wake()},{passive:true});
 addEventListener('scroll',()=>{if(scrollY<H+80&&matchMedia('(hover:none)').matches){aim=[Math.sin(scrollY/40)*.4,Math.min(.6,scrollY/160)];wake()}},{passive:true});
}
bs.forEach(b=>b.addEventListener('click',()=>{history.replaceState(null,'','#'+b.dataset.p);go(b.dataset.p)}));
const route=()=>{const k=location.hash.slice(1);go(P[k]?k:now(),1800)};
// टैब पर लौटने तक पहर बदल चुका हो तो पन्ना ख़ुद बदले, बशर्ते पाठक ने पहर अपने हाथ से न चुना हो
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!location.hash&&now()!==cur)go(now(),1800)});
addEventListener('hashchange',route);new ResizeObserver(size).observe(top_);size();route();
if(document.fonts)document.fonts.ready.then(size);
cv.addEventListener('webglcontextlost',()=>{U=null;top_.classList.remove('gl')});
if(gl){const img=new Image();img.onload=()=>{try{boot(img)}catch(e){console.warn('थ्रीडी मास्टहेड बंद:',e.message)}};img.src=cv.dataset.mask}

// कच्चा चिट्ठा: सामने आते ही लिफ़ाफ़ा फटता है
if(!calm.matches){const o=new IntersectionObserver(x=>x.forEach(q=>{if(q.isIntersecting){q.target.classList.remove('g-band');o.unobserve(q.target)}}),{threshold:.45});document.querySelectorAll('.g-lifafa a').forEach(a=>{a.classList.add('g-band');o.observe(a)})}
// मोहल्ला लाइव की भीड़: बीच का चौक गिनती के लिए ख़ाली, लोग उसके गिर्द
const bh=$('bheed');if(bh){
const cx=bh.getContext('2d'),ch=[...document.querySelectorAll('.g-chuno button')],rang=['#F0E3C6','#F0E3C6','#fff','#D9AE5C','#E9776C'];
let log=[],bw=0,bhh=0,mr=0,dikh=false,mp=null;
function jagah(n){ // चौक के गिर्द सूरजमुखी जैसी गोल सजावट
 const R0=Math.min(bw,bhh)*.25,R1=Math.min(bw*.47,bhh*.46),a=n/176,r1=R0+(R1-R0)*Math.max(.3,Math.sqrt(a));
 return Array.from({length:n},(_,i)=>{const r=Math.sqrt(R0*R0+(r1*r1-R0*R0)*(i+.5)/n),t=i*2.39996;return[bw/2+Math.cos(t)*r*Math.min(1.2,bw/bhh),bhh/2+Math.sin(t)*r]});
}
function bulao(n){
 const g=jagah(n);
 while(log.length<n){const t=log.length*1.7,R=Math.max(bw,bhh);log.push({x:bw/2+Math.cos(t)*R,y:bhh/2+Math.sin(t)*R,c:rang[log.length*7%5],v:.035+log.length*13%10*.004})}
 log.forEach((p,i)=>{if(i<n){[p.tx,p.ty]=g[i];p.ja=false}else{const t=Math.atan2(p.y-bhh/2,p.x-bw/2),R=Math.max(bw,bhh);p.tx=bw/2+Math.cos(t)*R;p.ty=bhh/2+Math.sin(t)*R;p.ja=true}});
 if(calm.matches)log.forEach(p=>{p.x=p.tx;p.y=p.ty});chalo();
}
function bheed(){
 mr=0;let go=false;const k=Math.min(devicePixelRatio||1,2);cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,bw,bhh);const s=bw<500?.82:1;
 for(const p of log){let X=p.tx,Y=p.ty;if(mp&&!p.ja){const dx=X-mp[0],dy=Y-mp[1],l=Math.hypot(dx,dy)||1;if(l<70){X+=dx/l*(70-l)*.6;Y+=dy/l*(70-l)*.6}}
  const ax=X-p.x,ay=Y-p.y;if(Math.abs(ax)+Math.abs(ay)>.3){p.x+=ax*p.v*1.6;p.y+=ay*p.v*1.6;go=true}}
 for(const p of [...log].sort((a,b)=>a.y-b.y)){cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y-6*s,4.4*s,0,7);cx.fill();cx.beginPath();cx.arc(p.x,p.y+8*s,7.6*s,Math.PI,0);cx.fill()}
 if(go&&dikh)chalo();
}
const chalo=()=>{mr=mr||requestAnimationFrame(bheed)};
function chuno(b){ch.forEach(x=>x.setAttribute('aria-pressed',x===b));$('m-n').textContent=b.dataset.n;$('m-h').textContent=b.dataset.h;$('m-b').textContent=b.dataset.b;$('m-a').href=b.dataset.u;if(bw)bulao(+b.dataset.n)}
ch.forEach(b=>b.addEventListener('click',()=>chuno(b)));
// हर रोज़ एक अलग पुरानी बहस सामने आये
chuno(ch[Math.floor((Date.now()/36e5+5.5)/24)%ch.length]);
new ResizeObserver(()=>{const q=bh.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2);if(!q.width)return;bw=q.width;bhh=q.height;bh.width=bw*k;bh.height=bhh*k;bulao(+ch.find(b=>b.getAttribute('aria-pressed')==='true').dataset.n)}).observe(bh);
new IntersectionObserver(x=>{dikh=x[0].isIntersecting;if(dikh)chalo()}).observe(bh);
bh.addEventListener('pointermove',e=>{if(calm.matches)return;const q=bh.getBoundingClientRect();mp=[e.clientX-q.left,e.clientY-q.top];chalo()});bh.addEventListener('pointerleave',()=>{mp=null;chalo()});
}
}
document.addEventListener("click",e=>document.querySelectorAll(".g-ctl details[open]").forEach(d=>{if(!d.contains(e.target))d.open=false}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".g-ctl details[open]").forEach(d=>{d.open=false;d.querySelector("summary").focus()})});
/* रपट के बोर्ड: दो क़तारें पन्ना खिसकने के साथ आमने-सामने से आकर ठहरती हैं। पाठक क़तार छू ले तो वह उसी के हाथ में। */
{
const S=document.getElementById('r-rapat'),P=S?[...S.querySelectorAll('.g-patri')]:[];
if(P.length){
 const L=[...S.querySelectorAll('.g-saar')],B=[...S.querySelectorAll('.g-patri .g-patt')],M=S.querySelector('.g-manch'),gin=M.querySelector('.g-rnav span');
 const rtl=document.documentElement.dir==='rtl'?-1:1,thir=matchMedia('(prefers-reduced-motion:reduce)');let ab=0,raf=0;
 const had=p=>p.scrollWidth-p.clientWidth,meri=p=>{p.apni=true};
 function chuno(i,laao){
  i=(i+L.length)%L.length;ab=i;
  L.forEach((a,k)=>{a.classList.toggle('on',k===i);a.classList.toggle('baad',k<i)});B.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));gin.textContent=i+1;
  if(laao){const b=B[i],p=b.parentNode;meri(p);const q=p.getBoundingClientRect(),r=b.getBoundingClientRect();p.scrollBy({left:r.left+r.width/2-q.left-q.width/2,behavior:thir.matches?'auto':'smooth'})}
 }
 // क़तार जब परदे के नीचे से उठकर बीच तक आती है, तब तक चलती है; फिर ठहर जाती है ताकि पढ़ा जा सके
 function chaal(){raf=0;const h=innerHeight;for(const p of P){if(p.apni)continue;const m=had(p);if(m<2)continue;
  const t=thir.matches?1:Math.min(1,Math.max(0,(h-p.getBoundingClientRect().top)/(h*.48))),d=Math.min(m,p.clientWidth*.9)*(1-t)**2;
  p.scrollLeft=rtl*(p.classList.contains('g-ulti')?m-d:d)}}
 const bulao=()=>{raf=raf||requestAnimationFrame(chaal)};
 addEventListener('scroll',bulao,{passive:true});addEventListener('resize',bulao);bulao();
 for(const p of P){let x0=null,s0=0,khincha=false;
  p.addEventListener('pointerdown',e=>{meri(p);khincha=false;if(e.pointerType==='mouse'&&!e.button){x0=e.clientX;s0=p.scrollLeft}});
  p.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))meri(p)},{passive:true});
  addEventListener('pointermove',e=>{if(x0===null)return;const d=e.clientX-x0;if(Math.abs(d)>5)khincha=true;if(khincha)p.scrollLeft=s0-d});
  addEventListener('pointerup',()=>{x0=null});addEventListener('pointercancel',()=>{x0=null});
  p.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))meri(p)});
  p.addEventListener('click',e=>{const b=e.target.closest('.g-patt');if(khincha){khincha=false;return}if(b)chuno(+b.dataset.i,true)});
 }
 M.querySelectorAll('.g-rnav button').forEach(b=>b.addEventListener('click',()=>chuno(ab+ +b.dataset.d,true)));
 // सार पर उंगली बाएं या दाएं: अगली या पिछली रपट
 let t0=null;M.addEventListener('touchstart',e=>{t0=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
 M.addEventListener('touchend',e=>{if(!t0)return;const c=e.changedTouches[0],x=c.clientX-t0[0],y=c.clientY-t0[1];t0=null;if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.6)chuno(ab+(x*rtl<0?1:-1),true)},{passive:true});
}
}
