'use strict';
//#core
const LAT=30.0131,LNG=31.2089,TZ='Africa/Cairo',KEY='bina2.v1';
const pad=n=>String(n).padStart(2,'0');
const parse=s=>s.split('-').map(Number);
const cairoDate=t=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(t);
const addDays=(s,n)=>{const[y,m,d]=parse(s);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10)};
const dow=s=>{const[y,m,d]=parse(s);return new Date(Date.UTC(y,m-1,d)).getUTCDay()};
const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
function sunTimes(ds){ // Egyptian General Authority: Fajr 19.5deg, Isha 17.5deg. Returns UTC ms.
 const[y,m,d]=parse(ds);
 const D=Date.UTC(y,m-1,d,12)/864e5+2440587.5-2451545;
 const g=rad((357.529+0.98560028*D)%360),q=(280.459+0.98564736*D)%360;
 const L=rad((q+1.915*Math.sin(g)+0.02*Math.sin(2*g))%360),e=rad(23.439-3.6e-7*D);
 let RA=(deg(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)))/15+24)%24;
 const dec=Math.asin(Math.sin(e)*Math.sin(L));
 let eqt=q/15-RA;eqt=(((eqt+12)%24)+24)%24-12;
 const noon=12-LNG/15-eqt;
 const ang=a=>deg(Math.acos((-Math.sin(rad(a))-Math.sin(dec)*Math.sin(rad(LAT)))/(Math.cos(dec)*Math.cos(rad(LAT)))))/15;
 const b=Date.UTC(y,m-1,d);
 return{fajr:b+(noon-ang(19.5))*36e5,isha:b+(noon+ang(17.5))*36e5};
}
//#endcore
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const PR=['الفجر','الظهر','العصر','المغرب','العشاء'];
const ADH=[['morning','أذكار الصباح','من الفجر إلى الشروق'],['evening','أذكار المساء','من العصر إلى المغرب'],['wake','دعاء الاستيقاظ','الحمد لله الذي أحيانا بعدما أماتنا وإليه النشور'],['sleep','آية الكرسي عند النوم','']];
const DH=['الحمد لله','الله أكبر','سبحان الله','لا إله إلا الله','لا حول ولا قوة إلا بالله','الصلاة على النبي ﷺ','أستغفر الله'];
const QK=['morning','evening'];
const TR=['«وأن غراسها: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر»','رواه الترمذي'];
const HN=[TR,TR,TR,TR,['«ألا أدلك على كنز من كنوز الجنة؟ لا حول ولا قوة إلا بالله»','متفق عليه'],['«من صلى علي صلاة صلى الله عليه بها عشرا»','رواه مسلم'],['«والله إني لأستغفر الله وأتوب إليه في اليوم أكثر من سبعين مرة»','رواه البخاري']];
const tf=t=>new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,hour:'numeric',minute:'2-digit'}).format(t);
const tfd=t=>new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,weekday:'short',hour:'numeric',minute:'2-digit'}).format(t);

const blank=()=>({days:{},weeks:{},list:[],set:{theme:'auto',off:0,backup:0}});
let S=(()=>{try{return Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)))}catch(e){return blank()}})();
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const dDef=()=>({witr:0,r10:0,duaW:0,wd:0,ist:[0,0,0,0,0],adh:{morning:0,evening:0,wake:0,sleep:0},dh:[0,0,0,0,0,0,0],dhm:0,mi:[],md:[]});
const wDef=()=>({text:'',fri:0,list:0,istk:0});
const fixD=d=>{while(d.dh.length<DH.length)d.dh.push(0);return d};
const getD=ds=>fixD(Object.assign(dDef(),S.days[ds]));
const edD=ds=>fixD(S.days[ds]||(S.days[ds]=dDef()));
const getW=ws=>Object.assign(wDef(),S.weeks[ws]);
const edW=ws=>S.weeks[ws]||(S.weeks[ws]=wDef());

// Day = Fajr to Fajr. Week = 7 days starting at the Fajr after Tuesday's Isha (Wednesday).
const fajrOf=ds=>sunTimes(ds).fajr+(S.set.off||0)*6e4;
const cycleOf=t=>{const td=cairoDate(t);return t<fajrOf(td)?addDays(td,-1):td};
const weekStart=ds=>addDays(ds,-((dow(ds)-3+7)%7));
const cur=()=>cycleOf(Date.now());
const V={tab:'today',date:null,week:null,note:-1};
const vd=()=>V.date||cur();
const wsel=()=>V.week||weekStart(cur());

const dhTotal=d=>d.dh.reduce((a,b)=>a+b,0);
const dhDone=d=>dhTotal(d)>=30||d.dhm?1:0;
const checks=d=>[d.witr,d.r10,d.duaW,d.wd,...d.ist,...Object.values(d.adh).map(v=>v?1:0),dhDone(d)].map(Number);
const sum=a=>a.reduce((x,y)=>x+y,0);
function weekStats(ws){
 const days=[...Array(7)].map((_,i)=>addDays(ws,i)),ds=days.map(getD),w=getW(ws);
 const mi=sum(ds.map(d=>d.mi.length)),md=sum(ds.map(d=>d.md.length));
 const done=sum(ds.map(d=>sum(checks(d))))+w.fri+w.list+w.istk+Math.min(mi,10)+Math.min(md,10);
 return{days,ds,w,mi,md,pct:Math.round(done/(7*14+23)*100)};
}
function streak(){let c=cur(),n=0;const ok=x=>sum(checks(getD(x)))/14>=.7;if(!ok(c))c=addDays(c,-1);while(ok(c)){n++;c=addDays(c,-1)}return n}

const row=(a,label,on,sub,mark)=>`<button class="row${on?' on':''}${mark==='ق'?' q':''}" data-a="${a}"><span class="box">${on?(mark||'✓'):''}</span><span class="t">${label}${sub?`<small>${sub}</small>`:''}</span></button>`;

function rToday(){
 const ds=vd(),d=getD(ds),ws=weekStart(ds),st=weekStats(ws),w=st.w,isCur=ds===cur(),tot=dhTotal(d);
 const pct=Math.round(sum(checks(d))/14*100),old=Object.keys(S.days).length&&Date.now()-S.set.backup>6048e5;
 const left=fajrOf(addDays(ds,1))-Date.now(),hh=Math.floor(left/36e5),mm=Math.floor(left%36e5/6e4);
 const last=k=>d[k].length?'آخر تسجيل '+tf(d[k][d[k].length-1]):'اضغط للتسجيل';
 const sec=(t,n,m,b,x)=>`<section class="${n>=m?'full':''}"><h2>${t}<span class="cnt">${x!==undefined?x:n+'/'+m}</span></h2><div class="bar"><i style="width:${Math.min(100,m?n/m*100:0)}%"></i></div>${b}</section>`;
 const nAdh=Object.values(d.adh).filter(Boolean).length;
 return `<header><button class="nb" data-a="prev" aria-label="اليوم السابق">→</button><div class="hd"><h1>${AD[dow(ds)]}</h1><small>${ds} · يبدأ الفجر ${tf(fajrOf(ds))}</small></div><div class="rg"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><circle class="fg" cx="18" cy="18" r="16" pathLength="100" stroke-dasharray="${pct} 100"/></svg><b>${pct}%</b></div><button class="nb" data-a="next" ${isCur?'disabled':''} aria-label="اليوم التالي">←</button></header>
 <div class="meta"><span class="pill">سلسلة ${streak()} يوم</span>${isCur&&left>0?`<span class="pill">يتبقى ${hh} س ${mm} د</span>`:'<span class="pill gold">يوم سابق</span>'}</div>
 ${(!((typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone)&&!S.set.noInst)?'<div class="note"><span>ثبّت التطبيق أولاً قبل أن تبدأ التسجيل. آيفون: سفاري ← مشاركة ← إضافة إلى الشاشة الرئيسية. أندرويد: قائمة المتصفح ← تثبيت التطبيق. البيانات المسجلة في المتصفح لا تنتقل إلى التطبيق المثبّت.</span><button data-a="hideinst" aria-label="إغلاق">✕</button></div>':''}
 ${old?'<button class="banner" data-a="export">لم تحفظ نسخة احتياطية منذ أكثر من أسبوع. اضغط للتصدير</button>':''}
 <div class="cols">
 ${sec('الوتر',d.witr+d.r10+d.duaW,3,row('tg:witr','صلاة الوتر',d.witr)+row('tg:r10','قراءة 10 آيات في الوتر',d.r10)+row('tg:duaW','الدعاء في الوتر',d.duaW,'بعد الركوع أو في السجود'))}
 ${sec('الاستغفار بعد الصلوات',sum(d.ist),5,`<div class="chips">${PR.map((p,i)=>`<button class="${d.ist[i]?'on':''}" data-a="ist:${i}">${p}</button>`).join('')}</div>`)}
 ${sec('الأذكار',nAdh,4,ADH.map(([k,n,s])=>{const q=QK.includes(k)&&d.adh[k]===2;return row('adh:'+k,n,d.adh[k],q?'قضاء':s,q?'ق':'✓')}).join(''),'الصباح والمساء: مرتين = قضاء')}
 ${sec('الذكر المطلق',d.dhm?30:tot,30,DH.map((n,i)=>`<div class="cw"><div class="ctr"><span>${n}</span><button data-a="dm:${i}" aria-label="نقص">−</button><b>${d.dh[i]}</b><button data-a="dp:${i}" aria-label="زيادة">+</button></div>${V.note===i?`<p class="hn">${HN[i][0]}<small>${HN[i][1]}</small></p>`:''}</div>`).join('')+row('dhm','أتممت 30 ذكراً',dhDone(d),'يتحقق تلقائياً عند 30، أو اضغط هنا لو عددتها بنفسك'),tot+'/30')}
 ${sec('المجالس (هذا الأسبوع)',Math.min(st.mi,10)+Math.min(st.md,10),20,`<div class="two">
 <button class="tap${st.mi>=10?' done':''}" data-a="tap:mi"><b>${st.mi}/10</b>الاستغفار في المجلس<small>${last('mi')}</small><i class="pb" style="width:${Math.min(100,st.mi*10)}%"></i></button>
 <button class="tap${st.md>=10?' done':''}" data-a="tap:md"><b>${st.md}/10</b>الدعاء بعد المجلس<small>${last('md')}</small><i class="pb" style="width:${Math.min(100,st.md*10)}%"></i></button></div>`,'')}
 ${sec('دعاء الأسبوع',d.wd,1,(w.text?`<div class="card">${esc(w.text)}</div>`:'<small>اكتب دعاء الأسبوع من تبويب الأسبوع</small>')+row('tg:wd','الإلحاح في الدعاء اليوم',d.wd),'')}
 </div>`;
}

const DI=[['صلاة الوتر',d=>d.witr],['10 آيات في الوتر',d=>d.r10],['الدعاء في الوتر',d=>d.duaW],['إلحاح دعاء الأسبوع',d=>d.wd],...PR.map((p,i)=>['استغفار بعد '+p,d=>d.ist[i]]),['أذكار الصباح',d=>d.adh.morning],['أذكار المساء',d=>d.adh.evening],['دعاء الاستيقاظ',d=>d.adh.wake],['آية الكرسي للنوم',d=>d.adh.sleep],['الذكر المطلق 30',d=>dhDone(d)]];
function rWeek(){
 const ws=wsel(),st=weekStats(ws),w=st.w,end=addDays(ws,6),isCurW=ws===weekStart(cur());
 const hist=[...new Set(Object.keys(S.days).map(weekStart))].sort().reverse();
 const logs=k=>st.days.map((x,i)=>st.ds[i][k].length?`<div>${AD[dow(x)]}: ${st.ds[i][k].map((t,j)=>`<button class="chip" data-a="del:${k}:${x}:${j}">${tf(t)} ✕</button>`).join('')}</div>`:'').join('')||'<small>لا شيء بعد</small>';
 const dhw=DH.map((n,i)=>n+' '+sum(st.ds.map(d=>d.dh[i]))).join(' · ');
 return `<header><button data-a="pw">→</button><div><h1>أسبوع ${ws}</h1><small>${st.pct}% · التقرير الثلاثاء ${end} العشاء ${tf(sunTimes(end).isha)}</small></div><button data-a="nw" ${isCurW?'disabled':''}>←</button></header>
 <div class="bar"><i style="width:${st.pct}%"></i></div>
 <section><h2>مهام الأسبوع</h2>${row('wk:fri','دعاء الجمعة (العصر إلى المغرب، 5 دقائق أو أكثر)',w.fri)}${row('wk:list','كتابة قائمة الدعاء',w.list)}${row('wk:istk','الاستخارة مرة في الأسبوع',w.istk)}
 <input type="text" id="wtext" data-c="wtext" placeholder="دعاء هذا الأسبوع" value="${esc(w.text)}"></section>
 <section><h2>ملخص الأيام</h2><div class="card">${DI.map(([n,f])=>{const c=st.ds.filter(d=>f(d)).length,m=st.ds.filter(d=>f(d)===2).length;return `<div class="line"><span>${n}</span><span class="mini"><i style="width:${c/7*100}%"></i></span><span>${c}/7${m?` · قضاء ${m}`:''}</span></div>`}).join('')}
 <div class="line"><span>الاستغفار في المجالس</span><span>${st.mi}/10</span></div><div class="line"><span>الدعاء بعد المجالس</span><span>${st.md}/10</span></div></div><small>${dhw}</small></section>
 <section><h2>سجل المجالس</h2><b>الاستغفار</b>${logs('mi')}<br><b>الدعاء</b>${logs('md')}</section>
 <section><h2>الأسابيع السابقة</h2>${hist.map(h=>`<button class="row" data-a="vw:${h}"><span class="t">${h}</span><span>${weekStats(h).pct}%</span></button>`).join('')||'<small>لا يوجد سجل بعد</small>'}</section>`;
}
const rList=()=>`<header><div style="flex:1"><h1>قائمة الدعاء</h1><small>محفوظة على جهازك فقط. خذ نسخة احتياطية من الإعدادات</small></div></header>
 ${S.list.map((t,i)=>`<div class="ctr"><span>${esc(t)}</span><button data-a="rm:${i}">✕</button></div>`).join('')||'<small>القائمة فارغة</small>'}
 <section><input type="text" id="nd" placeholder="أضف دعاء"><button class="btn" data-a="add">إضافة</button></section>`;
const rSet=()=>{const t=cur(),s=sunTimes(t),b=S.set.backup;return `<header><div style="flex:1"><h1>الإعدادات</h1></div></header>
 <section><h2>المظهر</h2><div class="seg">${[['auto','تلقائي'],['dark','داكن'],['light','فاتح']].map(([k,l])=>`<button class="btn${S.set.theme===k?'':' alt'}" data-a="theme:${k}">${l}</button>`).join('')}</div></section>
 <section><h2>مواقيت الجيزة (حساب محلي، الهيئة المصرية)</h2><div class="card"><div class="line"><span>الفجر اليوم</span><span>${tf(s.fajr+(S.set.off||0)*6e4)}</span></div><div class="line"><span>العشاء اليوم</span><span>${tf(s.isha)}</span></div></div>
 <small>تعديل الفجر بالدقائق (لو اختلف عن تقويمك)</small><input type="number" id="off" data-c="off" value="${S.set.off||0}"></section>
 <section><h2>النسخ الاحتياطي</h2><div class="card"><small>آخر نسخة: ${b?tfd(b):'لم تؤخذ بعد'}</small>
 بياناتك على هذا الجهاز فقط. صدّر ملفاً أسبوعياً واحفظه في مكان آمن: Google Drive أو iCloud Drive أو أرسله لنفسك على واتساب أو تيليجرام. لو غيّرت الهاتف أو مسحت بيانات المتصفح استورد الملف.</div>
 <button class="btn" data-a="export">تصدير نسخة</button><button class="btn alt" data-a="import">استيراد نسخة</button></section>
 <section><small>آيفون: ثبّت التطبيق من سفاري (مشاركة ثم إضافة إلى الشاشة الرئيسية) قبل إدخال أي بيانات، لأن بيانات سفاري لا تنتقل للتطبيق المثبّت.</small></section>`};

function render(){
 const y=scrollY;document.documentElement.dataset.theme=S.set.theme;
 $('#app').innerHTML={today:rToday,week:rWeek,list:rList,set:rSet}[V.tab]();
 $('#nav').innerHTML=[['today','اليوم'],['week','الأسبوع'],['list','قائمة الدعاء'],['set','الإعدادات']].map(([k,l])=>`<button data-a="tab:${k}" class="${V.tab===k?'act':''}">${l}</button>`).join('');
 scrollTo(0,y);
}
async function exportData(){
 const name=`bina2-backup-${cairoDate(Date.now())}.json`,blob=new Blob([JSON.stringify(S)],{type:'application/json'}),f=new File([blob],name,{type:'application/json'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});S.set.backup=Date.now();save();return}}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();S.set.backup=Date.now();save();
}
async function imp(f){
 try{const j=JSON.parse(await f.text());if(!j.days||!j.weeks)throw 0;if(!confirm('سيتم استبدال البيانات الحالية. متابعة؟'))return;S=Object.assign(blank(),j);save();render()}catch(e){alert('ملف غير صالح')}
}
const FB=['dhm','tg','ist','adh','dp','dm','tap','wk'];
function pop(a){const k=a.split(':')[0];if(!FB.includes(k))return;const el=document.querySelector(`[data-a="${a}"]`);if(!el)return;el.classList.add('pop');const b=(k==='dp'||k==='dm')?el.parentElement.querySelector('b'):k==='tap'?el.querySelector('b'):null;if(b)b.classList.add('bump')}
async function act(a){
 const p=a.split(':'),k=p[0],v=p[1],ds=vd();
 V.note=k==='dp'?+v:-1;
 if(navigator.vibrate&&FB.includes(k))navigator.vibrate(k==='tap'?20:10);
 switch(k){
 case 'tab':V.tab=v;scrollTo(0,0);break;
 case 'dhm':{const d=edD(ds);if(dhTotal(d)<30){d.dhm=d.dhm?0:1;save()}break}
 case 'hideinst':S.set.noInst=1;save();break;
 case 'prev':V.date=addDays(ds,-1);break;
 case 'next':{const n=addDays(ds,1);V.date=n>=cur()?null:n;break}
 case 'tg':{const d=edD(ds);d[v]=d[v]?0:1;save();break}
 case 'ist':{edD(ds).ist[+v]^=1;save();break}
 case 'adh':{const d=edD(ds);d.adh[v]=(d.adh[v]+1)%(QK.includes(v)?3:2);save();break}
 case 'dp':case 'dm':{const d=edD(ds);d.dh[+v]=Math.max(0,d.dh[+v]+(k==='dp'?1:-1));save();break}
 case 'tap':{edD(ds)[v].push(Date.now());save();break}
 case 'del':{edD(p[2])[v].splice(+p[3],1);save();break}
 case 'wk':{const w=edW(wsel());w[v]=w[v]?0:1;save();break}
 case 'pw':{V.week=addDays(wsel(),-7);break}
 case 'nw':{const n=addDays(wsel(),7);V.week=n>=weekStart(cur())?null:n;break}
 case 'vw':{V.week=v===weekStart(cur())?null:v;scrollTo(0,0);break}
 case 'add':{const t=$('#nd').value.trim();if(t){S.list.push(t);save()}break}
 case 'rm':{S.list.splice(+v,1);save();break}
 case 'theme':{S.set.theme=v;save();break}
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
 if(c==='file'&&e.target.files[0]){imp(e.target.files[0]);e.target.value=''}
});
let last=cur();
const tick=()=>{const c=cur();if(c!==last){last=c;if(!V.date)render()}};
setInterval(tick,60000);document.addEventListener('visibilitychange',tick);
render();
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;let rl=0;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl){rl=1;location.reload()}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
