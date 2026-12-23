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
const IC={today:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',week:'<rect x="4" y="5" width="16" height="15" rx="4"/><path d="M4 10h16M9 3v4M15 3v4"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',stats:'<path d="M5 20v-8M12 20V5M19 20v-5"/>',set:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>'};
const LOGO='<svg viewBox="0 0 512 512"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16382e"/><stop offset="1" stop-color="#091410"/></linearGradient></defs><rect width="512" height="512" rx="116" fill="url(#lg)"/><path d="M146 372V240a110 110 0 0 1 220 0v132" fill="none" stroke="#46d6a8" stroke-width="28" stroke-linecap="round"/><path d="M198 372V252a58 58 0 0 1 116 0v120" fill="none" stroke="#e2bd6b" stroke-width="28" stroke-linecap="round"/><circle cx="256" cy="318" r="15" fill="#46d6a8"/></svg>';
const FORM='https://formdesigner.pro/form/view/245182';
const CAL=''; // link to the shared Bina2 calendar (Google Calendar shareable link). Empty = hidden
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],SD1=['ح','ن','ث','ر','خ','ج','س'];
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
// optional: from:'YYYY-MM-DD' on an item = it only counts from that date (so older days/weeks aren't penalised in the stats)
// ===== HOMEWORK: add each new Tuesday's items here (daily = every day, weekly = once a week, pr = once per prayer, 5 a day) =====
const defCfg=()=>({daily:[
 {id:'witr',n:'صلاة الوتر',g:'witr'},{id:'r10',n:'قراءة 10 آيات في الوتر',g:'witr'},{id:'duaW',n:'الدعاء في الوتر',s:'بعد الركوع أو في السجود',g:'witr'},
 {id:'morning',n:'أذكار الصباح',s:'من الفجر إلى الشروق',g:'adh',q:1},{id:'evening',n:'أذكار المساء',s:'من العصر إلى المغرب',g:'adh',q:1},
 {id:'wake',n:'دعاء الاستيقاظ',s:'الحمد لله الذي أحيانا بعدما أماتنا وإليه النشور',g:'adh',q:1},{id:'sleep',n:'آية الكرسي عند النوم',g:'adh',q:1},
 {id:'wd',n:'الإلحاح في دعاء الأسبوع',g:'dua'}],
 weekly:[{id:'fri',n:'دعاء الجمعة (العصر إلى المغرب، 5 دقائق أو أكثر)'},{id:'list',n:'كتابة قائمة الدعاء'},{id:'istk',n:'الاستخارة مرة في الأسبوع'},{id:'tfr',n:'التفريغ الجماعي',from:'2026-12-23'}],
 pr:[{id:'mosque',n:'الخمس صلوات في المسجد',s:'في المسجد',from:'2026-12-23'},{id:'early',n:'الذهاب للمسجد بدري وتحية المسجد قبل كل صلاة',s:'بدري وتحية',from:'2026-12-23'}]});
const blank=()=>({days:{},weeks:{},list:[],cats:[],cfg:defCfg(),set:{theme:'auto',off:0,backup:0,form:FORM,hide:0}});
function norm(j){
 const s=Object.assign(blank(),j);s.set=Object.assign(blank().set,j.set||{});s.cfg=defCfg();s.cats=j.cats||[];s.list=(j.list||[]).map(x=>typeof x==='string'?{t:x}:x);
 for(const d of Object.values(s.days))if(!d.c){d.c=Object.assign({witr:d.witr,r10:d.r10,duaW:d.duaW,wd:d.wd},d.adh||{});['witr','r10','duaW','wd','adh'].forEach(k=>delete d[k])}
 for(const w of Object.values(s.weeks))if(!w.c){w.c={fri:w.fri,list:w.list,istk:w.istk};['fri','list','istk'].forEach(k=>delete w[k])}
 return s}
let S=(()=>{try{return norm(JSON.parse(localStorage.getItem(KEY))||{})}catch(e){return blank()}})();
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const dDef=()=>({c:{},ist:[0,0,0,0,0],pr:{},dh:[0,0,0,0,0,0,0],dhm:0,mi:[],md:[]});
const fixD=d=>{d.c=d.c||{};d.pr=d.pr||{};while(d.dh.length<DH.length)d.dh.push(0);return d};
const getD=ds=>{const d=fixD(Object.assign(dDef(),S.days[ds]));d.ds=ds;return d};
const edD=ds=>fixD(S.days[ds]||(S.days[ds]=dDef()));
const wDef=()=>({text:'',c:{},sent:0,snooze:0});
const getW=ws=>{const w=Object.assign(wDef(),S.weeks[ws]);w.c=w.c||{};return w};
const edW=ws=>{const w=S.weeks[ws]||(S.weeks[ws]=wDef());w.c=w.c||{};return w};
const cyc=(d,id)=>{const t=S.cfg.daily.find(x=>x.id===id);d.c[id]=((d.c[id]||0)+1)%(t&&t.q?3:2)};

// ---- time: day = Fajr to Fajr; week = Wed Fajr -> Wed Fajr ----
const T=ds=>sunTimes(ds);
const fajrOf=ds=>T(ds).fajr;
const cycleOf=t=>{const td=cairoDate(t);return t<fajrOf(td)?addDays(td,-1):td};
const weekStart=ds=>addDays(ds,-((dow(ds)-3+7)%7));
const cur=()=>cycleOf(Date.now());
let wl=null,wlT=0;
async function keepAwake(){clearTimeout(wlT);wlT=setTimeout(()=>{if(wl){wl.release();wl=null}},12e4);if(wl||!navigator.wakeLock)return;try{wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}catch(e){}}
const V={tab:'today',date:null,week:null,note:-1,cp:0,fold:{},just:0,help:0,month:null,gx:-1,cat:'',del:null};
const vd=()=>V.date||cur();
const wsel=()=>V.week||weekStart(cur());

// ---- stats ----
const dhTotal=d=>d.dh.reduce((a,b)=>a+b,0);
const dhDone=d=>dhTotal(d)>=30||d.dhm?1:0;
const nd=()=>S.cfg.daily.length,nw=()=>S.cfg.weekly.length;
const actD=ds=>S.cfg.daily.filter(t=>!t.from||!ds||ds>=t.from);
const actW=ws=>S.cfg.weekly.filter(t=>!t.from||addDays(ws,6)>=t.from);
const actP=ds=>(S.cfg.pr||[]).filter(t=>!t.from||!ds||ds>=t.from);
const dayChecks=d=>[...actD(d.ds).map(t=>d.c[t.id]?1:0),...d.ist,...actP(d.ds).flatMap(t=>d.pr[t.id]||[0,0,0,0,0]),dhDone(d)];
const dayN=d=>actD(d.ds).length+actP(d.ds).length*5+6;
const dayLess=d=>sum(dayChecks(d))<dayN(d);
function weekStats(ws){
 const days=[...Array(7)].map((_,i)=>addDays(ws,i)),ds=days.map(getD),w=getW(ws);
 const mi=sum(ds.map(d=>d.mi.length)),md=sum(ds.map(d=>d.md.length));
 const done=sum(ds.map(d=>sum(dayChecks(d))))+sum(actW(ws).map(t=>w.c[t.id]?1:0))+Math.min(mi,10)+Math.min(md,10);
 return{days,ds,w,mi,md,pct:Math.round(done/(sum(ds.map(dayN))+actW(ws).length+20)*100)};
}
function streak(f){let c=cur(),n=0;if(!f(getD(c)))c=addDays(c,-1);while(f(getD(c))){n++;c=addDays(c,-1)}return n}
const dayOk=d=>sum(dayChecks(d))/dayN(d)>=.7;
const items=()=>[...S.cfg.daily.map(t=>({id:t.id,n:t.n,f:d=>d.c[t.id]?1:0})),...PR.map((p,i)=>({n:'استغفار بعد '+p,f:d=>d.ist[i]})),...(S.cfg.pr||[]).map(t=>({n:t.n,f:d=>sum(d.pr[t.id]||[0])===5?1:0})),{n:'الذكر المطلق 30',f:dhDone}];

// ---- analytics ----
const sitems=()=>[...S.cfg.daily.map(t=>({id:t.id,n:t.n,from:t.from,f:d=>d.c[t.id]?1:0})),...(S.cfg.pr||[]).map(t=>({n:t.n,from:t.from,f:d=>sum(d.pr[t.id]||[0])/5})),{n:'الاستغفار بعد الصلوات',f:d=>sum(d.ist)/5},{n:'الذكر المطلق 30',f:dhDone}];
const mKey=ds=>ds.slice(0,7);
const mDays=mk=>{const[y,m]=mk.split('-').map(Number),n=new Date(Date.UTC(y,m,0)).getUTCDate();return[...Array(n)].map((_,i)=>`${mk}-${pad(i+1)}`)};
const addM=(mk,n)=>{const[y,m]=mk.split('-').map(Number);return new Date(Date.UTC(y,m-1+n,1)).toISOString().slice(0,7)};
const MN=(mk,o)=>{const[y,m]=mk.split('-').map(Number);return new Intl.DateTimeFormat('ar-EG',Object.assign({month:'long',timeZone:'UTC'},o)).format(Date.UTC(y,m-1,1))};
const firstDay=()=>Object.keys(S.days).sort()[0]||'9999-99-99';
function monthStats(mk){
 const first=firstDay(),days=mDays(mk).filter(x=>x>=first&&x<=cur()),ds=days.map(getD),sc=d=>sum(dayChecks(d))/dayN(d);
 const pct=days.length?Math.round(sum(ds.map(sc))/days.length*100):null;
 const its=sitems().map(it=>{const a=days.map((x,i)=>[x,ds[i]]).filter(([x])=>!it.from||x>=it.from),v=a.map(([x,d])=>it.f(d));
  let r=0,best=0;v.forEach(z=>{if(z>=1){r++;best=Math.max(best,r)}else r=0});
  return{n:it.n,rate:a.length?sum(v)/a.length:null,run:best,q:it.id?a.filter(([x,d])=>d.c[it.id]===2).length:0}}).filter(x=>x.rate!==null);
 const set=new Set();mDays(mk).forEach(x=>{const w=weekStart(x);set.add(w);set.add(addDays(w,-7));set.add(addDays(w,7))});
 const weeks=[...set].filter(w=>mKey(addDays(w,6))===mk&&w<=cur()&&addDays(w,6)>=first).sort().map(w=>{const st=weekStats(w),A=actW(w);return{ws:w,pct:st.pct,done:addDays(w,7)<=cur(),mi:st.mi,md:st.md,wd:A.filter(t=>st.w.c[t.id]).length,wt:A.length}});
 const wd=[0,1,2,3,4,5,6].map(k=>{const a=days.map((x,i)=>[x,ds[i]]).filter(([x])=>dow(x)===k);return a.length?{w:k,p:sum(a.map(([x,d])=>sc(d)))/a.length}:null}).filter(Boolean);
 return{days:days.length,pct,its,weeks,wd,mi:sum(ds.map(d=>d.mi.length)),md:sum(ds.map(d=>d.md.length)),dh:sum(ds.map(dhTotal)),q:sum(its.map(i=>i.q))};
}
function streaks(){
 const ks=Object.keys(S.days).sort();if(!ks.length)return{a:0,b:0,fa:0,fb:0};
 const days=[];for(let x=ks[0];x<=cur();x=addDays(x,1))days.push(x);
 let a=0,b=0,fa=0,fb=0;
 days.forEach((x,i)=>{const d=getD(x),p=sum(dayChecks(d))/dayN(d),last=i===days.length-1;
  if(p>=.7)a++;else if(!last)a=0;if(p>=1)fa++;else if(!last)fa=0;b=Math.max(b,a);fb=Math.max(fb,fa)});
 return{a,b,fa,fb};
}
const ring=(p,c)=>`<div class="rg${c?' '+c:''}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><circle class="fg" cx="18" cy="18" r="16" pathLength="100" stroke-dasharray="${p||0} 100"/></svg><b>${p==null?'—':p+'%'}</b></div>`;

// ---- weekly report ----
function pending(){const n=Date.now(),w0=weekStart(cur());
 for(const ws of [w0,addDays(w0,-7)]){const due=T(addDays(ws,6)).maghrib;if(n>=due&&n<due+36*H)return ws}return null}
async function saveFile(name,blob){
 const f=new File([blob],name,{type:blob.type});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return 1}}catch(e){if(e.name==='AbortError')return 0}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();return 1;
}
function ics(){
 const f=t=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,''),e=x=>String(x).replace(/[,;\n]/g,' ');
 const o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//bina2//AR','CALSCALE:GREGORIAN'];
 const add=(kind,ds,t,ti,de)=>{if(t+18e5<Date.now())return;o.push('BEGIN:VEVENT',`UID:bina2-${kind}-${ds}@bina2`,`DTSTAMP:${f(Date.now())}`,`DTSTART:${f(t)}`,`DTEND:${f(t+18e5)}`,`SUMMARY:${e(ti)}`,`DESCRIPTION:${e(de)}`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY',`DESCRIPTION:${e(ti)}`,'END:VALARM','END:VEVENT')};
 let s=weekStart(cur());if(dow(cur())===2)s=addDays(s,7);
 for(let i=0;i<7;i++){const ds=addDays(s,i),t=T(ds),w=dow(ds);
  add('am',ds,t.fajr+18e5,'أذكار الصباح','دعاء الاستيقاظ وأذكار الصباح من الفجر إلى الشروق');
  add('pm',ds,t.asr,'أذكار المساء','من العصر إلى المغرب');
  add('wt',ds,t.isha+108e5,'الوتر وأذكار النوم','الوتر مع 10 آيات والدعاء فيه، آية الكرسي عند النوم، والإلحاح في دعاء الأسبوع');
  [['fj','fajr','الفجر'],['zh','dhuhr','الظهر'],['as','asr','العصر'],['mg','maghrib','المغرب'],['is','isha','العشاء']].forEach(([k,f,n])=>add('p'+k,ds,t[f]-9e5,'الذهاب للمسجد بدري: '+n,'تحية المسجد قبل الصلاة، والصلاة في المسجد، ثم الاستغفار بعدها'));
  if(w===5)add('fri',ds,t.maghrib-18e5,'دعاء الجمعة قبل المغرب','5 دقائق أو أكثر');
  if(w===4)add('wk',ds,t.isha+36e5,'مهام الأسبوع','كتابة قائمة الدعاء والاستخارة');
  if(w===2)add('rep',ds,t.maghrib+6e5,'تقرير الأسبوع: افتح الفورم','الفورم '+FORM)}
 o.push('END:VCALENDAR');return{text:o.join('\r\n'),start:s};
}

// ---- views ----
const row=(a,label,on,sub,mark)=>`<button class="row${on?' on':''}${mark==='ق'?' q':''}" data-a="${a}"><span class="box">${on?(mark||CK):''}</span><span class="t">${label}${sub?`<small>${sub}</small>`:''}</span></button>`;
const sec=(key,t,n,m,b,x)=>{
 const full=n>=m,cnt=x!==undefined?x:n+'/'+m,open=key in V.fold?V.fold[key]:!full;
 return `<section class="${full?'full':''}${open?'':' shut'}"><button class="sh" data-a="fold:${key}" aria-expanded="${open}"><span class="tt">${t}</span><span class="cnt">${cnt}</span><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><div class="bar"><i style="width:${Math.min(100,m?n/m*100:0)}%"></i></div>${open?b:''}</section>`;
};
function repTask(){
 const ws=pending();if(!ws)return '';const W=getW(ws);
 return sec('rep','تقرير الأسبوع (الفورم)',W.sent?1:0,1,row('rps:'+ws,'إرسال تقرير الأسبوع',W.sent,'مهمة الثلاثاء بعد المغرب')+`<a class="btn" href="${esc(FORM)}" target="_blank" rel="noopener">فتح الفورم</a>`);
}
function rToday(){
 const ds=vd(),d=getD(ds),ws=weekStart(ds),st=weekStats(ws),w=st.w,isCur=ds===cur(),tot=dhTotal(d),t=T(ds),now=Date.now();
 const sk=streaks(),pct=Math.round(sum(dayChecks(d))/dayN(d)*100),left=T(addDays(ds,1)).fajr-now;
 const old=Object.keys(S.days).length&&now-S.set.backup>6048e5;
 const prev=addDays(ds,-1),grace=isCur&&now-t.fajr<72e5&&S.days[prev]&&dayLess(getD(prev))?`<button class="pill gold" data-a="go:${prev}">أكمل أمس ←</button>`:'';
 const dRow=x=>{const v=d.c[x.id]||0,q=x.q&&v===2;return row('cd:'+x.id,esc(x.n),v,q?'قضاء':esc(x.s||''),q?'ق':0)};
 const groups=GR.map(([g,title])=>{const A=actD(ds).filter(x=>(x.g||'other')===g);if(!A.length)return '';
  const pre=g==='dua'?(w.text?`<div class="card ar">${esc(w.text)}</div>`:'<small>اكتب دعاء الأسبوع من تبويب الأسبوع</small>'):'';
  return sec(g,title,A.filter(x=>d.c[x.id]).length,A.length,pre+A.map(dRow).join(''))}).join('');
 const AW=actW(ws),wk=AW.length?sec('wk','مهام الأسبوع',AW.filter(x=>w.c[x.id]).length,AW.length,AW.map(x=>row('wk:'+x.id,esc(x.n),w.c[x.id],dow(ds)===5&&x.id==='fri'?'اليوم الجمعة':'')).join('')):'';
 const P=actP(ds),cols=[{l:'استغفار',a:i=>`ist:${i}`,v:i=>d.ist[i]},...P.map(t=>({l:t.s||t.n,a:i=>`prc:${t.id}:${i}`,v:i=>(d.pr[t.id]||[])[i]}))];
 const pray=sec('pray','الصلوات الخمس',sum(d.ist)+sum(P.map(t=>sum(d.pr[t.id]||[0]))),5*cols.length,`<div class="pm"><span></span>${PR.map((p,i)=>`<span class="pn${cols.every(c=>c.v(i))?' on':''}">${p}</span>`).join('')}${cols.map(c=>`<span class="pl">${esc(c.l)}</span>${PR.map((p,i)=>`<button class="pk${c.v(i)?' on':''}" data-a="${c.a(i)}" aria-label="${esc(c.l)} ${p}"><span class="box">${c.v(i)?CK:''}</span></button>`).join('')}`).join('')}</div>`);
 const dh=sec('dh','الذكر المطلق',d.dhm?30:tot,30,(wl?'<small>الشاشة تبقى مضاءة أثناء العدّ</small>':'')+(V.just?'<p class="ok">اكتملت الـ30 ✓</p>':'')+DH.map((n,i)=>`<div class="cw"><div class="ctr"><span>${n}</span><button data-a="dm:${i}" aria-label="نقص">−</button><b>${d.dh[i]}</b><button data-a="dp:${i}" aria-label="زيادة">+</button><button class="p10" data-a="dp10:${i}">+10</button></div>${V.note===i?`<p class="hn">${HN[i][0]}<small>${HN[i][1]}</small></p>`:''}</div>`).join('')+row('dhm','أتممت 30 ذكراً',dhDone(d),'يتحقق تلقائياً عند 30، أو اضغط هنا لو عددتها بنفسك'),tot+'/30');
 const tp=(k,l)=>`<div><button class="tap ${k}${st[k]>=10?' done':''}" data-tag="${k==='mi'?'استغفار':'دعاء'}" data-a="tap:${k}"><b>${st[k]}/10</b>${l}<small>${d[k].length?'آخر تسجيل '+tf(d[k][d[k].length-1]):'اضغط للتسجيل'}</small><i class="pb" style="width:${Math.min(100,st[k]*10)}%"></i></button><button class="undo ${k}" data-a="undo:${k}" ${d[k].length?'':'disabled'}>تراجع عن آخر تسجيل</button></div>`;
 const mj=sec('mj','المجالس (هذا الأسبوع)',Math.min(st.mi,10)+Math.min(st.md,10),20,`<div class="two">${tp('mi','الاستغفار في المجلس')}${tp('md','الدعاء بعد المجلس')}</div>`,'');
 const inst=!((typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone)&&!S.set.noInst;
 return `<header><button class="nb" data-a="prev" aria-label="اليوم السابق"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="hd"><h1>${AD[dow(ds)]}</h1><small>${ds}</small></div><div class="rg"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><circle class="fg" cx="18" cy="18" r="16" pathLength="100" stroke-dasharray="${pct} 100"/></svg><b>${pct}%</b></div><button class="nb" data-a="next" ${isCur?'disabled':''} aria-label="اليوم التالي"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></header>
 <div class="meta"><span class="pill">سلسلة ${sk.a} يوم</span>${sk.fa?`<span class="pill">كاملة ${sk.fa}</span>`:''}${isCur&&left>0?`<span class="pill">يتبقى ${dur(left)}</span>`:'<span class="pill gold">يوم سابق</span>'}${grace}</div>
 ${repTask()}
 ${inst?'<div class="note"><span>ثبّت التطبيق أولاً قبل أن تبدأ التسجيل. آيفون: سفاري ← مشاركة ← إضافة إلى الشاشة الرئيسية. أندرويد: قائمة المتصفح ← تثبيت التطبيق. البيانات المسجلة في المتصفح لا تنتقل إلى التطبيق المثبّت.</span><button data-a="hideinst" aria-label="إغلاق">✕</button></div>':''}
 ${old?'<button class="banner" data-a="export">لم تحفظ نسخة احتياطية منذ أكثر من أسبوع. اضغط للتصدير</button>':''}
 <div class="cols">${wk}${groups}${pray}${dh}${mj}</div>`;
}
function rWeek(){
 const ws=wsel(),st=weekStats(ws),w=st.w,end=addDays(ws,6),isCurW=ws===weekStart(cur()),c=cur();
  const logs=k=>st.days.map((x,i)=>st.ds[i][k].length?`<div>${AD[dow(x)]}: ${st.ds[i][k].map((t,j)=>`<button class="chip" data-a="del:${k}:${x}:${j}">${tf(t)} ✕</button>`).join('')}</div>`:'').join('')||'<small>لا شيء بعد</small>';
 const cell=(x,i,on,txt,a)=>x>c?'<span class="cell fut">·</span>':`<button class="cell${on===1?' on':on===2?' q':''}" data-a="${a}">${txt}</button>`;
 const G=[...S.cfg.daily.filter(t=>!t.from||end>=t.from).map(t=>({n:t.n,v:d=>d.c[t.id]||0,txt:d=>d.c[t.id]===2?'ق':d.c[t.id]?CK:'',a:x=>`cell:${t.id}:${x}`,tot:d=>d.c[t.id]?1:0,den:7})),
  ...(S.cfg.pr||[]).filter(t=>!t.from||end>=t.from).map(t=>({n:t.n,v:d=>sum(d.pr[t.id]||[0])===5?1:0,txt:d=>sum(d.pr[t.id]||[0])||'',a:x=>'go:'+x,tot:d=>sum(d.pr[t.id]||[0]),den:35})),
  {n:'الاستغفار بعد الصلوات',v:d=>sum(d.ist)===5?1:0,txt:d=>sum(d.ist)||'',a:x=>'go:'+x,tot:d=>sum(d.ist),den:35},
  {n:'الذكر المطلق 30',v:dhDone,txt:d=>dhDone(d)?CK:'',a:x=>'go:'+x,tot:dhDone,den:7},
  {n:'استغفار المجالس',v:d=>0,txt:d=>d.mi.length||'',a:x=>'go:'+x,tot:d=>d.mi.length,den:10},
  {n:'دعاء بعد المجالس',v:d=>0,txt:d=>d.md.length||'',a:x=>'go:'+x,tot:d=>d.md.length,den:10}];
 const grid=`<div class="grid"><span></span>${st.days.map(x=>`<span class="h">${SD1[dow(x)]}</span>`).join('')}<span></span>`+G.map((g,gi)=>`<button class="lb${V.gx===gi?' open':''}" data-a="gx:${gi}">${esc(g.n)}</button>${st.days.map((x,i)=>cell(x,i,g.v(st.ds[i]),g.txt(st.ds[i]),g.a(x))).join('')}<span class="h">${sum(st.ds.map(g.tot))}/${g.den}</span>`).join('')+'</div>';
 const it=items().map(x=>({n:x.n,c:st.ds.filter((d,i)=>st.days[i]<=c&&x.f(d)).length,s:streak(x.f)}));
 const lo=it.reduce((a,b)=>b.c<a.c?b:a),hi=it.reduce((a,b)=>b.c>a.c?b:a),lng=it.reduce((a,b)=>b.s>a.s?b:a),pp=weekStats(addDays(ws,-7)).pct,df=st.pct-pp;
 const ins=`<div class="card"><div class="line"><span>الأضعف</span><span>${esc(lo.n)} (${lo.c})</span></div><div class="line"><span>الأقوى</span><span>${esc(hi.n)} (${hi.c})</span></div><div class="line"><span>أطول سلسلة</span><span>${esc(lng.n)}: ${lng.s} يوم</span></div><div class="line"><span>مقارنة بالأسبوع الماضي</span><span>${df>0?'+':''}${df}%</span></div></div>`;
 const dhw=DH.map((n,i)=>n+' '+sum(st.ds.map(d=>d.dh[i]))).join(' · ');
 return `<header><button class="nb" data-a="pw" aria-label="الأسبوع السابق"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="hd"><h1>أسبوع ${ws}</h1><small>${st.pct}% · التقرير الثلاثاء ${end} بعد المغرب</small></div><button class="nb" data-a="nw" ${isCurW?'disabled':''} aria-label="الأسبوع التالي"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></header>
 <div class="bar"><i style="width:${st.pct}%"></i></div>
 <section><h2>التقرير</h2>${row('rps:'+ws,'تم إرسال التقرير',w.sent)}<div class="acts"><a class="btn" href="${esc(FORM)}" target="_blank" rel="noopener">فتح الفورم</a></div></section>
 <section><h2>مهام الأسبوع</h2>${actW(ws).map(x=>row('wk:'+x.id,esc(x.n),w.c[x.id])).join('')}<input type="text" id="wtext" data-c="wtext" placeholder="دعاء هذا الأسبوع" value="${esc(w.text)}"></section>
 <section><h2>الأيام <small>اضغط خانة لتعديلها</small></h2>${grid}<small>${dhw}</small></section>
 <section><h2>ملاحظات</h2>${ins}</section>
 <section><h2>سجل المجالس</h2><b>الاستغفار</b>${logs('mi')}<br><b>الدعاء</b>${logs('md')}</section>
 <button class="btn alt" data-a="tab:stats">إحصائيات الشهر والمقارنة</button>`;
}
function rStats(){
 const cm=mKey(cur()),mk=V.month||cm,M=monthStats(mk),P=monthStats(addM(mk,-1)),sk=streaks();
 const by=(a,f)=>a.reduce((x,y)=>f(y)>f(x)?y:x),pc=x=>Math.round(x*100);
 const dl=(a,b)=>a==null||b==null?'':`<span class="dl2 ${a>=b?'up':'dn'}">${a>=b?'▲':'▼'} ${Math.abs(a-b)}</span>`;
 const ms=[...Array(6)].map((_,i)=>addM(mk,i-5)),mp=ms.map(m=>m===mk?M.pct:monthStats(m).pct);
 const bars=ms.map((m,i)=>`<button class="mb${m===mk?' sel':''}" data-a="vm:${m}"><small>${mp[i]==null?'—':mp[i]+'%'}</small><span class="col"><i style="height:${mp[i]==null?3:Math.max(5,mp[i])}%"></i></span><small>${MN(m,{month:'short'})}</small></button>`).join('');
 const dw=M.weeks.filter(w=>w.done),bw=dw.length?by(dw,w=>w.pct):null;
 const bt=M.its.length?by(M.its,i=>i.rate):null,wt=M.its.length?by(M.its,i=>-i.rate):null,ct=M.its.length?by(M.its,i=>i.run):null,bd=M.wd.length?by(M.wd,x=>x.p):null;
 const hl=(t,v,a)=>a?`<button class="line hl" data-a="${a}"><span>${t}</span><span>${v}</span></button>`:`<div class="line hl"><span>${t}</span><span>${v}</span></div>`;
 const rank=[...M.its].sort((a,b)=>b.rate-a.rate).map(i=>{const p=P.its.find(x=>x.n===i.n),r=pc(i.rate);return `<div class="line"><span class="lb2">${esc(i.n)}</span><span class="mini"><i style="width:${r}%"></i></span><span class="pc">${r}%</span>${p?dl(r,pc(p.rate)):'<span class="dl2"></span>'}</div>`}).join('');
 const wkl=M.weeks.map(w=>V.del===w.ws?`<div class="line del"><span>حذف بيانات أسبوع ${w.ws.slice(5)} نهائياً؟</span><button class="btn dng" data-a="wdel:${w.ws}">حذف</button><button class="btn alt" data-a="wno">إلغاء</button></div>`:`<button class="line hl" data-lp="${w.ws}" data-a="vw:${w.ws}"><span>${w.ws.slice(5)} ← ${addDays(w.ws,6).slice(5)}${w.done?'':' (جارٍ)'}</span><span class="mini"><i style="width:${w.pct}%"></i></span><span class="pc${bw&&bw.ws===w.ws?' gold':''}">${w.pct}%</span></button>`).join('');
 const tg=M.weeks.filter(w=>w.done),wtD=sum(M.weeks.map(w=>w.wd)),wtT=sum(M.weeks.map(w=>w.wt));
 const body=M.days?`
 <div class="hero card">${ring(M.pct,'big')}<div><b>متوسط الإنجاز اليومي</b><small>${M.days} يوم مسجّل</small>${P.pct!=null?`<small>${MN(addM(mk,-1))}: ${P.pct}% ${dl(M.pct,P.pct)}</small>`:'<small>لا بيانات للشهر السابق</small>'}</div></div>
 <section><h2>مقارنة الشهور</h2><div class="card mbars">${bars}</div></section>
 <section><h2>أبرز ما في الشهر</h2><div class="card">
 ${bw?hl('أفضل أسبوع',`${bw.ws.slice(5)} ← ${addDays(bw.ws,6).slice(5)} · ${bw.pct}%`,'vw:'+bw.ws):''}
 ${bt?hl('أفضل مهمة',`${esc(bt.n)} · ${pc(bt.rate)}%`):''}
 ${ct&&ct.run>0?hl('الأكثر ثباتاً',`${esc(ct.n)} · ${ct.run} يوم متتالي`):''}
 ${wt&&wt!==bt?hl('تحتاج اهتماماً',`${esc(wt.n)} · ${pc(wt.rate)}%`):''}
 ${bd?hl('أفضل يوم في الأسبوع',`${AD[bd.w]} · ${pc(bd.p)}%`):''}</div></section>`:'<div class="card"><small>لا توجد بيانات في هذا الشهر بعد</small></div>';
 const more=M.days?`
 <section><h2>ترتيب المهام <small>مقارنة بالشهر السابق</small></h2><div class="card">${rank}</div></section>
 <section><h2>أسابيع الشهر</h2><div class="card">${wkl||'<small>لا أسابيع مكتملة بعد</small>'}</div><small>اضغط مطولاً على أي أسبوع لحذفه</small></section>
 <section><h2>أرقام الشهر</h2><div class="card">
 <div class="line"><span>الاستغفار في المجالس</span><span>${M.mi}</span></div><div class="line"><span>الدعاء بعد المجالس</span><span>${M.md}</span></div>
 <div class="line"><span>أسابيع حققت 10 مرات في المجالس</span><span>${tg.filter(w=>w.mi>=10&&w.md>=10).length}/${tg.length}</span></div>
 <div class="line"><span>مجموع الذكر المطلق</span><span>${M.dh}</span></div><div class="line"><span>أذكار تم قضاؤها</span><span>${M.q}</span></div>
 <div class="line"><span>مهام الأسبوع المنجزة</span><span>${wtD}/${wtT}</span></div></div></section>`:'';
 return `<header><button class="nb" data-a="pm" aria-label="الشهر السابق"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="hd"><h1>${MN(mk,{year:'numeric'})}</h1><small>الإحصائيات</small></div><button class="nb" data-a="nm" ${mk===cm?'disabled':''} aria-label="الشهر التالي"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></header>
 <div class="tiles"><div class="tile"><b>${sk.a}</b><small>سلسلة الأيام الحالية</small></div><div class="tile"><b>${sk.b}</b><small>أطول سلسلة</small></div><div class="tile"><b>${sk.fa}</b><small>أيام كاملة متتالية</small></div><div class="tile"><b>${sk.fb}</b><small>أطول أيام كاملة</small></div></div>
 <small class="note2">السلسلة: يوم بإنجاز 70% أو أكثر. اليوم الكامل: كل المهام.</small>
 ${body}${more}`;
}
function rList(){
 const A=S.list.map((x,i)=>({x,i})),dn=A.filter(o=>o.x.a),cf=V.cat,on=A.filter(o=>!o.x.a&&(!cf||o.x.c===cf));
 const sel=(i,c)=>`<select class="cs" data-c="cat" data-i="${i}" aria-label="التصنيف"><option value="">بدون تصنيف</option>${S.cats.map(k=>`<option value="${esc(k)}"${k===c?' selected':''}>${esc(k)}</option>`).join('')}</select>`;
 const it=(o,d)=>`<div class="du${d?' dd':''}"><button class="ck" data-a="ans:${o.i}" aria-label="${d?'إلغاء الاستجابة':'استُجيب'}">${d?CK:''}</button><div class="dm"><span class="ar">${esc(o.x.t)}</span>${d?`<small>${cairoDate(o.x.a)}${o.x.c?' · '+esc(o.x.c):''}</small>`:sel(o.i,o.x.c||'')}</div>${d?'':`<button data-a="up:${o.i}" aria-label="أعلى"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button><button data-a="dn:${o.i}" aria-label="أسفل"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>`}<button data-a="rm:${o.i}" aria-label="حذف">✕</button></div>`;
 const groups=cf?[cf]:[...S.cats,''];
 const body=groups.map(c=>{const L=on.filter(o=>(o.x.c||'')===c);return L.length?`<section><h2>${c?esc(c):'بدون تصنيف'}<span class="cnt">${L.length}</span></h2>${L.map(o=>it(o,0)).join('')}</section>`:''}).join('')||'<small>القائمة فارغة</small>';
 return `<header><div style="flex:1"><h1>قائمة الدعاء</h1><small>محفوظة على جهازك فقط. اضغط الدائرة عند استجابة الدعاء</small></div></header>
 ${S.cats.length?`<div class="fl"><button class="chip${cf?'':' on'}" data-a="cf:">الكل</button>${S.cats.map(c=>`<button class="chip${cf===c?' on':''}" data-a="cf:${esc(c)}">${esc(c)}</button>`).join('')}</div>`:''}
 ${body}
 ${cf?'<button class="btn alt" data-a="delcat">حذف هذا التصنيف (تبقى الأدعية)</button>':''}
 <section><input type="text" id="nd" placeholder="أضف دعاء"><select id="ncat" class="cs2"><option value="">بدون تصنيف</option>${S.cats.map(k=>`<option value="${esc(k)}"${k===cf?' selected':''}>${esc(k)}</option>`).join('')}</select><button class="btn" data-a="add">إضافة</button></section>
 <section><h2>تصنيف جديد</h2><div class="r2"><input type="text" id="nc" placeholder="مثال: الأهل، الرزق، الآخرة"><button class="btn alt" data-a="addcat">إضافة</button></div></section>
 ${dn.length?`<section class="full"><h2>استُجيبت<span class="cnt">${dn.length}</span></h2>${dn.map(o=>it(o,1)).join('')}</section>`:''}`;
}
function rSet(){
 const b=S.set.backup;
 return `<header><div style="flex:1"><h1>الإعدادات</h1></div></header>
 <div class="brand">${LOGO}<div><b>bina2 <i>Tracker</i></b><small>تتبّع واجبات الدورة أسبوعاً بأسبوع</small></div></div>
 <section><h2>المظهر</h2><div class="seg">${[['auto','تلقائي'],['dark','داكن'],['light','فاتح']].map(([k,l])=>`<button class="btn${S.set.theme===k?'':' alt'}" data-a="theme:${k}">${l}</button>`).join('')}</div></section>
 <section><h2>تذكيرات التقويم</h2>${CAL?'<a class="btn" href="'+esc(CAL)+'" target="_blank" rel="noopener">اشترك في تقويم bina2 (يتحدّث تلقائياً)</a><small>بعد الاشتراك اضبط إشعارات تقويم bina2 في تطبيق التقويم على «وقت الحدث» حتى يصلك التنبيه. التنبيهات خاصة بكل شخص.</small><small>أو حمّل ملف هذا الأسبوع يدوياً:</small>':''}<small>أسبوع كامل من الأربعاء إلى الثلاثاء: أذكار الصباح والمساء، الوتر وأذكار النوم، الذهاب للمسجد بدري قبل كل صلاة، دعاء الجمعة، مهام الأسبوع، وتذكير تقرير الثلاثاء بعد المغرب. حمّل ملفاً جديداً كل ثلاثاء.</small><button class="btn" data-a="ics">تحميل تذكيرات الأسبوع</button>
 <details id="hlp" ${V.help?'open':''}><summary>كيف أضيف الملف إلى التقويم؟</summary>
 <b>آيفون (تقويم آبل)</b><ol><li>اضغط تحميل ثم احفظ الملف في تطبيق «الملفات».</li><li>في «الملفات» اضغط مطولاً على الملف وأنت ممسك به بإصبع.</li><li>بإصبع آخر اضغط على تطبيق «التقويم» لفتحه، ثم أفلت الملف داخله.</li><li>اضغط «إضافة الكل» واختر التقويم.</li></ol>
 <small>لو لم تنجح: أرسل الملف لنفسك عبر تطبيق «البريد» الأصلي، افتحه واضغط على الملف ثم «إضافة الكل».</small>
 <b>أندرويد (تقويم Google)</b><ol><li>اضغط تحميل، فيُحفظ الملف في «التنزيلات».</li><li>افتح الملف من إشعار التنزيل أو من تطبيق «الملفات» واختر «تقويم Google».</li><li>لو لم تُضف كل الأحداث: من الكمبيوتر افتح calendar.google.com ثم الإعدادات ثم «الاستيراد والتصدير» ثم اختر الملف. ستظهر الأحداث في هاتفك تلقائياً.</li></ol>
 <small>تأكد أن إشعارات تطبيق التقويم مفعّلة في الهاتف.</small></details></section>
 <section><h2>النسخ الاحتياطي</h2><div class="card"><small>آخر نسخة: ${b?tfd(b):'لم تؤخذ بعد'}</small>بياناتك على هذا الجهاز فقط. صدّر ملفاً أسبوعياً واحفظه في Google Drive أو iCloud أو أرسله لنفسك.</div>
 <button class="btn" data-a="export">تصدير نسخة</button><button class="btn alt" data-a="import">استيراد نسخة</button></section>
 <section><small>آيفون: ثبّت التطبيق من سفاري (مشاركة ثم إضافة إلى الشاشة الرئيسية) قبل إدخال أي بيانات، لأن بيانات سفاري لا تنتقل للتطبيق المثبّت.</small></section>`;
}

function render(){
 const y=scrollY;document.documentElement.dataset.theme=S.set.theme;
 $('#app').innerHTML={today:rToday,week:rWeek,stats:rStats,list:rList,set:rSet}[V.tab]();
 $('#nav').innerHTML=[['today','اليوم'],['week','الأسبوع'],['stats','الإحصائيات'],['list','قائمة الدعاء'],['set','الإعدادات']].map(([k,l])=>`<button data-a="tab:${k}" class="${V.tab===k?'act':''}"><svg viewBox="0 0 24 24">${IC[k]}</svg>${l}</button>`).join('');
 scrollTo(0,y);
}
async function exportData(){if(await saveFile(`bina2-backup-${cairoDate(Date.now())}.json`,new Blob([JSON.stringify(S)],{type:'application/json'}))){S.set.backup=Date.now();save()}}
function importJson(txt){
 try{const j=JSON.parse(txt);if(!j.days||!j.weeks)throw 0;if(!confirm('سيتم استبدال البيانات الحالية. متابعة؟'))return;S=norm(j);save();render()}catch(e){alert('نسخة غير صالحة')}
}
const FB=['prc','ans','dhm','cd','cell','wk','ist','dp','dp10','dm','tap','undo'];
function pop(a){const k=a.split(':')[0];if(!FB.includes(k))return;const el=document.querySelector(`[data-a="${a}"]`);if(!el)return;el.classList.add('pop');const b=(k==='dp'||k==='dm'||k==='dp10')?el.parentElement.querySelector('b'):k==='tap'?el.querySelector('b'):null;if(b)b.classList.add('bump')}
const secOf=(k,v)=>k==='cd'?((S.cfg.daily.find(x=>x.id===v)||{}).g||'other'):(k==='prc'||k==='ist')?'pray':k==='rps'?'rep':['dp','dp10','dm','dhm'].includes(k)?'dh':(k==='tap'||k==='undo')?'mj':k==='wk'?'wk':null;
async function act(a){
 const p=a.split(':'),k=p[0],v=p[1],ds=vd();
 if(navigator.vibrate&&FB.includes(k))navigator.vibrate(k==='tap'?20:10);
 V.note=(k==='dp'||k==='dp10')?+v:-1;V.just=0;if(k!=='wdel'&&k!=='wno')V.del=null;const sk=secOf(k,v);if(sk&&!(sk in V.fold))V.fold[sk]=true;
 switch(k){
 case 'tab':V.tab=v;scrollTo(0,0);break;
 case 'go':V.date=v>=cur()?null:v;V.tab='today';scrollTo(0,0);break;
 case 'dhm':{const d=edD(ds);if(dhTotal(d)<30){d.dhm=d.dhm?0:1;save()}break}
 case 'hideinst':S.set.noInst=1;save();break;
 case 'wdel':{for(let i=0;i<7;i++)delete S.days[addDays(v,i)];delete S.weeks[v];V.del=null;if(V.week===v)V.week=null;save();break}
 case 'wno':V.del=null;break;
 case 'gx':V.gx=V.gx===+v?-1:+v;break;
 case 'fold':{const el=document.querySelector(`[data-a="fold:${v}"]`);V.fold[v]=!(el&&el.getAttribute('aria-expanded')==='true');break}
 case 'prev':V.date=addDays(ds,-1);break;
 case 'next':{const n=addDays(ds,1);V.date=n>=cur()?null:n;break}
 case 'cd':cyc(edD(ds),v);save();break;
 case 'cell':cyc(edD(p[2]),v);save();break;
 case 'ist':{edD(ds).ist[+v]^=1;save();break}
 case 'prc':{const d=edD(ds),a=d.pr[v]||(d.pr[v]=[0,0,0,0,0]);a[+p[2]]^=1;save();break}
 case 'dp':case 'dp10':case 'dm':{const d=edD(ds),b=dhTotal(d);d.dh[+v]=Math.max(0,d.dh[+v]+(k==='dp'?1:k==='dp10'?10:-1));save();V.just=b<30&&dhTotal(d)>=30;if(V.just&&navigator.vibrate)navigator.vibrate([40,60,40,60,120]);await keepAwake();break}
 case 'tap':{edD(ds)[v].push(Date.now());save();break}
 case 'undo':{edD(ds)[v].pop();save();break}
 case 'del':{edD(p[2])[v].splice(+p[3],1);save();break}
 case 'wk':{const w=edW(V.tab==='today'?weekStart(ds):wsel());w.c[v]=w.c[v]?0:1;save();break}
 case 'rps':{const w=edW(v);w.sent=w.sent?0:1;save();break}
 case 'pw':V.week=addDays(wsel(),-7);break;
 case 'nw':{const n=addDays(wsel(),7);V.week=n>=weekStart(cur())?null:n;break}
 case 'vw':V.week=v===weekStart(cur())?null:v;V.tab='week';scrollTo(0,0);break;
 case 'pm':V.month=addM(V.month||mKey(cur()),-1);break;
 case 'nm':{const n=addM(V.month||mKey(cur()),1);V.month=n>=mKey(cur())?null:n;break}
 case 'vm':V.month=v===mKey(cur())?null:v;break;
 case 'add':{const t=$('#nd').value.trim(),c=($('#ncat')||{}).value||'';if(t){S.list.push(c?{t,c}:{t});save()}break}
 case 'addcat':{const c=$('#nc').value.trim().replace(/:/g,'-');if(c&&!S.cats.includes(c)){S.cats.push(c);save()}break}
 case 'cf':V.cat=v||'';break;
 case 'delcat':{const c=V.cat;S.cats=S.cats.filter(x=>x!==c);S.list.forEach(x=>{if(x.c===c)delete x.c});V.cat='';save();break}
 case 'ans':{const x=S.list[+v];x.a=x.a?0:Date.now();save();break}
 case 'up':case 'dn':{const i=+v,dr=k==='up'?-1:1;let j=i+dr;while(S.list[j]&&(S.list[j].a||(S.list[j].c||'')!==(S.list[i].c||'')))j+=dr;if(S.list[j]){[S.list[i],S.list[j]]=[S.list[j],S.list[i]];save()}break}
 case 'rm':S.list.splice(+v,1);save();break;
 case 'theme':S.set.theme=v;save();break;
 case 'ics':{const r=ics();await saveFile(`bina2-week-${r.start}.ics`,new Blob([r.text],{type:'text/calendar'}));break}
 case 'import':$('#file').click();return;
 case 'export':await exportData();break;
 }
 render();pop(a);
}
let lpT=0,lpF=0;
document.addEventListener('pointerdown',e=>{lpF=0;const b=e.target.closest('[data-lp]');if(!b)return;lpT=setTimeout(()=>{lpF=1;if(navigator.vibrate)navigator.vibrate(30);V.del=b.dataset.lp;render()},600)});
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>clearTimeout(lpT)));
addEventListener('scroll',()=>clearTimeout(lpT),{passive:true});
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-lp]'))e.preventDefault()});
document.addEventListener('click',e=>{if(lpF){lpF=0;return}const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a)});
document.addEventListener('toggle',e=>{if(e.target.id==='hlp')V.help=e.target.open},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nd')act('add')});
document.addEventListener('change',e=>{
 const c=e.target.dataset.c;if(!c)return;
 if(c==='cat'){const x=S.list[+e.target.dataset.i];if(x){if(e.target.value)x.c=e.target.value;else delete x.c;save();render()}}
 if(c==='wtext'){edW(wsel()).text=e.target.value.trim();save()}
 if(c==='file'&&e.target.files[0]){e.target.files[0].text().then(importJson);e.target.value=''}
});
let last=cur();
const tick=()=>{const c=cur();if(c!==last){last=c;if(!V.date)render()}else if(V.tab==='today'&&!V.date)render()};
setInterval(tick,6e4);document.addEventListener('visibilitychange',tick);
render();
{const sp=$('#splash');if(sp&&sp.classList){const rm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches,w=Math.max(0,(rm?250:1500)-(Date.now()-(window.__t0||Date.now())));setTimeout(()=>{sp.classList.add('out');setTimeout(()=>sp.remove(),600)},w)}}
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;let rl=0;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl){rl=1;location.reload()}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
