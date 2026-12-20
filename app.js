'use strict';
//#core
const LAT=30.0131,LNG=31.2089,TZ='Africa/Cairo',KEY='bina2.v1',H=36e5;
const pad=n=>String(n).padStart(2,'0');
const parse=s=>s.split('-').map(Number);
const cairoDate=t=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(t);
const addDays=(s,n)=>{const[y,m,d]=parse(s);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10)};
const dow=s=>{const[y,m,d]=parse(s);return new Date(Date.UTC(y,m-1,d)).getUTCDay()};
const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
function sunTimes(ds){ // Egyptian Authority (Fajr 19.5, Isha 17.5), Asr shadow=1. UTC ms.
 const[y,m,d]=parse(ds);
 const D=Date.UTC(y,m-1,d,12)/864e5+2440587.5-2451545;
 const g=rad((357.529+0.98560028*D)%360),q=(280.459+0.98564736*D)%360;
 const L=rad((q+1.915*Math.sin(g)+0.02*Math.sin(2*g))%360),e=rad(23.439-3.6e-7*D);
 let RA=(deg(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)))/15+24)%24;
 const dec=Math.asin(Math.sin(e)*Math.sin(L));
 let eqt=q/15-RA;eqt=(((eqt+12)%24)+24)%24-12;
 const noon=12-LNG/15-eqt,la=rad(LAT);
 const up=a=>deg(Math.acos((Math.sin(rad(a))-Math.sin(dec)*Math.sin(la))/(Math.cos(dec)*Math.cos(la))))/15;
 const asrA=deg(Math.atan(1/(1+Math.tan(Math.abs(la-dec)))));
 const b=Date.UTC(y,m-1,d);
 return{fajr:b+(noon-up(-19.5))*H,sunrise:b+(noon-up(-.833))*H,dhuhr:b+noon*H,asr:b+(noon+up(asrA))*H,maghrib:b+(noon+up(-.833))*H,isha:b+(noon+up(-17.5))*H};
}
//#endcore
const CK='<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const IC={today:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',week:'<rect x="4" y="5" width="16" height="15" rx="4"/><path d="M4 10h16M9 3v4M15 3v4"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',set:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>'};
const LOGO='<svg viewBox="0 0 512 512"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16382e"/><stop offset="1" stop-color="#091410"/></linearGradient></defs><rect width="512" height="512" rx="116" fill="url(#lg)"/><path d="M146 372V240a110 110 0 0 1 220 0v132" fill="none" stroke="#46d6a8" stroke-width="28" stroke-linecap="round"/><path d="M198 372V252a58 58 0 0 1 116 0v120" fill="none" stroke="#e2bd6b" stroke-width="28" stroke-linecap="round"/><circle cx="256" cy="318" r="15" fill="#46d6a8"/></svg>';
const FORM='https://formdesigner.pro/form/view/245182';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],SD=['أحد','إثن','ثلا','أرب','خمس','جمعة','سبت'];
const PR=['الفجر','الظهر','العصر','المغرب','العشاء'];
const DH=['الحمد لله','الله أكبر','سبحان الله','لا إله إلا الله','لا حول ولا قوة إلا بالله','الصلاة على النبي ﷺ','أستغفر الله'];
const TR=['«وأن غراسها: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر»','رواه الترمذي'];
const HN=[TR,TR,TR,TR,['«ألا أدلك على كنز من كنوز الجنة؟ لا حول ولا قوة إلا بالله»','متفق عليه'],['«من صلى علي صلاة صلى الله عليه بها عشرا»','رواه مسلم'],['«والله إني لأستغفر الله وأتوب إليه في اليوم أكثر من سبعين مرة»','رواه البخاري']];
const GR=[['witr','الوتر'],['adh','الأذكار'],['dua','دعاء الأسبوع'],['other','مهام أخرى']];
const tf=t=>new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,hour:'numeric',minute:'2-digit'}).format(t);
const tfd=t=>new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,weekday:'short',hour:'numeric',minute:'2-digit'}).format(t);
const dur=ms=>{const m=Math.max(0,Math.floor(ms/6e4));return m>=60?`${Math.floor(m/60)} س ${m%60} د`:`${m} د`};
const sum=a=>a.reduce((x,y)=>x+y,0);

// ---- data (homework is data: S.cfg, editable in Settings) ----
const defCfg=()=>({daily:[
 {id:'witr',n:'صلاة الوتر',g:'witr'},{id:'r10',n:'قراءة 10 آيات في الوتر',g:'witr'},{id:'duaW',n:'الدعاء في الوتر',s:'بعد الركوع أو في السجود',g:'witr'},
 {id:'morning',n:'أذكار الصباح',s:'من الفجر إلى الشروق',g:'adh',q:1},{id:'evening',n:'أذكار المساء',s:'من العصر إلى المغرب',g:'adh',q:1},
 {id:'wake',n:'دعاء الاستيقاظ',s:'الحمد لله الذي أحيانا بعدما أماتنا وإليه النشور',g:'adh'},{id:'sleep',n:'آية الكرسي عند النوم',g:'adh'},
 {id:'wd',n:'الإلحاح في دعاء الأسبوع',g:'dua'}],
 weekly:[{id:'fri',n:'دعاء الجمعة (العصر إلى المغرب، 5 دقائق أو أكثر)'},{id:'list',n:'كتابة قائمة الدعاء'},{id:'istk',n:'الاستخارة مرة في الأسبوع'}]});
const blank=()=>({days:{},weeks:{},list:[],cfg:defCfg(),set:{theme:'auto',off:0,backup:0,form:FORM,hide:0}});
function norm(j){
 const s=Object.assign(blank(),j);s.set=Object.assign(blank().set,j.set||{});s.cfg=j.cfg||defCfg();
 for(const d of Object.values(s.days))if(!d.c){d.c=Object.assign({witr:d.witr,r10:d.r10,duaW:d.duaW,wd:d.wd},d.adh||{});['witr','r10','duaW','wd','adh'].forEach(k=>delete d[k])}
 for(const w of Object.values(s.weeks))if(!w.c){w.c={fri:w.fri,list:w.list,istk:w.istk};['fri','list','istk'].forEach(k=>delete w[k])}
 return s}
let S=(()=>{try{return norm(JSON.parse(localStorage.getItem(KEY))||{})}catch(e){return blank()}})();
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const dDef=()=>({c:{},ist:[0,0,0,0,0],dh:[0,0,0,0,0,0,0],dhm:0,mi:[],md:[]});
const fixD=d=>{d.c=d.c||{};while(d.dh.length<DH.length)d.dh.push(0);return d};
const getD=ds=>fixD(Object.assign(dDef(),S.days[ds]));
const edD=ds=>fixD(S.days[ds]||(S.days[ds]=dDef()));
const wDef=()=>({text:'',c:{},sent:0,snooze:0});
const getW=ws=>{const w=Object.assign(wDef(),S.weeks[ws]);w.c=w.c||{};return w};
const edW=ws=>{const w=S.weeks[ws]||(S.weeks[ws]=wDef());w.c=w.c||{};return w};
const cyc=(d,id)=>{const t=S.cfg.daily.find(x=>x.id===id);d.c[id]=((d.c[id]||0)+1)%(t&&t.q?3:2)};

// ---- time: day = Fajr to Fajr; week = Wed Fajr -> Wed Fajr ----
const T=ds=>{const t=sunTimes(ds);t.fajr+=(S.set.off||0)*6e4;return t};
const fajrOf=ds=>T(ds).fajr;
const cycleOf=t=>{const td=cairoDate(t);return t<fajrOf(td)?addDays(td,-1):td};
const weekStart=ds=>addDays(ds,-((dow(ds)-3+7)%7));
const cur=()=>cycleOf(Date.now());
const V={tab:'today',date:null,week:null,note:-1,cp:0,open:{}};
const vd=()=>V.date||cur();
const wsel=()=>V.week||weekStart(cur());

// ---- stats ----
const dhTotal=d=>d.dh.reduce((a,b)=>a+b,0);
const dhDone=d=>dhTotal(d)>=30||d.dhm?1:0;
const nd=()=>S.cfg.daily.length,nw=()=>S.cfg.weekly.length;
const dayChecks=d=>[...S.cfg.daily.map(t=>d.c[t.id]?1:0),...d.ist,dhDone(d)];
function weekStats(ws){
 const days=[...Array(7)].map((_,i)=>addDays(ws,i)),ds=days.map(getD),w=getW(ws);
 const mi=sum(ds.map(d=>d.mi.length)),md=sum(ds.map(d=>d.md.length));
 const done=sum(ds.map(d=>sum(dayChecks(d))))+sum(S.cfg.weekly.map(t=>w.c[t.id]?1:0))+Math.min(mi,10)+Math.min(md,10);
 return{days,ds,w,mi,md,pct:Math.round(done/(7*(nd()+6)+nw()+20)*100)};
}
function streak(f){let c=cur(),n=0;if(!f(getD(c)))c=addDays(c,-1);while(f(getD(c))){n++;c=addDays(c,-1)}return n}
const dayOk=d=>sum(dayChecks(d))/(nd()+6)>=.7;
const items=()=>[...S.cfg.daily.map(t=>({id:t.id,n:t.n,f:d=>d.c[t.id]?1:0})),...PR.map((p,i)=>({n:'استغفار بعد '+p,f:d=>d.ist[i]})),{n:'الذكر المطلق 30',f:dhDone}];

// ---- weekly report ----
function pending(){const n=Date.now(),w0=weekStart(cur());
 for(const ws of [w0,addDays(w0,-7)]){const W=getW(ws),due=T(addDays(ws,6)).maghrib;if(n>=due&&n<due+6*864e5&&!W.sent&&n>=(W.snooze||0))return ws}return null}
function reportText(ws){
 const st=weekStats(ws),L=[`تقرير الأسبوع (${ws} إلى ${addDays(ws,6)})`,`الإنجاز: ${st.pct}%`,''];
 items().forEach(it=>{const c=st.ds.filter(d=>it.f(d)).length,q=it.id?st.ds.filter(d=>d.c[it.id]===2).length:0;L.push(`• ${it.n}: ${c}/7${q?` (قضاء ${q})`:''}`)});
 L.push(`• الاستغفار في المجالس: ${st.mi}/10`,`• الدعاء بعد المجالس: ${st.md}/10`);
 S.cfg.weekly.forEach(x=>L.push(`• ${x.n}: ${st.w.c[x.id]?'تم':'لم يتم'}`));
 if(st.w.text)L.push('',`دعاء الأسبوع: ${st.w.text}`);
 return L.join('\n');
}
async function copyText(t){try{await navigator.clipboard.writeText(t);return 1}catch(e){try{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok?1:0}catch(e2){return 0}}}
async function saveFile(name,blob){
 const f=new File([blob],name,{type:blob.type});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return 1}}catch(e){if(e.name==='AbortError')return 0}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();return 1;
}
function ics(){
 const f=t=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,''),e=s=>String(s).replace(/[,;\n]/g,' ');
 const o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//bina2//AR','CALSCALE:GREGORIAN'];let n=0;
 const add=(t,ti,de)=>o.push('BEGIN:VEVENT',`UID:bina2-${t}-${n++}@bina2`,`DTSTAMP:${f(Date.now())}`,`DTSTART:${f(t)}`,`DTEND:${f(t+18e5)}`,`SUMMARY:${e(ti)}`,`DESCRIPTION:${e(de)}`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY',`DESCRIPTION:${e(ti)}`,'END:VALARM','END:VEVENT');
 for(let i=0;i<30;i++){const ds=addDays(cur(),i),t=T(ds),w=dow(ds);
  add(t.fajr+18e5,'أذكار الصباح','bina2 Tracker');add(t.asr,'أذكار المساء','bina2 Tracker');
  if(w===5)add(t.maghrib-18e5,'دعاء الجمعة قبل المغرب','bina2 Tracker');
  if(w===2)add(t.maghrib+3e5,'تقرير الأسبوع: افتح الفورم','الفورم '+S.set.form);
  if(w===3)add(t.dhuhr,'هل تحدّث الفورم؟ أرسل تقرير الأسبوع','الفورم '+S.set.form)}
 o.push('END:VCALENDAR');return o.join('\r\n');
}

// ---- views ----
const row=(a,label,on,sub,mark)=>`<button class="row${on?' on':''}${mark==='ق'?' q':''}" data-a="${a}"><span class="box">${on?(mark||CK):''}</span><span class="t">${label}${sub?`<small>${sub}</small>`:''}</span></button>`;
const sec=(key,t,n,m,b,x)=>{
 const full=n>=m,cnt=x!==undefined?x:n+'/'+m;
 if(full&&S.set.hide&&!V.open[key])return `<button class="dl" data-a="open:${key}">${CK} ${t}<span>${cnt}</span></button>`;
 return `<section class="${full?'full':''}"><h2>${t}<span class="cnt">${cnt}</span></h2><div class="bar"><i style="width:${Math.min(100,m?n/m*100:0)}%"></i></div>${b}</section>`;
};
function repBanner(){
 const ws=pending(),now=Date.now(),sn=weekStart(cur());
 if(ws){const isha=T(addDays(ws,6)).isha;
  return `<div class="rep"><b>حان وقت تقرير الأسبوع</b><small>${now<isha?`العشاء بعد ${dur(isha-now)}`:'مضى العشاء. لا يزال بالإمكان الإرسال'}</small>
  <div class="acts"><a class="btn" href="${esc(S.set.form)}" target="_blank" rel="noopener" data-a="rpo:${ws}">فتح الفورم ونسخ الملخص</a>
  <button class="btn alt" data-a="rpw:${ws}">الفورم لم يُحدَّث بعد</button><button class="btn alt" data-a="rps:${ws}">تم الإرسال</button></div></div>`}
 for(const w of [sn,addDays(sn,-7)]){const W=getW(w);if(!W.sent&&W.snooze>now)return `<div class="note"><span>سنذكّرك بالفورم بعد ${dur(W.snooze-now)}</span></div>`}
 return '';
}
function rToday(){
 const ds=vd(),d=getD(ds),ws=weekStart(ds),st=weekStats(ws),w=st.w,isCur=ds===cur(),tot=dhTotal(d),t=T(ds),now=Date.now();
 const pct=Math.round(sum(dayChecks(d))/(nd()+6)*100),left=T(addDays(ds,1)).fajr-now;
 const old=Object.keys(S.days).length&&now-S.set.backup>6048e5;
 const prev=addDays(ds,-1),grace=isCur&&now-t.fajr<72e5&&S.days[prev]&&sum(dayChecks(getD(prev)))<nd()+6?`<button class="pill gold" data-a="go:${prev}">أكمل أمس ←</button>`:'';
 const dRow=x=>{const v=d.c[x.id]||0,q=x.q&&v===2;return row('cd:'+x.id,esc(x.n),v,q?'قضاء':esc(x.s||''),q?'ق':0)};
 const has=id=>S.cfg.daily.some(x=>x.id===id),L=[];
 if(isCur){
  if(has('morning')&&now>=t.fajr&&now<t.sunrise&&!d.c.morning)L.push(['cd:morning','أذكار الصباح','تنتهي بعد '+dur(t.sunrise-now)]);
  if(now>=t.asr&&now<t.maghrib){if(has('evening')&&!d.c.evening)L.push(['cd:evening','أذكار المساء','تنتهي بعد '+dur(t.maghrib-now)]);
   if(dow(ds)===5&&S.cfg.weekly.some(x=>x.id==='fri')&&!w.c.fri)L.push(['wk:fri','دعاء الجمعة (5 دقائق أو أكثر)','ينتهي بعد '+dur(t.maghrib-now)])}}
 const nowc=L.length?`<section class="nowc"><h2>الآن</h2>${L.map(([a,l,s])=>row(a,l,0,s)).join('')}</section>`:'';
 const groups=GR.map(([g,title])=>{const A=S.cfg.daily.filter(x=>(x.g||'other')===g);if(!A.length)return '';
  const pre=g==='dua'?(w.text?`<div class="card ar">${esc(w.text)}</div>`:'<small>اكتب دعاء الأسبوع من تبويب الأسبوع</small>'):'';
  return sec(g,title,A.filter(x=>d.c[x.id]).length,A.length,pre+A.map(dRow).join(''))}).join('');
 const wk=nw()?sec('wk','مهام الأسبوع',S.cfg.weekly.filter(x=>w.c[x.id]).length,nw(),S.cfg.weekly.map(x=>row('wk:'+x.id,esc(x.n),w.c[x.id],dow(ds)===5&&x.id==='fri'?'اليوم الجمعة':'')).join('')):'';
 const ist=sec('ist','الاستغفار بعد الصلوات',sum(d.ist),5,`<div class="chips">${PR.map((p,i)=>`<button class="${d.ist[i]?'on':''}" data-a="ist:${i}">${p}</button>`).join('')}</div>`);
 const dh=sec('dh','الذكر المطلق',d.dhm?30:tot,30,DH.map((n,i)=>`<div class="cw"><div class="ctr"><span>${n}</span><button data-a="dm:${i}" aria-label="نقص">−</button><b>${d.dh[i]}</b><button data-a="dp:${i}" aria-label="زيادة">+</button><button class="p10" data-a="dp10:${i}">+10</button></div>${V.note===i?`<p class="hn">${HN[i][0]}<small>${HN[i][1]}</small></p>`:''}</div>`).join('')+row('dhm','أتممت 30 ذكراً',dhDone(d),'يتحقق تلقائياً عند 30، أو اضغط هنا لو عددتها بنفسك'),tot+'/30');
 const tp=(k,l)=>`<div><button class="tap ${k}${st[k]>=10?' done':''}" data-tag="${k==='mi'?'استغفار':'دعاء'}" data-a="tap:${k}"><b>${st[k]}/10</b>${l}<small>${d[k].length?'آخر تسجيل '+tf(d[k][d[k].length-1]):'اضغط للتسجيل'}</small><i class="pb" style="width:${Math.min(100,st[k]*10)}%"></i></button><button class="undo ${k}" data-a="undo:${k}" ${d[k].length?'':'disabled'}>تراجع عن آخر تسجيل</button></div>`;
 const mj=sec('mj','المجالس (هذا الأسبوع)',Math.min(st.mi,10)+Math.min(st.md,10),20,`<div class="two">${tp('mi','الاستغفار في المجلس')}${tp('md','الدعاء بعد المجلس')}</div>`,'');
 const inst=!((typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone)&&!S.set.noInst;
 return `<header><button class="nb" data-a="prev" aria-label="اليوم السابق"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="hd"><h1>${AD[dow(ds)]}</h1><small>${ds} · يبدأ الفجر ${tf(t.fajr)}</small></div><div class="rg"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><circle class="fg" cx="18" cy="18" r="16" pathLength="100" stroke-dasharray="${pct} 100"/></svg><b>${pct}%</b></div><button class="nb" data-a="next" ${isCur?'disabled':''} aria-label="اليوم التالي"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></header>
 <div class="meta"><span class="pill">سلسلة ${streak(dayOk)} يوم</span>${isCur&&left>0?`<span class="pill">يتبقى ${dur(left)}</span>`:'<span class="pill gold">يوم سابق</span>'}${grace}<button class="pill" data-a="hide">${S.set.hide?'إظهار الكل':'إخفاء المكتمل'}</button></div>
 ${repBanner()}
 ${inst?'<div class="note"><span>ثبّت التطبيق أولاً قبل أن تبدأ التسجيل. آيفون: سفاري ← مشاركة ← إضافة إلى الشاشة الرئيسية. أندرويد: قائمة المتصفح ← تثبيت التطبيق. البيانات المسجلة في المتصفح لا تنتقل إلى التطبيق المثبّت.</span><button data-a="hideinst" aria-label="إغلاق">✕</button></div>':''}
 ${old?'<button class="banner" data-a="export">لم تحفظ نسخة احتياطية منذ أكثر من أسبوع. اضغط للتصدير</button>':''}
 ${nowc}<div class="cols">${wk}${groups}${ist}${dh}${mj}</div>`;
}
function rWeek(){
 const ws=wsel(),st=weekStats(ws),w=st.w,end=addDays(ws,6),isCurW=ws===weekStart(cur()),c=cur();
 const hist=[...new Set(Object.keys(S.days).map(weekStart))].sort().reverse();
 const logs=k=>st.days.map((x,i)=>st.ds[i][k].length?`<div>${AD[dow(x)]}: ${st.ds[i][k].map((t,j)=>`<button class="chip" data-a="del:${k}:${x}:${j}">${tf(t)} ✕</button>`).join('')}</div>`:'').join('')||'<small>لا شيء بعد</small>';
 const cell=(x,i,on,txt,a)=>x>c?'<span class="cell fut">·</span>':`<button class="cell${on===1?' on':on===2?' q':''}" data-a="${a}">${txt}</button>`;
 const G=[...S.cfg.daily.map(t=>({n:t.n,v:d=>d.c[t.id]||0,txt:d=>d.c[t.id]===2?'ق':d.c[t.id]?CK:'',a:x=>`cell:${t.id}:${x}`,tot:d=>d.c[t.id]?1:0,den:7})),
  {n:'الاستغفار بعد الصلوات',v:d=>sum(d.ist)===5?1:0,txt:d=>sum(d.ist)||'',a:x=>'go:'+x,tot:d=>sum(d.ist),den:35},
  {n:'الذكر المطلق 30',v:dhDone,txt:d=>dhDone(d)?CK:'',a:x=>'go:'+x,tot:dhDone,den:7},
  {n:'استغفار المجالس',v:d=>0,txt:d=>d.mi.length||'',a:x=>'go:'+x,tot:d=>d.mi.length,den:10},
  {n:'دعاء بعد المجالس',v:d=>0,txt:d=>d.md.length||'',a:x=>'go:'+x,tot:d=>d.md.length,den:10}];
 const grid=`<div class="grid"><span></span>${st.days.map(x=>`<span class="h">${SD[dow(x)]}</span>`).join('')}<span></span>`+G.map(g=>`<span class="lb">${esc(g.n)}</span>${st.days.map((x,i)=>cell(x,i,g.v(st.ds[i]),g.txt(st.ds[i]),g.a(x))).join('')}<span class="h">${sum(st.ds.map(g.tot))}/${g.den}</span>`).join('')+'</div>';
 const it=items().map(x=>({n:x.n,c:st.ds.filter((d,i)=>st.days[i]<=c&&x.f(d)).length,s:streak(x.f)}));
 const lo=it.reduce((a,b)=>b.c<a.c?b:a),hi=it.reduce((a,b)=>b.c>a.c?b:a),lng=it.reduce((a,b)=>b.s>a.s?b:a),pp=weekStats(addDays(ws,-7)).pct,df=st.pct-pp;
 const ins=`<div class="card"><div class="line"><span>الأضعف</span><span>${esc(lo.n)} (${lo.c})</span></div><div class="line"><span>الأقوى</span><span>${esc(hi.n)} (${hi.c})</span></div><div class="line"><span>أطول سلسلة</span><span>${esc(lng.n)}: ${lng.s} يوم</span></div><div class="line"><span>مقارنة بالأسبوع الماضي</span><span>${df>0?'+':''}${df}%</span></div></div>`;
 const dhw=DH.map((n,i)=>n+' '+sum(st.ds.map(d=>d.dh[i]))).join(' · ');
 return `<header><button class="nb" data-a="pw" aria-label="الأسبوع السابق"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="hd"><h1>أسبوع ${ws}</h1><small>${st.pct}% · التقرير الثلاثاء ${end} بعد المغرب</small></div><button class="nb" data-a="nw" ${isCurW?'disabled':''} aria-label="الأسبوع التالي"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></header>
 <div class="bar"><i style="width:${st.pct}%"></i></div>
 <section><h2>التقرير</h2>${row('rps:'+ws,'تم إرسال التقرير',w.sent)}<div class="acts"><a class="btn" href="${esc(S.set.form)}" target="_blank" rel="noopener" data-a="rpo:${ws}">فتح الفورم ونسخ الملخص</a><button class="btn alt" data-a="rcopy:${ws}">${V.cp===1?'تم النسخ ✓':V.cp===-1?'تعذّر النسخ':'نسخ الملخص فقط'}</button></div></section>
 <section><h2>مهام الأسبوع</h2>${S.cfg.weekly.map(x=>row('wk:'+x.id,esc(x.n),w.c[x.id])).join('')}<input type="text" id="wtext" data-c="wtext" placeholder="دعاء هذا الأسبوع" value="${esc(w.text)}"></section>
 <section><h2>الأيام <small>اضغط خانة لتعديلها</small></h2>${grid}<small>${dhw}</small></section>
 <section><h2>ملاحظات</h2>${ins}</section>
 <section><h2>سجل المجالس</h2><b>الاستغفار</b>${logs('mi')}<br><b>الدعاء</b>${logs('md')}</section>
 <section><h2>الأسابيع السابقة</h2>${hist.map(h=>`<button class="row" data-a="vw:${h}"><span class="t">${h}</span><span>${weekStats(h).pct}%</span></button>`).join('')||'<small>لا يوجد سجل بعد</small>'}</section>`;
}
const rList=()=>`<header><div style="flex:1"><h1>قائمة الدعاء</h1><small>محفوظة على جهازك فقط. خذ نسخة احتياطية من الإعدادات</small></div></header>
 ${S.list.map((t,i)=>`<div class="ctr"><span class="ar">${esc(t)}</span><button data-a="rm:${i}">✕</button></div>`).join('')||'<small>القائمة فارغة</small>'}
 <section><input type="text" id="nd" placeholder="أضف دعاء"><button class="btn" data-a="add">إضافة</button></section>`;
function rSet(){
 const t=T(cur()),b=S.set.backup,tl=(a,k)=>a.map((x,i)=>`<div class="ctr"><span>${esc(x.n)}${x.q?' (قضاء)':''}</span><button data-a="tdel:${k}:${i}" aria-label="حذف">✕</button></div>`).join('');
 return `<header><div style="flex:1"><h1>الإعدادات</h1></div></header>
 <div class="brand">${LOGO}<div><b>bina2 <i>Tracker</i></b><small>تتبّع واجبات الدورة أسبوعاً بأسبوع</small></div></div>
 <section><h2>المظهر</h2><div class="seg">${[['auto','تلقائي'],['dark','داكن'],['light','فاتح']].map(([k,l])=>`<button class="btn${S.set.theme===k?'':' alt'}" data-a="theme:${k}">${l}</button>`).join('')}</div></section>
 <section><h2>رابط فورم التقرير</h2><input type="text" id="form" data-c="form" value="${esc(S.set.form)}"></section>
 <section><h2>المهام</h2><small>اليومية</small>${tl(S.cfg.daily,'daily')}<small>الأسبوعية</small>${tl(S.cfg.weekly,'weekly')}
 <input type="text" id="tn" placeholder="اسم مهمة جديدة"><label class="chk"><input type="checkbox" id="tq"> تسمح بالقضاء</label>
 <div class="seg"><button class="btn alt" data-a="tadd:daily">+ يومية</button><button class="btn alt" data-a="tadd:weekly">+ أسبوعية</button></div><small>حذف مهمة يخفيها فقط، وتبقى بياناتها القديمة</small></section>
 <section><h2>المواقيت (الجيزة، حساب محلي)</h2><div class="card">${[['الفجر',t.fajr],['الشروق',t.sunrise],['الظهر',t.dhuhr],['العصر',t.asr],['المغرب',t.maghrib],['العشاء',t.isha]].map(([n,x])=>`<div class="line"><span>${n}</span><span>${tf(x)}</span></div>`).join('')}</div>
 <small>تعديل الفجر بالدقائق</small><input type="number" id="off" data-c="off" value="${S.set.off||0}"></section>
 <section><h2>تذكيرات التقويم</h2><small>أذكار الصباح والمساء ودعاء الجمعة وتذكير التقرير بعد المغرب يوم الثلاثاء، مع متابعة الأربعاء لو لم يُحدَّث الفورم. تغطي 30 يوماً، فجدّدها شهرياً.</small><button class="btn" data-a="ics">تحميل ملف التذكيرات</button></section>
 <section><h2>النسخ الاحتياطي</h2><div class="card"><small>آخر نسخة: ${b?tfd(b):'لم تؤخذ بعد'}</small>بياناتك على هذا الجهاز فقط. احفظ نسخة أسبوعياً في مكان آمن: Google Drive أو iCloud أو أرسلها لنفسك على واتساب.</div>
 <button class="btn" data-a="export">تصدير ملف</button><button class="btn alt" data-a="import">استيراد ملف</button>
 <button class="btn alt" data-a="cbk">${V.cp===2?'تم النسخ ✓':V.cp===-1?'تعذّر النسخ':'نسخ النسخة كنص'}</button>
 <textarea id="bt" rows="3" placeholder="الصق نص النسخة هنا"></textarea><button class="btn alt" data-a="impt">استيراد من النص</button></section>`;
}

function render(){
 const y=scrollY;document.documentElement.dataset.theme=S.set.theme;
 $('#app').innerHTML={today:rToday,week:rWeek,list:rList,set:rSet}[V.tab]();
 $('#nav').innerHTML=[['today','اليوم'],['week','الأسبوع'],['list','قائمة الدعاء'],['set','الإعدادات']].map(([k,l])=>`<button data-a="tab:${k}" class="${V.tab===k?'act':''}"><svg viewBox="0 0 24 24">${IC[k]}</svg>${l}</button>`).join('');
 scrollTo(0,y);
}
async function exportData(){if(await saveFile(`bina2-backup-${cairoDate(Date.now())}.json`,new Blob([JSON.stringify(S)],{type:'application/json'}))){S.set.backup=Date.now();save()}}
function importJson(txt){
 try{const j=JSON.parse(txt);if(!j.days||!j.weeks)throw 0;if(!confirm('سيتم استبدال البيانات الحالية. متابعة؟'))return;S=norm(j);save();render()}catch(e){alert('نسخة غير صالحة')}
}
const FB=['dhm','cd','cell','wk','ist','dp','dp10','dm','tap','undo'];
function pop(a){const k=a.split(':')[0];if(!FB.includes(k))return;const el=document.querySelector(`[data-a="${a}"]`);if(!el)return;el.classList.add('pop');const b=(k==='dp'||k==='dm'||k==='dp10')?el.parentElement.querySelector('b'):k==='tap'?el.querySelector('b'):null;if(b)b.classList.add('bump')}
async function act(a){
 const p=a.split(':'),k=p[0],v=p[1],ds=vd();
 if(navigator.vibrate&&FB.includes(k))navigator.vibrate(k==='tap'?20:10);
 V.note=(k==='dp'||k==='dp10')?+v:-1;if(k!=='rcopy'&&k!=='cbk')V.cp=0;
 switch(k){
 case 'tab':V.tab=v;scrollTo(0,0);break;
 case 'go':V.date=v>=cur()?null:v;V.tab='today';scrollTo(0,0);break;
 case 'dhm':{const d=edD(ds);if(dhTotal(d)<30){d.dhm=d.dhm?0:1;save()}break}
 case 'hideinst':S.set.noInst=1;save();break;
 case 'hide':S.set.hide=S.set.hide?0:1;save();break;
 case 'open':V.open[v]=1;break;
 case 'prev':V.date=addDays(ds,-1);break;
 case 'next':{const n=addDays(ds,1);V.date=n>=cur()?null:n;break}
 case 'cd':cyc(edD(ds),v);save();break;
 case 'cell':cyc(edD(p[2]),v);save();break;
 case 'ist':{edD(ds).ist[+v]^=1;save();break}
 case 'dp':case 'dp10':case 'dm':{const d=edD(ds);d.dh[+v]=Math.max(0,d.dh[+v]+(k==='dp'?1:k==='dp10'?10:-1));save();break}
 case 'tap':{edD(ds)[v].push(Date.now());save();break}
 case 'undo':{edD(ds)[v].pop();save();break}
 case 'del':{edD(p[2])[v].splice(+p[3],1);save();break}
 case 'wk':{const w=edW(V.tab==='today'?weekStart(ds):wsel());w.c[v]=w.c[v]?0:1;save();break}
 case 'rpo':copyText(reportText(v));break;
 case 'rcopy':V.cp=(await copyText(reportText(v)))?1:-1;break;
 case 'rpw':{edW(v).snooze=Date.now()+H;save();break}
 case 'rps':{const w=edW(v);w.sent=w.sent?0:1;save();break}
 case 'pw':V.week=addDays(wsel(),-7);break;
 case 'nw':{const n=addDays(wsel(),7);V.week=n>=weekStart(cur())?null:n;break}
 case 'vw':V.week=v===weekStart(cur())?null:v;scrollTo(0,0);break;
 case 'add':{const t=$('#nd').value.trim();if(t){S.list.push(t);save()}break}
 case 'rm':S.list.splice(+v,1);save();break;
 case 'tadd':{const n=$('#tn').value.trim();if(n){const o={id:'t'+Date.now().toString(36),n};if(v==='daily'){o.g='other';if($('#tq').checked)o.q=1}S.cfg[v].push(o);save()}break}
 case 'tdel':S.cfg[v].splice(+p[2],1);save();break;
 case 'theme':S.set.theme=v;save();break;
 case 'ics':await saveFile('bina2-reminders.ics',new Blob([ics()],{type:'text/calendar'}));break;
 case 'cbk':V.cp=(await copyText(JSON.stringify(S)))?2:-1;break;
 case 'impt':importJson($('#bt').value);return;
 case 'import':$('#file').click();return;
 case 'export':await exportData();break;
 }
 render();pop(a);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a)});
document.addEventListener('change',e=>{
 const c=e.target.dataset.c;if(!c)return;
 if(c==='wtext'){edW(wsel()).text=e.target.value.trim();save()}
 if(c==='off'){S.set.off=Math.max(-60,Math.min(60,parseInt(e.target.value)||0));save();render()}
 if(c==='form'){S.set.form=e.target.value.trim()||FORM;save()}
 if(c==='file'&&e.target.files[0]){e.target.files[0].text().then(importJson);e.target.value=''}
});
let last=cur();
const tick=()=>{const c=cur();if(c!==last){last=c;if(!V.date)render()}else if(V.tab==='today'&&!V.date)render()};
setInterval(tick,6e4);document.addEventListener('visibilitychange',tick);
render();
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;let rl=0;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl){rl=1;location.reload()}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
