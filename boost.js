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
  const lec=SCHED.filter(x=>p.level&&x.level===p.level&&x.track===p.track&&(x.dept===p.dept||x.dept==='مشترك')).concat(customSched).filter(x=>x.day===day);
  const soon=soonList().slice(0,4);
  const tasks=personalTasks.filter(t=>!t.done).sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,4);
  const sec=(t,a,f)=>a.length?`<h4>${t}</h4>`+a.map(x=>`<div class="ev">${f(x)}</div>`).join(''):'';
  const h=sec('محاضرات النهاردة',lec,x=>`<b>${esc(x.subject)}</b><small>${esc(x.time)}، ${esc(x.place)}</small>`)
    +sec('مواعيد قربت',soon,x=>`<b>${esc(x.t)}</b><small>${x.k<=1?'النهاردة':x.k===2?'بكرة':'بعد '+(x.k-1)+' أيام'}</small>`)
    +sec('مهامك المفتوحة',tasks,x=>`<b>${esc(x.title)}</b><small>${esc(x.date)}</small>`);
  box.hidden=isAdmin;
  box.innerHTML=`<summary>يومك: ${day}</summary>${h||'<p>مفيش حاجة مسجلة عليك. ضيف مواعيدك ومهامك وهتظهر هنا.</p>'}<div class="row" style="margin-top:10px"><button class="btn sm" onclick="switchMainView('scheduleView')">جدولي</button><button class="btn btn-ghost sm" onclick="switchMainView('studyView')">مهامي</button><button class="btn btn-ghost sm" onclick="openSync()">نسخة من بياناتي</button></div>`;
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
