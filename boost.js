'use strict';
(function(){
const s=document.createElement('style');
s.textContent=`#bg::before,#bg::after{animation:none;filter:none;will-change:auto}.sym{display:none}
.site-header,.mobile-nav,.modal-overlay,.drawer-label,.material-card{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.drawer-label,.material-card{background:var(--bg-surface)}
.material-card{content-visibility:auto;contain-intrinsic-size:auto 130px}
.countdown-badge.urgent{animation:none}
#todayBox summary{cursor:pointer;font-weight:800;font-size:17px}#todayBox h4{margin:12px 0 0}`;
document.head.appendChild(s);
})();

function todayRender(){
  let box=$('todayBox');
  if(!box){
    box=document.createElement('details');box.id='todayBox';box.className='acard';
    box.open=ld('fci_today_open',true);
    box.addEventListener('toggle',()=>sv('fci_today_open',box.open));
    $('studentFlow').prepend(box);
  }
  const day=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][new Date().getDay()],p=userPath;
  const lec=offToday(day).concat(SCHED.filter(x=>p.level&&x.level===p.level&&x.track===p.track&&(x.dept===p.dept||x.dept==='مشترك')).concat(customSched).filter(x=>x.day===day));
  const soon=soonList().slice(0,4);
  const tasks=personalTasks.filter(t=>!t.done).sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,4);
  const sec=(t,a,f)=>a.length?`<h4>${t}</h4>`+a.map(x=>`<div class="ev">${f(x)}</div>`).join(''):'';
  const h=sec('محاضرات النهاردة',lec,x=>`<b>${esc(x.subject)}</b><small>${esc(x.time)}، ${esc(x.place)}</small>`)
    +sec('مواعيد قربت',soon,x=>`<b>${esc(x.t)}</b><small>${x.k<=1?'النهاردة':x.k===2?'بكرة':'بعد '+(x.k-1)+' أيام'}</small>`)
    +sec('مهامك المفتوحة',tasks,x=>`<b>${esc(x.title)}</b><small>${esc(x.date)}</small>`);
  box.hidden=isAdmin;
  box.innerHTML=`<summary>يومك: ${day}</summary>${h||'<p>مفيش حاجة مسجلة عليك. ضيف مواعيدك ومهامك وهتظهر هنا.</p>'}<div class="row" style="margin-top:10px"><button class="btn sm" onclick="switchMainView('scheduleView')">جدولي</button><button class="btn btn-ghost sm" onclick="switchMainView('studyView')">مهامي</button><button class="btn btn-ghost sm" onclick="openSync()">نسخة من بياناتي</button><button class="btn btn-warning sm" onclick="planMyDay()">رتّب يومي بالذكاء</button></div>`;
}

const _switch=switchMainView;
switchMainView=id=>{_switch(id);if(id==='studentFlow')todayRender()};

let _sig='';const _apply=apply;
apply=j=>{
  if(!j||!j.items)return;
  const sig=JSON.stringify([j.items,j.reports,j.ann,j.events,j.schedule,j.quizzes,j.tips,j.aiEnabled,j.aiModel]);
  if(sig===_sig&&!isAdmin)return;
  _sig=sig;_apply(j);todayRender();
};

openSync=()=>tool(`<h3>نسخة من بياناتك</h3><p>ملاحظاتك ومهامك وتقدمك محفوظين على الجهاز ده. نزّل نسخة واسترجعها على أي جهاز.</p><button class="btn" style="width:100%" onclick="bkSave()">تنزيل النسخة</button><p>استرجاع نسخة:</p><input type="file" accept=".json" class="form-input" onchange="bkLoad(this.files[0])">`);
function bkSave(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(syncCollect(true))],{type:'application/json'}));
  a.download='fci-my-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
async function bkLoad(f){
  if(!f)return;
  try{
    const o=JSON.parse(await f.text()),keys=SYNC_KEYS.concat(SYNC_GPA).filter(k=>typeof o[k]==='string');
    if(!keys.length)throw 0;
    keys.forEach(k=>JSON.parse(o[k]));
    if(!await askConfirm('هيتم استبدال بيانات الجهاز ده. نكمل؟'))return;
    keys.forEach(k=>localStorage.setItem(k,o[k]));location.reload();
  }catch(e){toast('الملف مش صالح',1)}
}

const _show=showResults;
showResults=sem=>{_show(sem);todayRender()};

const QUAL=/\s*(?:[([]\s*(?:قسم [^)\]]+|cs|is|it|mm|ai|se|bis|cyber|نظري|عملي|سكشن|سكاشن|محاضرات)\s*[)\]]|[-–|]\s*(?:cs|is|it|mm|ai|se|bis|cyber|نظري|عملي|سكشن|سكاشن|محاضرات)|\s+قسم\s+.+)\s*$/i;
const _norm=normOneItem;
normOneItem=i=>{const o=_norm(i);if(o&&o.subject)o.subject=o.subject.replace(QUAL,'').replace(/\s+/g,' ')||o.subject;return o};
const _key=subjKey;
subjKey=s=>_key(String(s||'').replace(QUAL,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/ (iii|ii|i)$/i,(m,r)=>' '+r.length)).replace(/ /g,'');
fixItems=a=>{
  const list=(a||[]).map(i=>normOneItem(i)),g={};
  list.forEach(o=>{if(o&&o.subject){const k=[o.track,o.level,o.semester,subjKey(o.subject)].join('|');(g[k]=g[k]||[]).push(o)}});
  Object.values(g).forEach(items=>{
    const c={};items.forEach(o=>c[o.subject]=(c[o.subject]||0)+1);
    const best=Object.keys(c).sort((x,y)=>c[y]-c[x]||subjSpellingScore(y)-subjSpellingScore(x))[0];
    items.forEach(o=>o.subject=best);
  });
  return list;
};
DB=fixItems(DB.map(o=>Object.assign({},o,{subject:o._rawSubject||o.subject})));
getSubjectQuizzes=sub=>{const p=userPath,k=subjKey(sub);return QUIZZES.filter(q=>subjKey(q.subject)===k&&q.track===p.track&&q.level===p.level&&q.semester===p.semester&&(q.dept===p.dept||q.dept==='مشترك'))};
findSubjectTip=sub=>{const p=userPath,k=subjKey(sub),a=TIPS.filter(t=>subjKey(t.subject)===k);return a.find(t=>t.track===p.track&&t.level===p.level&&t.semester===p.semester&&(t.dept===p.dept||t.dept==='مشترك'))||a[0]};

function offToday(day){
  const data=OFFSCHED,d=DAYS.indexOf(day),out=[];
  if(!userPath.level||!data||!data.sheets)return out;
  const pf=offPf(),cols=data.sheets.flatMap(s=>s.cols).filter(c=>c.t===pf.track&&c.l===pf.level);
  if((cols.some(c=>c.d)&&!pf.dept)||(cols.some(c=>c.g)&&!pf.group))return [{subject:'اختار قسمك ومجموعتك من تبويب الجدول',time:'الجدول الرسمي',place:'مرة واحدة بس'}];
  data.sheets.forEach(sh=>{
    const m=offMatch(sh,pf);if(!m.B.length)return;
    sh.ev.forEach(r=>{
      if(r[0]!==d)return;
      for(let c=r[3];c<=r[4];c++)if(m.S[c]){
        const t=String(sh.T[r[7]]||'').split('\n');
        out.push({s:r[1],subject:t.shift(),time:offT(r[1])+' - '+offT(r[2]),place:t.join('، ')});break;
      }
    });
  });
  return out.sort((a,b)=>a.s-b.s);
}
const _off=renderOfficialSchedule;
renderOfficialSchedule=()=>{_off();todayRender()};
document.addEventListener('DOMContentLoaded',()=>{if(userPath.level)loadOfficialSchedule()});

function planMyDay(){
  const info=Array.from($('todayBox').querySelectorAll('h4,.ev')).map(e=>e.innerText).join('\n').slice(0,1500);
  switchMainView('aiView');switchAiTab('tutor');$('aiGroundToggle').checked=false;
  useAiQuickChip('رتّبلي خطة مذاكرة واقعية للنهاردة بمواعيد وراحات، حوالين محاضراتي ومهامي:\n'+(info||'مفيش محاضرات ولا مهام مسجلة'));
}

let _pEnd=0;const _pomo=togglePomoTimer;
togglePomoTimer=()=>{_pomo();_pEnd=pomoRunning?Date.now()+pomoSeconds*1000:0};
setInterval(()=>{if(pomoRunning&&_pEnd){const left=Math.max(0,Math.round((_pEnd-Date.now())/1000));if(left<pomoSeconds){pomoSeconds=left;updatePomoUI()}}},1000);

const _sim=simulateTargetGpa;
simulateTargetGpa=()=>{_sim();const o=$('targetGpaOutput');o.innerHTML=o.innerHTML.replace(/، لذا يمكنك.*$/,'، يعني مش هينفع في ترم واحد.')};
