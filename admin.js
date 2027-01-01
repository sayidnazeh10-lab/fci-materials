'use strict';
async function openAiInsight(force){
  tool('<h3>🧠 تقرير الأسبوع الذكي</h3><p style="text-align:center;color:#888">⏳ بيحلل بيانات الموقع والطلبات... (ممكن ياخد 10-20 ثانية)</p>');
  try{renderAiInsight(await api('aiinsight',{force:!!force}))}
  catch(e){tool('<h3>🧠 تقرير الأسبوع الذكي</h3><p style="color:var(--danger-color)">⚠️ '+esc(e.message||'تعذر إنشاء التقرير')+'</p><button type="button" class="btn btn-ghost sm" onclick="openAiInsight(true)">🔄 جرّب تاني</button>')}
}
function renderAiInsight(j){
  const r=j.report||{},m=j.metrics||{};
  const go={'الطلبات':'openReqList()','المساهمات':'openContribs()','الروابط':'openHealth()','المحتوى':'openGaps()','التنظيف':'openCleaner()','الجدول':'openSchedSource()'};
  const trend=m.visitsPrev7?Math.round((m.visitsLast7-m.visitsPrev7)/m.visitsPrev7*100):null;
  const kpi=(ic,v,l)=>`<div style="flex:1;min-width:92px;background:var(--bg-surface);border:1px solid var(--border);border-radius:12px;padding:8px;text-align:center"><div style="font-size:18px">${ic}</div><b style="font-size:17px">${esc(v)}</b><br><small>${esc(l)}</small></div>`;
  const list=(t,arr,ic)=>arr&&arr.length?`<h4 style="margin:12px 0 4px">${t}</h4>`+arr.map(x=>`<div style="font-size:13.5px;line-height:1.7">${ic} ${esc(x)}</div>`).join(''):'';
  const acts=(r.actions||[]).map(a=>`<div style="background:var(--bg-surface);border:1px solid var(--border);border-radius:12px;padding:9px 11px;margin-bottom:7px">
      <b>🎯 ${esc(a.title)}</b>${a.why?'<br><small>'+esc(a.why)+'</small>':''}
      ${go[a.where]?`<div style="margin-top:6px"><button type="button" class="btn btn-ghost sm" onclick="${go[a.where]}">افتح: ${esc(a.where)}</button></div>`:''}</div>`).join('');
  const themes=(r.themes||[]).length?'<h4 style="margin:12px 0 4px">🗣 اللي الطلاب بيطلبوه</h4>'+r.themes.map(t=>`<div style="font-size:13.5px;line-height:1.7">• <b>${esc(t.theme)}</b>${t.count?' ('+t.count+')':''}${t.example?' — <small>'+esc(t.example)+'</small>':''}</div>`).join(''):'';
  const msgId='aiInsMsg';
  window._aiInsMsg=r.groupMsg||'';
  tool(`<h3>🧠 تقرير الأسبوع الذكي</h3>
    <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px">
      ${kpi('📁',m.files||0,'ملف')}${kpi('🆕',m.newThisWeek||0,'جديد الأسبوع')}
      ${kpi('👁',m.visitsLast7||0,'زيارات 7 أيام'+(trend===null?'':' ('+(trend>0?'+':'')+trend+'%)'))}
      ${kpi('📥',m.openRequests||0,'طلبات مفتوحة')}${kpi('📬',m.pendingContribs||0,'مساهمات')}
      ${kpi('🔗',m.brokenLinks||0,'روابط بايظة')}${kpi('🤖',(m.aiUsedToday||0)+'/'+(m.aiLimit||0),'AI النهاردة')}
    </div>
    ${r.summary?`<div style="background:var(--bg-surface);border:1px solid var(--border);border-radius:12px;padding:10px 12px;line-height:1.8">${esc(r.summary)}</div>`:''}
    ${list('✅ نقاط قوة',r.wins,'✔️')}${list('⚠️ محتاج انتباه',r.risks,'•')}
    ${acts?'<h4 style="margin:12px 0 6px">🎯 الإجراءات المقترحة</h4>'+acts:''}
    ${themes}
    ${r.groupMsg?`<h4 style="margin:12px 0 4px">📣 رسالة جاهزة للجروب</h4><div id="${msgId}" style="white-space:pre-wrap;background:var(--bg-surface);border:1px dashed var(--border-strong);border-radius:12px;padding:10px;font-size:13.5px;line-height:1.8">${esc(r.groupMsg)}</div>
      <button type="button" class="btn btn-ghost sm" style="margin-top:6px" onclick="copyText(window._aiInsMsg)">📋 نسخ الرسالة</button>`:''}
    <div style="margin-top:14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <button type="button" class="btn btn-ghost sm" onclick="openAiInsight(true)">🔄 تقرير جديد</button>
      <small style="color:var(--text-muted)">${j.cached?'(من كاش النهاردة) ':''}${j.model?esc(j.model)+' • ':''}${j.at?new Date(+j.at).toLocaleString('ar-EG'):''}</small>
    </div>`);
}
function cleanerScan(db,now){
  const did=u=>{const m=/\/d\/([\w-]{15,})|[?&]id=([\w-]{15,})|\/folders\/([\w-]{15,})/.exec(String(u||''));return m?(m[1]||m[2]||m[3]):String(u||'').trim()};
  const nz=s=>String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0600-\u06FFa-z0-9]+/g,'');
  const sc=i=>(i.views||0)+(i.downloads||0)*2+(i.likes||0)*2;
  const pathOf=i=>[i.track,i.dept,i.level,i.semester].join('|');
  const used={},groups=[];
  const mk=(title,list)=>{list.sort((a,b)=>sc(b)-sc(a)||(a.timestamp||0)-(b.timestamp||0));groups.push({title,keep:list[0],extra:list.slice(1)});list.forEach(i=>{used[i.id]=1})};
  const L={};
  db.forEach(i=>{const d=did(i.viewLink);if(d){const k=pathOf(i)+'#'+d;(L[k]=L[k]||[]).push(i)}});
  Object.keys(L).forEach(k=>{if(L[k].length>1)mk('نفس الرابط متكرر في نفس المسار',L[k])});
  const T={};
  db.forEach(i=>{if(used[i.id])return;const t=nz(i.title);if(t.length<4)return;const k=pathOf(i)+'#'+nz(i.subject)+'#'+i.type+'#'+t;(T[k]=T[k]||[]).push(i)});
  Object.keys(T).forEach(k=>{if(T[k].length>1)mk('نفس العنوان والنوع في نفس المادة',T[k])});
  const weak=db.filter(i=>{const t=String(i.title||'').trim();return t.length<3||/^(new folder|untitled|document|copy of|بدون عنوان|ملف جديد)(\s|\d|$)/i.test(t)});
  const stale=db.filter(i=>!used[i.id]&&!(i.views||0)&&!(i.downloads||0)&&now-(+i.timestamp||now)>90*864e5);
  return {groups,weak,stale};
}
function openCleaner(){
  const r=cleanerScan(getDB(),Date.now());
  const row=(i,chk)=>`<label style="display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--border);font-size:13px;cursor:pointer"><input type="checkbox" class="cl-ck" value="${esc(i.id)}"${chk?' checked':''}><span><b>${esc(i.title)}</b><br><small>${esc(i.subject)} • ${esc(i.type)} • ${esc(i.level)} • 👁 ${i.views||0} ⬇ ${i.downloads||0}${i.hidden?' • 🙈 مخفي':''}</small></span></label>`;
  const dupHtml=r.groups.slice(0,40).map(g=>`<div class="acard" style="margin-bottom:8px"><b>${esc(g.title)}</b><br><small>✅ هيتساب: ${esc(g.keep.title)} (👁 ${g.keep.views||0})</small>${g.extra.map(i=>row(i,true)).join('')}</div>`).join('');
  const total=r.groups.reduce((a,g)=>a+g.extra.length,0);
  tool(`<h3>🧹 تنظيف المحتوى</h3>
    <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 8px">أي حاجة بتنقلها بتروح <b>سلة المحذوفات</b> وتقدر ترجّعها. الملفات المكررة متعلّم عليها تلقائياً، والباقي اختياري.</p>
    <h4>🔁 ملفات مكررة (${total} زيادة في ${r.groups.length} مجموعة)</h4>
    ${dupHtml||'<p>مفيش ملفات مكررة ✅</p>'}${r.groups.length>40?'<small>… وفيه مجموعات تانية، نظّف دول وافتح الأداة تاني.</small>':''}
    ${r.weak.length?`<h4>🏷 عناوين مش واضحة (${r.weak.length})</h4>${r.weak.slice(0,30).map(i=>row(i,false)).join('')}`:''}
    ${r.stale.length?`<h4>💤 محدش فتحها من 90 يوم (${r.stale.length})</h4><small>قرار ليك: ممكن تكون مش محتاجة.</small>${r.stale.slice(0,40).map(i=>row(i,false)).join('')}`:''}
    <div style="position:sticky;bottom:0;background:var(--bg-card,var(--bg-surface));padding:10px 0;margin-top:10px">
      <button type="button" class="btn btn-danger" style="width:100%" onclick="cleanerRun()">🗑 انقل المحدد لسلة المحذوفات</button>
    </div>`);
}
async function cleanerRun(){
  const ids=Array.from(document.querySelectorAll('.cl-ck:checked')).map(x=>x.value);
  if(!ids.length)return toast('اختار ملفات الأول',1);
  if(!(await askConfirm('هتنقل '+ids.length+' ملف لسلة المحذوفات (تقدر ترجّعهم). نكمل؟')))return;
  let done=0;
  for(let i=0;i<ids.length;i+=300){
    const ok=await act('bulkdel',{ids:ids.slice(i,i+300)});
    if(!ok)break;done+=Math.min(300,ids.length-i);
  }
  if(done){closeModal('toolModal');toast('🧹 اتنضّف '+done+' ملف')}
}
async function openSchedSource(){
  try{
    const s=(await api('schedget')).sch||{};
    const when=s.at?new Date(+s.at).toLocaleString('ar-EG'):'لسه متزامنش';
    tool(`<h3>🔗 رابط الجدول الرسمي</h3>
      <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 8px">ألصق رابط ملف الجدول (Excel على درايف أو Google Sheet). لازم يكون متاح للعرض لأي حد معاه الرابط. الموقع بيفحص الملف أوتوماتيك مع المزامنة التلقائية، ولو اتغيّر بيتحدّث لوحده.</p>
      <input type="url" id="schUrl" class="form-input" dir="ltr" value="${esc(s.url||'')}" placeholder="https://docs.google.com/spreadsheets/d/...">
      <div class="row" style="margin-top:8px;gap:8px">
        <button type="button" class="btn" onclick="schedSave()">💾 حفظ ومزامنة</button>
        ${s.url?'<button type="button" class="btn btn-ghost" onclick="schedSyncNow()">🔄 مزامنة دلوقتي</button>':''}
      </div>
      ${s.url?`<div style="margin-top:12px;font-size:12.5px"><b>${esc(s.name||'')}</b><br>آخر مزامنة: ${esc(when)}${s.err?`<br><span style="color:var(--danger-color)">⚠️ ${esc(s.err)}</span>`:''}</div>
      ${(s.sheets||[]).length?'<div style="margin-top:8px;font-size:12.5px">'+s.sheets.map(x=>'• '+esc(x.n)+' — '+x.events+' محاضرة/سكشن').join('<br>')+'</div>':''}`:''}`);
  }catch(e){toast(e.message||'خطأ',1)}
}
function schedSave(){
  const u=($('schUrl').value||'').trim();
  if(!u){toast('ألصق رابط الجدول الأول',1);return}
  toast('جاري قراءة الجدول...');
  act('schedset',{url:u}).then(ok=>{if(ok){loadOfficialSchedule(true);openSchedSource()}});
}
function schedSyncNow(){
  toast('جاري المزامنة...');
  act('schedsync',{}).then(ok=>{if(ok){loadOfficialSchedule(true);openSchedSource()}});
}
function exportBackup(){
  const b=new Blob([JSON.stringify({db:getDB().map(i=>{const o=Object.assign({},i);delete o._rawSubject;return o}),reports:getReps(),ann:ld('fci_ann','')},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='fci-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(a.href);
}
async function openSecurityCenter(){
  if(!OWNER)return;
  try{
    const j=await api('secstatus'),s=j.sec||{};
    let score=70;
    if(!s.plainAdmins)score+=15;
    if(s.totpEnabled)score+=15;
    const evs=(s.events||[]).map(ev=>`<div class="sec-log-item"><span>🚫 <b>${esc(ev.u)}</b> — ${esc(ev.r)}</span><small style="color:var(--text-muted)">${esc(ev.t)}</small></div>`).join('');
    tool(`<h3>🛡️ مركز الأمان والحماية (Ultimate v12)</h3>
      <div class="sec-score-bar">
        <div class="sem-prog-head"><span>مستوى التحصين الحالي</span><span class="sem-prog-pct">${score}%</span></div>
        <div class="pbar" style="margin:0"><i style="width:${score}%"></i></div>
      </div>
      <div class="stat-grid" style="margin-bottom:12px">
        <div class="stat-card"><small>حسابات مشفّرة</small><div class="stat-num">${s.hashedAdmins||0}/${s.totalAdmins||0}</div><small>SHA-256 (600x)</small></div>
        <div class="stat-card"><small>المصادقة الثنائية</small><div class="stat-num">${s.totpEnabled?'مفعّلة':'مقفولة'}</div><small>Google Auth 2FA</small></div>
        <div class="stat-card"><small>محاولات فاشلة</small><div class="stat-num">${s.globalFails||0}</div><small>تأخير تصاعدي آمن</small></div>
      </div>
      <div class="acard" style="font-size:12.5px;line-height:1.85">
        <div>✅ كلمات المرور: <b>600-Round SHA-256 + Salt + Server Pepper</b> (الحد الأدنى 12 حرفاً)</div>
        <div>✅ الجلسات: <b>HMAC-SHA256 Token (6 ساعات) + إلغاء دائم في PropertiesService + إبطال فوري لكل أدمن</b></div>
        <div>✅ منع التخمين بدون قفل دائم: <b>تأخير تصاعدي (1–8 ثوانٍ) تحت LockService + تنبيه تليجرام</b></div>
        <div>✅ عزل الصلاحيات وحماية السيرفر: <b>عزل بيانات الأدمن الفرعي + قصر درايف على المالك + منع SSRF</b></div>
        <div>⚠️ حدود Apps Script: <b>Rate Limiting عام للعملية لعدم توفر IP موثوق، وCSP يحتوي unsafe-inline</b></div>
        <div>${s.lockdown?'🔒 <b>وضع الطوارئ (القراءة فقط) مفعّل حالياً</b>':'🟢 الموقع في الوضع الطبيعي (القراءة والكتابة مفتوحة)'}</div>
      </div>
      ${s.plainAdmins>0?`<button type="button" class="btn btn-warning" style="width:100%;margin-bottom:8px" onclick="hashAllPasswords()">🔐 تشفير الـ ${s.plainAdmins} حساب القديم الآن</button>`:''}
      ${s.totpEnabled
        ?`<button type="button" class="btn btn-ghost" style="width:100%;margin-bottom:8px" onclick="disableTotp2FA()">🔓 إيقاف المصادقة الثنائية (2FA)</button>`
        :`<button type="button" class="btn btn-success" style="width:100%;margin-bottom:8px" onclick="startTotpSetup()">📲 تفعيل المصادقة الثنائية (Google Authenticator 2FA)</button>`}
      <button type="button" class="btn ${s.lockdown?'btn-success':'btn-warning'}" style="width:100%;margin-bottom:8px" onclick="toggleLockdown(${!s.lockdown})">${s.lockdown?'🔓 إيقاف وضع الطوارئ (فتح التعليقات والطلبات)':'🔒 تفعيل وضع الطوارئ (قراءة فقط ضد أي سبام)'}</button>
      <button type="button" class="btn btn-danger" style="width:100%;margin-bottom:10px" onclick="revokeAllSessions()">🚫 إنهاء كل الجلسات على جميع الأجهزة</button>
      <details><summary style="cursor:pointer;font-weight:700;font-size:13px">🕵️ سجل المحاولات الفاشلة (${(s.events||[]).length})</summary><div style="margin-top:8px">${evs||'<p style="font-size:12px;color:var(--text-muted)">لا توجد محاولات اختراق أو دخول فاشل مسجلة ✅</p>'}</div></details>`);
  }catch(e){toast(e.message||'خطأ',1)}
}
async function startTotpSetup(){
  try{
    const j=await api('totpinit');
    const qr='https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=12&data='+encodeURIComponent(j.otpauth);
    tool(`<h3>📲 تفعيل Google Authenticator (2FA)</h3>
      <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 8px">1) افتح تطبيق <b>Google Authenticator</b> أو <b>Authy</b> وامسح الكود ده (أو انسخ المفتاح السري):</p>
      <div class="qr-card">
        <div class="qr-frame"><img src="${esc(qr)}" alt="2FA QR"><small>FCI-Materials Owner 2FA</small></div>
        <code dir="ltr" style="font-size:13px;letter-spacing:2px;font-weight:800;word-break:break-all">${esc(j.secret)}</code>
      </div>
      <p style="font-size:12.5px;color:var(--text-muted);margin:10px 0 6px">2) اكتب الكود المكون من 6 أرقام اللي ظهر في التطبيق لتأكيد التفعيل:</p>
      <input id="totpVerifyCode" type="text" inputmode="numeric" maxlength="6" class="form-input otp-input" placeholder="000000" autocomplete="off">
      <div style="display:flex;gap:8px;margin-top:10px">
        <button type="button" class="btn btn-success" style="flex:1" onclick="confirmTotpEnable()">✅ تأكيد وتفعيل 2FA</button>
        <button type="button" class="btn btn-ghost" onclick="openSecurityCenter()">رجوع</button>
      </div>`);
  }catch(e){toast(e.message||'خطأ',1)}
}
async function confirmTotpEnable(){
  const otp=$('totpVerifyCode').value.trim();
  if(!/^\d{6}$/.test(otp))return toast('اكتب الكود المكون من 6 أرقام',1);
  try{const j=await api('totpenable',{otp});toast(j.msg||'تم التفعيل 🛡️');openSecurityCenter()}catch(e){toast(e.message||'خطأ',1)}
}
async function disableTotp2FA(){
  const otp=await askPrompt('🔓 اكتب كود Google Authenticator الحالي (6 أرقام) لإيقاف 2FA','','000000');
  if(!otp)return;
  try{const j=await api('totpdisable',{otp:otp.trim()});toast(j.msg||'تم الإيقاف');openSecurityCenter()}catch(e){toast(e.message||'خطأ',1)}
}
async function toggleLockdown(on){
  const msg=on?'تفعيل وضع الطوارئ (القراءة فقط)؟ الطلاب هيقدروا يفتحوا ويحملوا الملفات عادي، بس التعليقات والطلبات والمساهمات هتتوقف مؤقتاً.':'إلغاء وضع الطوارئ وإرجاع الموقع للوضع الطبيعي؟';
  if(!(await askConfirm(msg)))return;
  try{const j=await api('lockdown',{on});toast(j.msg||'تم');openSecurityCenter()}catch(e){toast(e.message||'خطأ',1)}
}
async function repairAllPaths(){
  if(!(await askConfirm('هيتم فحص كل ملفات قاعدة البيانات وتصحيح أي ملف مساره (النظام/القسم/الفرقة/الترم) متخالف عشان يظهر في مكانه الصح. نكمل؟')))return;
  await act('repairpaths',{});
}
async function hashAllPasswords(){
  try{const j=await api('hashall');toast(j.msg||'تم التشفير 🔐');openSecurityCenter()}catch(e){toast(e.message||'خطأ',1)}
}
async function revokeAllSessions(){
  if(!(await askConfirm('هيتم تسجيل خروج كل المشرفين على كل الأجهزة الأخرى فوراً (وجلستك الحالية هتتجدد). نكمل؟')))return;
  try{
    const j=await api('revokeall');
    if(j.tok){
      TOK=j.tok;
      try{if(sessionStorage.getItem('fci_adm_tok'))sessionStorage.setItem('fci_adm_tok',JSON.stringify({tok:TOK,name:ME,owner:OWNER,scope:''}))}catch(e){}
    }
    toast(j.msg||'تم إنهاء كل الجلسات ✅');openSecurityCenter();
  }catch(e){toast(e.message||'خطأ',1)}
}
async function saveMaterial(){
  const link=safeUrl($('addLink').value.trim());
  const item={track:$('addTrack').value,dept:$('addDept').value,level:$('addLevel').value,semester:$('addSemester').value,subject:$('addSubject').value.trim(),week:$('addWeek').value,type:$('addType').value,title:$('addTitle').value.trim(),viewLink:link,downloadLink:getDL(link),deadline:$('addDeadline').value,tags:$('addTags').value.trim(),doctor:$('addDoctor').value.trim(),publishAt:$('addPub').value?String(new Date($('addPub').value).getTime()):''};
  if(!item.subject||!item.title)return toast('أكمل الحقول!',1);
  if(!link)return toast('الرابط لازم يبدأ بـ https://',1);
  const dp=dupOf(link,item.title,item.subject);
  if(dp&&!(await askConfirm('فيه ملف مشابه بالفعل: «'+dp.title+'» ('+dp.subject+'). تضيفه برضه؟')))return;
  saveLastAddPath();
  const res=await act('add',{item},'تم النشر بنجاح ✅');
  if(res){
    showAddJumpBanner(item);
    ['addTitle','addLink','addDeadline','addTags','addPub'].forEach(i=>$(i).value='');
  }
}
async function clearAllData(){
  if(!(await askConfirm('⚠️ تحذير: هيتم عمل نسخة احتياطية تلقائية على درايف ثم مسح كل الملفات نهائياً. متأكد؟')))return;
  const pw=await askPrompt('🔐 اكتب كلمة مرور المالك لتأكيد تصفير السيستم','','كلمة المرور...');
  if(!pw)return;
  act('clear',{confirmPass:pw},'تم التصفير (واتحفظت نسخة احتياطية على درايف)');
}
async function submitEdit(){
  const id=$('editId').value,t=$('editTitle').value.trim(),sb=$('editSubject').value.trim(),l=safeUrl($('editLink').value.trim());
  if(!t||!sb||!l)return toast('تأكد من الحقول والرابط',1);
  if(await act('edit',{id,fields:{title:t,subject:sb,viewLink:l,downloadLink:getDL(l),week:$('editWeek').value,type:$('editType').value,track:$('editTrack').value,dept:$('editDept').value,level:$('editLevel').value,semester:$('editSem').value,tags:$('editTags').value.trim(),doctor:$('editDoctor').value.trim(),deadline:$('editDeadline').value}},'عُدل'))closeModal('editModal');
}
function openGaps(){
  const db=getDB(),subs={};
  db.forEach(i=>{const k=[i.track,i.dept,i.level,i.semester,i.subject].join('|'),o=subs[k]=subs[k]||{i,t:{}};o.t[i.type]=(o.t[i.type]||0)+1});
  const lack=[];
  Object.keys(subs).forEach(k=>{const o=subs[k],miss=['محاضرات','ملخصات','امتحانات سابقة'].filter(t=>!o.t[t]);if(miss.length)lack.push({i:o.i,miss})});
  const has=(tr,lv,sm,dp)=>db.some(i=>i.track===tr&&i.level===lv&&i.semester===sm&&(!dp||i.dept===dp)),empty=[];
  ['الفصل الأول','الفصل الثاني'].forEach(sm=>LEVELS.forEach(lv=>{
    if(!has('عام',lv,sm))empty.push('الأقسام العامة • '+lv+' • '+sm);
    DEPT_SPC.forEach(dp=>{if(!has('خاص',lv,sm,dp))empty.push(dp+' • '+lv+' • '+sm)});
  }));
  const old=db.filter(i=>!(i.views||0)&&!(i.downloads||0)&&Date.now()-i.timestamp>30*864e5);
  tool(`<h3>🕳 المحتوى الناقص</h3><h4>مسارات فاضية (${empty.length})</h4>${empty.length?'<div style="font-size:13px;line-height:1.8">'+empty.slice(0,30).map(x=>'• '+esc(x)).join('<br>')+(empty.length>30?'<br>…':'')+'</div>':'<p>كل المسارات فيها ملفات ✅</p>'}<h4>مواد ناقصها (${lack.length})</h4>${lack.slice(0,25).map(x=>`<div class="ev"><div><b>${esc(x.i.subject)}</b><br><small>${esc(x.i.level)} • ${esc(x.i.dept)} • ناقص: ${x.miss.join('، ')}</small></div></div>`).join('')||'<p>—</p>'}<h4>ملفات ماحدش فتحها من 30 يوم (${old.length})</h4>${old.slice(0,10).map(itemRow).join('')||'<p>—</p>'}`);
}
function openShareMsg(){
  const base=location.origin+location.pathname,day=864e5,now=Date.now(),by={};
  const nw=pubItems().filter(i=>now-i.timestamp<7*day);
  nw.forEach(i=>{const k=[i.track,i.dept,i.level,i.semester,i.subject].join('|');(by[k]=by[k]||[]).push(i)});
  let t='📚 *جديد على FCI-Materials (آخر 7 أيام)*\n';
  Object.keys(by).forEach(k=>{
    const a=by[k],f=a[0];
    t+='\n▪️ *'+f.subject+'* — '+f.level+(f.dept&&f.dept!=='مشترك'?' • '+f.dept:'')+'\n';
    a.slice(0,8).forEach(i=>{t+='   • '+i.title+' ('+i.type+')\n'});
    if(a.length>8)t+='   … و'+(a.length-8)+' كمان\n';
    t+='   🔗 '+base+'#go='+encodeURIComponent([f.track,f.dept,f.level,f.semester,f.subject].join('|'))+'\n';
  });
  if(!nw.length)t+='\nمفيش ملفات جديدة الأسبوع ده.\n';
  const up=EVENTS.filter(e=>{const k=evDays(e.date);return k>=0&&k<=10}).sort((x,y)=>x.date.localeCompare(y.date));
  if(up.length){t+='\n⏰ *مواعيد قريبة:*\n';up.forEach(e=>{t+='• '+e.title+(e.subject?' ('+e.subject+')':'')+' — '+e.date+'\n'})}
  tool(`<h3>📣 رسالة جاهزة للجروب</h3><p style="font-size:12px;margin:0 0 8px">انسخها وابعتها في واتساب أو تليجرام، وعدّل عليها لو حبيت.</p><textarea id="smTxt" class="form-input" style="min-height:260px">${esc(t)}</textarea><button class="btn" style="width:100%;margin-top:8px" onclick="copyText($('smTxt').value)">📋 نسخ الرسالة</button>`);
}
function exportCsv(){
  const cols=[['title','العنوان'],['subject','المادة'],['type','النوع'],['week','الأسبوع'],['track','النظام'],['dept','القسم'],['level','الفرقة'],['semester','الفصل'],['doctor','الدكتور'],['tags','الوسوم'],['viewLink','الرابط'],['views','مشاهدات'],['downloads','تحميلات'],['by','نشره'],['dateAdded','تاريخ الإضافة']];
  const q=v=>{let t=String(v==null?'':v);if(/^[=+\-@]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
  const csv='\uFEFF'+[cols.map(c=>q(c[1])).join(',')].concat(getDB().map(i=>cols.map(c=>q(i[c[0]])).join(','))).join('\r\n');
  const b=new Blob([csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download='fci-files-'+new Date().toISOString().slice(0,10)+'.csv';a.click();URL.revokeObjectURL(a.href);
  toast('تم تنزيل الملف، افتحه بـ Excel');
}
async function bulkHide(v){const ids=selIds();if(!ids.length)return;if(await act('bulkedit',{ids,fields:{hidden:v}}))bulkClear()}
async function bulkDelete(){const ids=selIds();if(!ids.length||!(await askConfirm('نقل '+ids.length+' ملف لسلة المحذوفات؟ (تقدر ترجّعهم خلال 30 يوم)')))return;if(await act('bulkdel',{ids}))bulkClear()}
function bulkMove(){
  const o=(a,id)=>`<select id="${id}" class="form-select"><option value="">— بدون تغيير —</option>${opts(a)}</select>`;
  tool(`<h3>📦 نقل/تعديل ${selIds().length} ملف</h3><p style="font-size:12px;margin:0 0 8px">اختار بس اللي عايز تغيّره، والباقي بيفضل زي ما هو.</p><div class="form-group"><label>النظام</label>${o(['عام','خاص'],'bmT')}</div><div class="form-group"><label>القسم</label>${o(['مشترك'].concat(DEPTS),'bmD')}</div><div class="form-group"><label>الفرقة</label>${o(LEVELS,'bmL')}</div><div class="form-group"><label>الفصل</label>${o(['الفصل الأول','الفصل الثاني'],'bmS')}</div><div class="form-group"><label>الأسبوع</label>${o(WEEKS,'bmW')}</div><div class="form-group"><label>النوع</label>${o(TYPES,'bmY')}</div><button class="btn" style="width:100%" onclick="bulkMoveGo()">تطبيق</button>`);
}
async function bulkMoveGo(){
  const f={};[['bmT','track'],['bmD','dept'],['bmL','level'],['bmS','semester'],['bmW','week'],['bmY','type']].forEach(x=>{const v=$(x[0]).value;if(v)f[x[1]]=v});
  if(!Object.keys(f).length)return toast('اختار حاجة تتغيّر',1);
  if(await act('bulkedit',{ids:selIds(),fields:f})){closeModal('toolModal');bulkClear()}
}
async function smartPaste(){
  const l=safeUrl($('addLink').value.trim());if(!l||!isAdmin)return;
  try{
    const j=await api('linkinfo',{url:l});
    if(j.name&&!$('addTitle').value.trim())$('addTitle').value=j.name;
    if(j.type)$('addType').value=j.type;
    if(j.week&&j.week!=='عام')$('addWeek').value=j.week;
    if(j.name){$('addType').dispatchEvent(new Event('change'));toast('اتعبّى العنوان والنوع تلقائي ✨')}
  }catch(e){}
}
function openSubjects(){
  const g={};
  _SUB_MERGE_PLAN=[];
  getDB().forEach(i=>{
    const k=[i.track,i.dept,i.level,i.semester,i.subject].join('|');
    const o=g[k]=g[k]||{i,ids:[],doc:'',dirtyIds:[],variants:new Set()};
    o.ids.push(i.id);
    if(i.doctor)o.doc=i.doctor;
    if(i._rawSubject)o.variants.add(i._rawSubject);
    if(i._rawSubject&&i._rawSubject!==i.subject&&(OWNER||i.by===ME))o.dirtyIds.push(i.id);
  });
  SUBS=Object.keys(g).map(k=>g[k]).sort((a,b)=>String(a.i.level).localeCompare(String(b.i.level),'ar')||String(a.i.subject).localeCompare(String(b.i.subject),'ar'));
  SUBS.forEach(o=>{if(o.dirtyIds.length)_SUB_MERGE_PLAN.push({subject:o.i.subject,ids:o.dirtyIds})});
  const dirtyTotal=_SUB_MERGE_PLAN.reduce((a,x)=>a+x.ids.length,0);
  const mergeBanner=dirtyTotal?`<div class="jump-banner" style="margin-bottom:10px"><div><b>🪄 تم اكتشاف أسماء متشابهة (${dirtyTotal} ملف)</b><br><small>تم دمجهم تلقائياً في العرض، واضغط الزرار لتوحيدهم نهائياً في Google Sheets.</small></div><button type="button" class="btn btn-success sm" onclick="unifySimilarSubjectsInDb()">✨ توحيد الكل في الشيت</button></div>`:'';
  tool(`<h3>📚 إدارة المواد</h3>${mergeBanner}<p style="font-size:12px;margin:0 0 8px">غيّر اسم مادة في كل ملفاتها بضغطة، أو اكتب اسم الدكتور لكل الملفات. لو كتبت اسم مادة موجودة في نفس المسار هتتدمج معاها.</p>${SUBS.map((o,n)=>`<div class="ev"><div><b>${esc(o.i.subject)}</b> <small>(${o.ids.length} ملف)</small>${o.variants.size>1?`<br><small style="color:var(--accent)">كان لها أسماء متعددة: ${esc(Array.from(o.variants).join(' / '))}</small>`:''}<br><small>${esc(o.i.level)} • ${esc(o.i.dept)} • ${esc(o.i.semester)}${o.doc?' • 👨‍🏫 '+esc(o.doc):''}</small></div><div class="action-links"><button class="btn sm" onclick="subRename(${n})">✏️ الاسم</button><button class="btn sm" onclick="subDoctor(${n})" aria-label="الدكتور">👨‍🏫</button><button class="btn btn-ghost sm" onclick="openSubQr(${n})" aria-label="QR">📱</button></div></div>`).join('')||'<p>مفيش مواد.</p>'}`);
}
async function unifySimilarSubjectsInDb(){
  if(!_SUB_MERGE_PLAN.length)return;
  const total=_SUB_MERGE_PLAN.reduce((a,x)=>a+x.ids.length,0);
  if(!(await askConfirm('توحيد أسماء المواد المتشابهة نهائياً لـ '+total+' ملف في Google Sheets؟')))return;
  let fixed=0;
  for(const grp of _SUB_MERGE_PLAN){
    for(let i=0;i<grp.ids.length;i+=250){
      const chunk=grp.ids.slice(i,i+250);
      const res=await act('bulkedit',{ids:chunk,fields:{subject:grp.subject}});
      if(res)fixed+=chunk.length;
    }
  }
  toast('تم توحيد أسماء '+fixed+' ملف نهائياً في قاعدة البيانات ✅');
  openSubjects();
}
async function subRename(n){const o=SUBS[n],v=await askPrompt('✏️ الاسم الجديد للمادة',o.i.subject,'اكتب اسم المادة...');if(v===null||!v.trim()||v.trim()===o.i.subject)return;if(await act('bulkedit',{ids:o.ids,fields:{subject:v.trim()}}))openSubjects()}
async function subDoctor(n){const o=SUBS[n],v=await askPrompt('👨‍🏫 اسم الدكتور لكل ملفات المادة',o.doc,'اكتب اسم الدكتور...');if(v===null)return;if(await act('bulkedit',{ids:o.ids,fields:{doctor:v.trim()}}))openSubjects()}
function openComments(){
  const rows=[];
  getDB().forEach(i=>(i.comments||[]).forEach((c,n)=>rows.push({i,n,c:typeof c==='string'?{n:'طالب',t:c}:c})));
  const a=rows.sort((x,y)=>y.i.timestamp-x.i.timestamp).slice(0,60);
  tool(`<h3>💬 التعليقات (${rows.length})</h3>${a.length?a.map(r=>`<div class="ev" style="align-items:flex-start"><div><b>${esc(r.c.n)}</b>: ${esc(r.c.t)}<br><small>على: ${esc(r.i.title)} (${esc(r.i.subject)})</small></div><button class="btn btn-danger sm" data-dc="${esc(r.i.id)}|${r.n}" aria-label="مسح">🗑️</button></div>`).join(''):'<p>مفيش تعليقات.</p>'}`);
}
async function openAdmins(){
  try{
    const j=await api('adminlist');ADMS=j.admins;
    tool(`<h3>👥 الأدمنز</h3>${ADMS.map((a,n)=>`<div class="ev"><div><b>${esc(a.name)}</b> ${a.role==='owner'?'<span class="countdown-badge">مالك</span>':''}<br><small>${a.scope?'نطاق: '+esc(a.scope.replace('|',' / ')):'من غير نطاق'}</small></div><div class="action-links"><button class="btn sm" onclick="adminEdit(${n})" aria-label="تعديل">✏️</button><button class="btn btn-danger sm" onclick="adminDel(${n})" aria-label="حذف">🗑️</button></div></div>`).join('')}<hr><h4 id="admFormT">➕ أدمن جديد</h4><input id="admN" class="form-input" placeholder="الاسم"><input id="admP" type="text" class="form-input" style="margin-top:6px" placeholder="الباسورد (12 حرفًا على الأقل)" autocomplete="off"><select id="admR" class="form-select" style="margin-top:6px"><option value="">أدمن</option><option value="owner">مالك</option></select><input id="admS" class="form-input" style="margin-top:6px" placeholder="النطاق (اختياري): الفرقة الثالثة أو الفرقة الثالثة|علوم الحاسب"><button class="btn" style="width:100%;margin-top:8px" onclick="adminSave()">حفظ</button>`);
  }catch(e){toast(e.message||'خطأ',1)}
}
function adminEdit(n){const a=ADMS[n];$('admN').value=a.name;$('admP').value='';$('admP').placeholder='سيب الباسورد فاضي لو مش هتغيّره';$('admR').value=a.role;$('admS').value=a.scope;$('admFormT').textContent='✏️ تعديل: '+a.name}
async function adminSave(){if(await act('adminsave',{name:$('admN').value,password:$('admP').value,role:$('admR').value,scope:$('admS').value}))openAdmins()}
async function adminDel(n){const a=ADMS[n];if((await askConfirm('حذف الأدمن «'+a.name+'»؟'))&&await act('admindel',{name:a.name}))openAdmins()}
async function openContribs(){
  try{
    const j=await api('contriblist');CTR=j.contrib;
    tool(`<h3>📬 المساهمات (${CTR.length})</h3>${CTR.length?CTR.map((c,n)=>`<div class="acard"><b>${esc(c.title)}</b><br><small>${esc(c.subject)} • ${esc(c.type)} • ${esc(c.week)} • ${esc(c.level)} • ${esc(c.dept)} • ${esc(c.semester)}<br>🤝 ${esc(c.contributor)} • ${esc(c.at)}</small><div class="action-links" style="margin-top:8px"><a class="open-btn" href="${safeHref(c.viewLink)}" target="_blank" rel="noopener noreferrer">فتح</a><button class="btn sm btn-success" data-ca="${n}">✅ نشر</button><button class="btn sm btn-warning" onclick="openContribEdit(${n})">✏️ تعديل ونشر</button><button class="btn btn-danger sm" data-cr="${esc(c.id)}">❌ رفض</button></div></div>`).join(''):'<p>مفيش مساهمات مستنية ✅</p>'}`);
  }catch(e){toast(e.message||'خطأ',1)}
}
function openContribEdit(n){
  const c=CTR[n];if(!c)return;
  tool(`<h3>✏️ مراجعة وتعديل المساهمة</h3><small style="color:var(--text-muted)">مُرسلة من: ${esc(c.contributor)} • ${esc(c.level)} / ${esc(c.semester)}</small><div class="form-group" style="margin-top:10px"><label>العنوان</label><input id="ceT" class="form-input" value="${esc(c.title)}"></div><div class="form-group"><label>المادة</label><input id="ceS" class="form-input" value="${esc(c.subject)}"></div><div class="form-grid"><div class="form-group"><label>القسم</label><select id="ceD" class="form-select">${opts(['مشترك'].concat(DEPTS),c.dept||'مشترك')}</select></div><div class="form-group"><label>النوع</label><select id="ceY" class="form-select">${opts(TYPES,c.type||'محاضرات')}</select></div></div><div class="form-group"><label>الأسبوع</label><select id="ceW" class="form-select">${opts(WEEKS,c.week||'عام')}</select></div><div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="btn btn-success" style="flex:1" onclick="submitContribEdit(${n})">✅ حفظ ونشر</button><button type="button" class="btn btn-ghost" onclick="openContribs()">رجوع</button></div>`);
}
async function submitContribEdit(n){
  const c=CTR[n];if(!c)return;
  const fields={title:$('ceT').value.trim(),subject:$('ceS').value.trim(),dept:$('ceD').value,type:$('ceY').value,week:$('ceW').value};
  if(!fields.title||!fields.subject)return toast('اكتب العنوان والمادة',1);
  if(await act('contribapprove',{id:c.id,fields}))openContribs();
}
function trDefaults(){return {track:$('trTrack').value,dept:$('trDept').value,level:$('trLevel').value,semester:$('trSem').value,subject:$('trSubj').value.trim(),rootAsSubject:$('trRootSub').checked}}
function showDriveProgress(title,sub,pct){
  if(!$('dpBar')){
    tool(`<h3>${esc(title)}</h3><p id="dpSub" style="font-size:13px;color:var(--text-muted);margin:0 0 10px">${esc(sub)}</p><div class="pbar"><i id="dpBar" style="width:${pct}%"></i></div>`);
  }else{
    $('dpSub').textContent=sub;
    $('dpBar').style.width=pct+'%';
  }
}
async function treeCollect(){
  const root=$('trRoot').value.trim();if(!root){toast('الصق رابط الفولدر الرئيسي',1);return false}
  showDriveProgress('🔍 جاري فحص فولدر درايف...','بيقرأ الفولدرات والملفات...',18);
  TR={files:[],truncated:false,rootId:''};let stack=null,seen=null,rootId='',guard=0;
  try{
    for(;;){
      const j=await api('treescan',{root:stack?'':root,stack,seen,rootId,defaults:trDefaults()});
      TR.files=TR.files.concat(j.files||[]);stack=j.stack;seen=j.seen;if(j.rootId)rootId=TR.rootId=j.rootId;
      showDriveProgress('🔍 جاري فحص فولدر درايف...',`تم فحص ${TR.files.length} ملف...`,j.done?100:Math.min(92,25+guard*12));
      if(j.done)break;
      if(++guard>40||TR.files.length>=2000){TR.truncated=true;break}
    }
    return true;
  }catch(e){closeModal('toolModal');toast(e.message||'خطأ',1);return false}
}
async function treeScan(){if(await treeCollect())showTreePlan()}
function showTreePlan(){
  const fs=TR.files,ok=fs.filter(f=>f.ok&&!f.exists),ex=fs.filter(f=>f.exists).length,bad=fs.filter(f=>!f.ok&&!f.exists),g={};
  ok.forEach(f=>{const x=f.fields,k=[x.track,x.dept,x.level,x.semester,x.subject].join('|'),o=g[k]=g[k]||{x,n:0,t:{}};o.n++;o.t[x.type]=(o.t[x.type]||0)+1});
  const rows=Object.keys(g).sort().map(k=>{const o=g[k],x=o.x;return `<div class="ev"><div><b>${esc(x.subject)}</b><br><small>${esc(trackLabel(x.track))} • ${esc(x.dept)} • ${esc(x.level)} • ${esc(x.semester)}<br>${Object.keys(o.t).map(t=>esc(t)+' '+o.t[t]).join(' • ')}</small></div><b>${o.n}</b></div>`}).join('');
  tool(`<h3>📂 نتيجة الفحص</h3><p>لقيت <b>${fs.length}</b> ملف: <b style="color:var(--success-color)">${ok.length} جديد جاهز</b> • ${ex} موجود قبل كده • <b style="color:var(--danger-color)">${bad.length} مش واضح</b>${TR.truncated?'<br><small>⚠️ الفولدر كبير والفحص وقف عند حد معيّن. استورد اللي ظهر وكرر الفحص بعدها.</small>':''}</p>${ok.length?`<button class="btn" style="width:100%;margin-bottom:10px" onclick="treeImport()">📥 استيراد ${ok.length} ملف</button>`:''}${rows}${bad.length?'<h4>ملفات مش واضحة (مش هتتستورد)</h4><div style="font-size:12px">'+bad.slice(0,15).map(f=>`• ${esc(f.name)}<br><small style="color:#888">${esc(f.trail||'—')} — ${esc(f.reason)}</small>`).join('<br>')+(bad.length>15?'<br>…':'')+'</div><p style="font-size:12px">سمّي الفولدرات بأسماء واضحة (الفرقة والترم والمادة) أو حدد الافتراضيات وافحص تاني.</p>':''}`);
}
async function treeImport(){
  const items=TR.files.filter(f=>f.ok&&!f.exists);
  if(!items.length)return toast('مفيش ملفات جديدة جاهزة',1);
  if(!(await askConfirm('هيتم استيراد '+items.length+' ملف وفتح مشاركتها لأي حد معاه الرابط. نكمل؟')))return;
  showDriveProgress('⚡ جاري الاستيراد السريع...',`0 / ${items.length} ملف`,8);
  let doneCnt=0,skip=0,fail=0;const subs=new Set(),CHUNK=80;
  for(let i=0;i<items.length;i+=CHUNK){
    const part=items.slice(i,i+CHUNK);
    try{
      const payload=part.map(f=>({id:f.id,name:f.name,mime:f.mime||'',fromShortcut:!!f.fromShortcut,fields:f.fields}));
      const j=await api('treebatch',{items:payload,rootId:i===0?TR.rootId:'',share:true,confirmPublicShare:true,fast:true,quiet:true});
      doneCnt+=(j.imported??part.length);skip+=(j.skipped||0);fail+=(j.failed||0);
      part.forEach(f=>subs.add(f.fields.subject));
      const pct=Math.min(96,Math.round(((i+part.length)/items.length)*95));
      showDriveProgress('⚡ جاري الاستيراد السريع...',`اتستورد ${doneCnt} من ${items.length} ملف...`,pct);
    }catch(e){fail+=(items.length-i);toast(e.message||'خطأ',1);break}
  }
  if(doneCnt){
    api('treesummary',{n:doneCnt,subjects:Array.from(subs)}).catch(()=>{});
    await refresh('force');
  }
  closeModal('toolModal');
  toast('خلّصت: '+doneCnt+' ملف'+(skip?' • اتخطّى '+skip:'')+(fail?' • فشل '+fail:'')+' ✅');
}
async function treeSyncNow(){if(await treeCollect())treeImport()}
async function treeSaveCfg(){
  const root=$('trRoot').value.trim();
  if(!root)return toast('الصق رابط الفولدر الأول',1);
  const autoShare=!$('trAutoShare')||$('trAutoShare').checked;
  if(await act('treecfg',{root,defaults:trDefaults(),autoShare})){
    $('trRoot').value='';
    loadTreeCfg();
  }
}
async function treeRemoveSource(id){
  if((await askConfirm('تشيل الفولدر ده من المزامنة التلقائية؟ (الملفات الموجودة على الموقع مش هتتمسح)'))&&await act('treecfg',{removeId:id}))loadTreeCfg();
}
async function treeClearCfg(){
  if((await askConfirm('تشيل كل الفولدرات المربوطة بالمزامنة التلقائية؟'))&&await act('treecfg',{clear:true}))loadTreeCfg();
}
async function runAutoSyncNow(){
  const btn=$('autoSyncNowBtn');
  if(btn){btn.disabled=true;btn.textContent='⏳ جاري سحب الجديد...'}
  try{
    const res=await act('autosyncnow',{});
    if(res)loadTreeCfg();
  }finally{
    if(btn){btn.disabled=false;btn.textContent='🔄 مزامنة الكل الآن'}
  }
}
async function loadTreeCfg(){
  try{
    const c=(await api('treecfgget')).cfg||{};
    const sources=Array.isArray(c.sources)?c.sources:[];
    const iv=String(c.interval||'30');
    const ivLbl={'15':'كل 15 دقيقة','30':'كل 30 دقيقة','60':'كل ساعة','360':'كل 6 ساعات','1440':'مرة يومياً'}[iv]||'كل 30 دقيقة';
    if($('syncIntervalSel'))$('syncIntervalSel').value=iv;
    const listEl=$('trSourcesList');
    if(listEl){
      if(!sources.length){
        listEl.innerHTML='<div class="cat-empty-hint" style="padding:12px">مفيش فولدرات مربوطة لسه — الصق رابط الفولدر فوق واضغط «➕ ربط الفولدر للمزامنة التلقائية».</div>';
      }else{
        listEl.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="font-size:13px">📡 الفولدرات المربوطة تلقائياً (${sources.length}/15):</b><button type="button" class="btn btn-danger sm" onclick="treeClearCfg()">إزالة الكل</button></div>`+sources.map(s=>{
          const d=s.defaults||{};
          const meta=[d.track?trackLabel(d.track):'',d.dept,d.level,d.semester,d.subject].filter(Boolean).join(' • ')||'تصنيف تلقائي بالكامل من أسماء الفولدرات';
          return `<div class="ev" style="padding:8px 10px;background:var(--bg-surface);border:1px solid var(--border);border-radius:10px;margin-bottom:6px">
            <div>
              <b>📁 ${esc(s.name||'فولدر درايف')}</b><br>
              <small style="color:var(--text-muted)">${esc(meta)}</small>
            </div>
            <div class="action-links">
              <a class="open-btn" href="https://drive.google.com/drive/folders/${encodeURIComponent(s.id)}" target="_blank" rel="noopener noreferrer">فتح ↗</a>
              <button type="button" class="btn btn-danger sm" onclick="treeRemoveSource('${safeId(s.id)}')">🗑️</button>
            </div>
          </div>`;
        }).join('');
      }
    }
    const statusBadge=c.triggerActive
      ?`<span style="color:var(--success-color);font-weight:800">🟢 الربط التلقائي شغّال (${esc(ivLbl)})</span>`
      :`<span style="color:var(--danger-color);font-weight:800">🔴 الربط التلقائي غير مفعّل</span> — اضغط «🤖 تفعيل الربط التلقائي»`;
    $('trInfo').innerHTML=statusBadge+(c.last?`<br>🕒 آخر مزامنة: <b>${esc(c.last)}</b>`:'');
  }catch(e){}
}
async function healFix(){if((await askConfirm('تحذير: هيتم فتح مشاركة ملفات Google Drive المحددة لأي شخص معاه الرابط. هل تؤكد؟'))&&await act('healfix',{confirmPublicShare:true}))openHealth()}
function adminsInto(){
  if(!OWNER)return;const b=$('toolBody');if(!b)return;
  const by={},now=Date.now();
  getDB().forEach(i=>{const k=i.by||'—',o=by[k]=by[k]||{n:0,m:0};o.n++;if(now-i.timestamp<30*864e5)o.m++});
  const d=document.createElement('div');
  d.innerHTML='<h4>👥 إسهامات الأدمنز</h4>'+Object.keys(by).sort((a,b)=>by[b].n-by[a].n).map(k=>`<div class="ev"><span>${esc(k)}</span><span>${by[k].n} ملف • ${by[k].m} آخر 30 يوم</span></div>`).join('');
  b.insertBefore(d,b.lastElementChild);
}
function guessClientType(title){
  const n=norm(title);
  if(/exam|امتحان|اختبار|midterm|ميدتيرم|final|فاينال|فاينل|quiz|كويز|\bbanks?\b|بنك|بنوك|questions?|اسئله|سؤال/.test(n))return 'امتحانات سابقة';
  if(/assignment|assign|تكليف|واجب|homework|\bhw\b|project|بروجكت|مشروع|شيت|sheet|task|تاسك/.test(n))return 'تكليفات';
  if(/section|\bsec\d*\b|سكشن|سكاشن|سيكشن|\blabs?\b|لاب|معمل|معامل|tutorial|تمرين|تمارين|عملي/.test(n))return 'سكاشن';
  if(/summary|summaries|ملخص|تلخيص|مراجعه|مراجعات|review|notes|نوتس|مذكره|مذكرات|مختصر|زتونه/.test(n))return 'ملخصات';
  return '';
}
function openSmartFixer(){
  FIX_LIST=getDB().filter(i=>OWNER||i.by===ME).map(i=>{
    const sug=guessClientType(i.title);
    return (sug&&sug!==i.type)?{i,sug}:null;
  }).filter(Boolean);
  if(!FIX_LIST.length)return tool('<h3>🪄 فحص وتصحيح التصنيف</h3><p>ممتاز! كل الملفات متصنفة في أقسامها الصح ✅</p>');
  const byType={};
  FIX_LIST.forEach(x=>{(byType[x.sug]=byType[x.sug]||[]).push(x)});
  tool(`<h3>🪄 مصحّح التصنيف الذكي (${FIX_LIST.length} ملف)</h3>
    <p style="font-size:12px;color:var(--text-muted);margin:0 0 10px">الملفات دي أسماؤها بتدل على قسم مختلف عن القسم المحفوظة فيه حالياً:</p>
    <button type="button" class="btn btn-success" style="width:100%;margin-bottom:12px" onclick="applySmartFixAll()">⚡ تصحيح الكل تلقائياً (${FIX_LIST.length} ملف)</button>
    ${Object.keys(byType).map(t=>`<h4 style="margin:10px 0 6px">${TYPE_ICONS[t]||'📁'} سيتم نقلها إلى «${esc(t)}» (${byType[t].length})</h4>`+byType[t].slice(0,25).map(x=>`<div class="ev"><div><b>${esc(x.i.title)}</b><br><small>${esc(x.i.subject)}</small><div class="fix-arrow"><span class="fix-old">${esc(x.i.type)}</span><span>←</span><span class="fix-new">${esc(x.sug)}</span></div></div><button type="button" class="btn sm" onclick="closeModal('toolModal');openEdit('${safeId(x.i.id)}')">✏️</button></div>`).join('')).join('')}`);
}
async function applySmartFixAll(){
  if(!FIX_LIST.length)return;
  if(!(await askConfirm('هيتم تصحيح تصنيف '+FIX_LIST.length+' ملف ونقلهم لأقسامهم المناسبة. نكمل؟')))return;
  const groups={};
  FIX_LIST.forEach(x=>{(groups[x.sug]=groups[x.sug]||[]).push(x.i.id)});
  let total=0;
  for(const t of Object.keys(groups)){
    const res=await act('bulkedit',{ids:groups[t],fields:{type:t}});
    if(res)total+=groups[t].length;
  }
  closeModal('toolModal');
  toast('تم تصحيح تصنيف '+total+' ملف ✅');
}
function openDuplicates(){
  const db=getDB().slice().sort((a,b)=>a.timestamp-b.timestamp);
  const seenLink={},seenName={},dups=[];
  db.forEach(i=>{
    const m=String(i.viewLink||'').match(/\/d\/([\w-]+)/)||String(i.viewLink||'').match(/[?&]id=([\w-]+)/);
    const keyL=m?('id:'+m[1]):('u:'+i.viewLink);
    const keyN=[i.track,i.dept,i.level,i.semester,norm(i.subject),norm(i.title)].join('|');
    if(seenLink[keyL])dups.push({dup:i,orig:seenLink[keyL],why:'نفس الرابط'});
    else if(seenName[keyN])dups.push({dup:i,orig:seenName[keyN],why:'نفس الاسم والمادة'});
    else{seenLink[keyL]=i;seenName[keyN]=i}
  });
  DUP_IDS=dups.filter(x=>OWNER||x.dup.by===ME).map(x=>x.dup.id);
  if(!dups.length)return tool('<h3>♻️ كشف الملفات المكررة</h3><p>مفيش أي ملفات مكررة في المنصة ✅</p>');
  tool(`<h3>♻️ ملفات مكررة (${dups.length})</h3>
    <p style="font-size:12px;color:var(--text-muted);margin:0 0 10px">تقدر تنقل النسخ المكررة لسلة المحذوفات بضغطة واحدة (مع الاحتفاظ بالنسخة الأقدم).</p>
    ${DUP_IDS.length?`<button type="button" class="btn btn-danger" style="width:100%;margin-bottom:10px" onclick="deleteAllDups()">🗑️ نقل ${DUP_IDS.length} نسخة مكررة للسلة</button>`:''}
    ${dups.slice(0,40).map(x=>`<div class="ev"><div><b>${esc(x.dup.title)}</b><br><small>${esc(x.dup.subject)} • ${esc(x.why)}</small></div><button type="button" class="btn btn-danger sm" onclick="deleteMat('${safeId(x.dup.id)}');closeModal('toolModal')">🗑️</button></div>`).join('')}`);
}
async function deleteAllDups(){
  if(!DUP_IDS.length||!(await askConfirm('نقل '+DUP_IDS.length+' ملف مكرر لسلة المحذوفات؟')))return;
  if(await act('bulkdel',{ids:DUP_IDS}))closeModal('toolModal');
}
function openDash(){
  const db=getDB(),sum=f=>db.reduce((a,i)=>a+(i[f]||0),0),by={};
  db.forEach(i=>{const o=by[i.subject]=by[i.subject]||{n:0,u:0};o.n++;o.u+=(i.views||0)+(i.downloads||0)});
  const top=db.slice().sort((a,b)=>((b.views||0)+(b.downloads||0))-((a.views||0)+(a.downloads||0))).slice(0,6);
  tool(`<h3>📈 إحصائيات الموقع</h3><div class="stats-container"><div class="stat-box"><div class="stat-num">${db.length}</div>ملف</div><div class="stat-box"><div class="stat-num">${sum('views')}</div>مشاهدة</div><div class="stat-box"><div class="stat-num">${sum('downloads')}</div>تحميل</div></div><h4>أكتر المواد استخداماً</h4>${Object.keys(by).sort((a,b)=>by[b].u-by[a].u).slice(0,6).map(k=>`<div class="ev"><span>${esc(k)}</span><span>${by[k].u} استخدام • ${by[k].n} ملف</span></div>`).join('')}<h4>أكتر الملفات</h4>${top.map(itemRow).join('')}`);
  visitsInto();adminsInto();
}
async function openLog(){
  try{const j=await api('loglist');tool(`<h3>🧾 سجل النشاط</h3>${j.log.length?j.log.map(l=>`<div class="ev"><div><b>${esc(l.a)}</b> <small>${esc(l.d)}</small><br><small>${esc(l.n)} • ${esc(l.t)}</small></div></div>`).join(''):'<p>لا يوجد نشاط.</p>'}`)}catch(e){toast(e.message||'خطأ',1)}
}
function openManage(){
  tool(`<h3>🛠 إدارة الجدول</h3><div class="form-grid"><select id="sT" class="form-select"><option>عام</option><option>خاص</option></select><select id="sD" class="form-select">${['مشترك'].concat(DEPTS).map(x=>`<option>${x}</option>`).join('')}</select><select id="sL" class="form-select">${LEVELS.map(x=>`<option>${x}</option>`).join('')}</select><select id="sDay" class="form-select">${DAYS.map(x=>`<option>${x}</option>`).join('')}</select><input id="sTm" class="form-input" placeholder="الوقت 10:00 - 12:00"><input id="sS" class="form-input" placeholder="المادة"><input id="sP" class="form-input" placeholder="المكان (قاعة 3)"></div><button class="btn" style="width:100%;margin-top:6px" onclick="addS()">➕ إضافة للجدول</button><hr><h4>الجدول (${SCHED.length})</h4>${SCHED.slice(-25).map(x=>`<div class="ev"><div><small>${esc(x.level)} • ${esc(x.day)}</small> ${esc(x.subject)}</div><button class="btn btn-danger sm" data-cd="${esc(x.id)}">🗑️</button></div>`).join('')}`);
}
function addS(){
  const f={track:$('sT').value,dept:$('sD').value,level:$('sL').value,day:$('sDay').value,time:$('sTm').value.trim(),subject:$('sS').value.trim(),place:$('sP').value.trim()};
  if(!f.subject||!f.time)return toast('اكتب المادة والوقت',1);
  act('coladd',{col:'schedule',f},'تمت الإضافة').then(ok=>ok&&openManage());
}
async function saveBulk(){
  const base=formBase();
  if(!base.subject)return toast('اكتب اسم المادة في الفورم اللي فوق',1);
  let bad=0;const items=[];
  $('addBulk').value.split('\n').forEach(l=>{
    l=l.trim();if(!l)return;const i=l.indexOf('|'),t=i>0?l.slice(0,i).trim():'',u=safeUrl(i>0?l.slice(i+1).trim():'');
    if(!t||!u){bad++;return}items.push(Object.assign({},base,{title:t,viewLink:u,downloadLink:getDL(u)}));
  });
  const dn=items.filter(x=>dupOf(x.viewLink,x.title,x.subject)).length;
  if(dn){if(!(await askConfirm(dn+' من الملفات موجودة قبل كده. نتخطاها ونكمل؟')))return;for(let i=items.length-1;i>=0;i--)if(dupOf(items[i].viewLink,items[i].title,items[i].subject))items.splice(i,1)}
  if(!items.length)return toast('مفيش سطور صحيحة (العنوان | الرابط)',1);
  if(items.length>40)return toast('الحد الأقصى 40 ملف في المرة',1);
  if(await act('addmany',{items},'تم نشر '+items.length+' ملف'+(bad?' (وتخطيت '+bad+' سطر غلط)':''))){$('addBulk').value='';showAddJumpBanner(base)}
}
async function saveDriveImport(){
  const folder=$('driveFolder').value.trim(),base=formBase();
  if(!folder)return toast('الصق رابط الفولدر',1);
  if(!base.subject)return toast('اكتب اسم المادة في الكروت اللي فوق',1);
  if(!(await askConfirm('هيتم استيراد ملفات الفولدر لمادة «'+base.subject+'»'+($('driveShare').checked?' وفتح مشاركتها لأي حد معاه الرابط':'')+'. نكمل؟')))return;
  saveLastAddPath();
  showDriveProgress('📥 جاري استيراد فولدر المادة...','بيقرأ الملفات ويفتح المشاركة...',20);
  let totalImp=0,totalSkip=0,more=true,round=0;
  try{
    while(more&&round<6){
      round++;
      const wantShare=$('driveShare').checked;
      const j=await api('driveimport',{folder,base,auto:$('driveAuto').checked,share:wantShare,confirmPublicShare:wantShare,fast:true});
      totalImp+=(j.imported||0);totalSkip+=(j.skipped||0);more=!!j.hasMore;
      showDriveProgress('📥 جاري استيراد فولدر المادة...',`اتستورد ${totalImp} ملف حتى الآن...`,more?Math.min(92,25+round*15):100);
    }
    if(totalImp){await refresh('force');showAddJumpBanner(base)}
    if(!more)$('driveFolder').value='';
    closeModal('toolModal');
    toast('تم استيراد '+totalImp+' ملف'+(totalSkip?' • اتخطّى '+totalSkip+' موجود':'')+(more?' • فيه ملفات زيادة اضغط تاني':'')+' ✅');
  }catch(e){
    closeModal('toolModal');
    toast(e.message||'خطأ في الاستيراد',1);
  }
}
async function openHealth(){try{const j=await api('healthlist');showHealth(j.health)}catch(e){toast(e.message||'خطأ',1)}}
function showHealth(a){
  tool(`<h3>🩺 صحة الروابط</h3><p style="font-size:12px;margin:0 0 8px">الفحص الأسبوعي تلقائي لو فعّلت الأتمتة، وتقدر تفحص دفعة دلوقتي.</p><button class="btn btn-warning" style="width:100%;margin-bottom:8px" onclick="healthRun()">🔄 افحص 25 ملف الآن</button>${OWNER&&a.some(h=>/مش مشارك/.test(h.problem))?'<button class="btn btn-danger" style="width:100%;margin-bottom:8px" onclick="healFix()">🔓 افتح مشاركة الملفات المقفولة</button>':''}${a.length?a.map(h=>`<div class="ev"><div><b>${esc(h.title)}</b><br><small>${esc(h.subject)} • ${esc(h.problem)} • ${esc(h.at)}</small></div><button class="btn sm" onclick="closeModal('toolModal');openEdit('${safeId(h.id)}')">✏️</button></div>`).join(''):'<p>مفيش روابط فيها مشاكل مسجلة ✅</p>'}`);
}
async function healthRun(){toast('بيفحص...');try{const j=await api('healthrun');toast(j.msg||'تم');showHealth(j.health)}catch(e){toast(e.message||'خطأ',1)}}
async function openTrash(){
  try{const j=await api('trashlist');tool(`<h3>♻️ سلة المحذوفات (30 يوم)</h3>${j.trash.length?j.trash.map(t=>`<div class="ev"><div><b>${esc(t.title)}</b><br><small>${esc(t.subject)} • حذفه ${esc(t.by)} • ${esc(t.at)}</small></div><button class="btn sm" data-rs="${esc(t.id)}">استرجاع</button></div>`).join(''):'<p>السلة فاضية.</p>'}`)}catch(e){toast(e.message||'خطأ',1)}
}
async function loadTgCfg(){
  try{
    const t=(await api('tgget')).tg||{};
    if(t.chat&&!$('tgChat').value)$('tgChat').value=t.chat;
    if(t.pubChat&&!$('tgPubChat').value)$('tgPubChat').value=t.pubChat;
    if(t.site)$('tgSite').value=t.site;
    if(t.hasToken)$('tgToken').placeholder='✅ التوكن محفوظ (سيبه فاضي لو مش هتغيره)';
  }catch(e){}
}
function tgSave(){act('tgset',{token:$('tgToken').value.trim(),chat:$('tgChat').value.trim(),pubChat:$('tgPubChat').value.trim(),site:$('tgSite').value.trim()},'تم الحفظ ✅').then(ok=>{if(ok){$('tgToken').value='';loadTgCfg()}})}
function tgTest(){act('tgtest',{},'وصلت رسالة التجربة ✅')}
async function installAuto(){
  const iv=$('syncIntervalSel')?$('syncIntervalSel').value:'30';
  const lbl={'15':'كل 15 دقيقة','30':'كل 30 دقيقة','60':'كل ساعة','360':'كل 6 ساعات','1440':'مرة يومياً'}[iv]||'كل 30 دقيقة';
  if(await askConfirm('هيتفعّل الربط التلقائي مع درايف ('+lbl+') + نسخ احتياطي يومي + ملخص أسبوعي + فحص الروابط. نكمل؟')){
    if(await act('installtriggers',{interval:iv}))loadTreeCfg();
  }
}
function visitsInto(){
  api('visitstats').then(j=>{
    const b=$('toolBody');if(!b||!j.days)return;const d=document.createElement('div');const mx=Math.max(1,...j.days.map(x=>x.n));
    d.innerHTML=`<h4>👥 زيارات الموقع (أجهزة في اليوم) — الإجمالي ${j.total}</h4><div style="display:flex;gap:3px;align-items:flex-end;height:70px;margin-bottom:10px">${j.days.map(x=>`<div title="${esc(x.d)}: ${x.n}" style="flex:1;background:var(--accent-color);border-radius:3px 3px 0 0;height:${Math.max(3,Math.round(x.n/mx*60))}px"></div>`).join('')}</div>`;
    b.insertBefore(d,b.lastElementChild);
  }).catch(()=>{});
}
async function loadAiCfg(){
  try{
    const a=(await api('aiget')).ai||{};
    if($('aiKeyInput'))$('aiKeyInput').placeholder=a.hasKey?'✅ مفتاح Gemini محفوظ على السيرفر (سيبه فاضي لو مش هتغيره)':'Gemini API Key من aistudio.google.com';
    if($('groqKeyInput'))$('groqKeyInput').placeholder=a.hasGroqKey?'✅ مفتاح Groq محفوظ على السيرفر (سيبه فاضي لو مش هتغيره)':'Groq API Key من console.groq.com (يبدأ بـ gsk_...)';
    if($('aiDailyLimit'))$('aiDailyLimit').value=a.dailyLimit||200;
    if($('aiRouteSel'))$('aiRouteSel').value=a.route||'smart';
    if($('aiFallbacksInput'))$('aiFallbacksInput').value=a.fallbacks||'gemini-3.8-flash, gemini-3.5-flash-lite, gemini-3.5-flash';
    if($('groqFallbacksInput'))$('groqFallbacksInput').value=a.groqFallbacks||'qwen/qwen3-32b, openai/gpt-oss-120b, llama-3.1-8b-instant';
    const m=a.model||'gemini-4-hydrogen';
    const gm=a.groqModel||'llama-3.3-70b-versatile';
    selectModelIn('aiModelSel','aiCustomModel',m);
    selectModelIn('groqModelSel','groqCustomModel',gm);
    if($('aiCfgInfo')){
      const gBadge=a.hasKey?'🟢 Gemini مفعّل':'⚪ Gemini غير مفعّل';
      const qBadge=a.hasGroqKey?'🚀 Groq مفعّل':'⚪ Groq غير مفعّل';
      $('aiCfgInfo').innerHTML=`<b>${gBadge}</b> (<code dir="ltr">${esc(m)}</code>) • <b>${qBadge}</b> (<code dir="ltr">${esc(gm)}</code>) • استهلاك اليوم: <b>${a.usedToday||0} / ${a.dailyLimit||200}</b>`;
    }
    if(_fetchedAiModels.length)renderFetchedAiModels(m);
    if(_fetchedGroqModels.length)renderFetchedGroqModels(gm);
  }catch(e){}
}
function renderFetchedAiModels(activeId){
  const box=$('aiModelsBox');if(!box)return;
  if(!_fetchedAiModels.length){box.innerHTML='';return}
  box.innerHTML=`<div class="ai-models-panel">
    <div class="ai-models-head">
      <span>✨ موديلات Gemini المتاحة (${_fetchedAiModels.length} — اضغط للاختيار)</span>
      <button type="button" class="pill-btn" onclick="$('aiModelsBox').innerHTML=''">إخفاء ✕</button>
    </div>
    <div class="ai-models-grid">${_fetchedAiModels.map((m,idx)=>`
      <button type="button" class="ai-model-chip${m.id===activeId?' active':''}" onclick="pickFetchedAiModel(${idx})">
        <b>${esc(m.name||m.id)}</b>
        <code>${esc(m.id)}</code>
      </button>`).join('')}
    </div>
  </div>`;
}
function renderFetchedGroqModels(activeId){
  const box=$('groqModelsBox');if(!box)return;
  if(!_fetchedGroqModels.length){box.innerHTML='';return}
  box.innerHTML=`<div class="ai-models-panel">
    <div class="ai-models-head">
      <span>🚀 موديلات Groq المتاحة (${_fetchedGroqModels.length} — اضغط للاختيار)</span>
      <button type="button" class="pill-btn" onclick="$('groqModelsBox').innerHTML=''">إخفاء ✕</button>
    </div>
    <div class="ai-models-grid">${_fetchedGroqModels.map((m,idx)=>`
      <button type="button" class="ai-model-chip${m.id===activeId?' active':''}" onclick="pickFetchedGroqModel(${idx})">
        <b>${esc(m.id)}</b>
        <code>${esc(m.owner||'Groq')}</code>
      </button>`).join('')}
    </div>
  </div>`;
}
async function fetchAvailableAiModels(){
  const btn=$('aiFetchModelsBtn');
  if(btn){btn.disabled=true;btn.textContent='⏳ جاري الجلب...'}
  try{
    const j=await api('aimodels',{key:$('aiKeyInput')?$('aiKeyInput').value.trim():''});
    _fetchedAiModels=Array.isArray(j.models)?j.models:[];
    const sel=$('aiModelSel');
    if(sel&&_fetchedAiModels.length){
      const curSel=sel.value==='custom'?$('aiCustomModel').value.trim():sel.value;
      const liveOpts=_fetchedAiModels.map(m=>`<option value="${esc(m.id)}">${esc(m.name)} (${esc(m.id)})</option>`).join('');
      const fallbackOpts=DEFAULT_AI_MODELS.filter(d=>!_fetchedAiModels.some(m=>m.id===d.id)).map(d=>`<option value="${esc(d.id)}">${esc(d.label)}</option>`).join('');
      sel.innerHTML=`<optgroup label="✨ المتاحة على مفتاح Gemini">${liveOpts}</optgroup>`+(fallbackOpts?`<optgroup label="خيارات شائعة">${fallbackOpts}</optgroup>`:'')+`<option value="custom">✏️ اسم موديل Gemini مخصص...</option>`;
      selectModelIn('aiModelSel','aiCustomModel',curSel||j.current||_fetchedAiModels[0].id);
    }
    const nowActive=sel?(sel.value==='custom'?$('aiCustomModel').value.trim():sel.value):(j.current||'');
    renderFetchedAiModels(nowActive);
    toast(j.msg||('تم جلب '+_fetchedAiModels.length+' موديل ✅'));
  }catch(e){toast(e.message||'تعذر جلب موديلات Gemini',1)}
  finally{if(btn){btn.disabled=false;btn.textContent='🔄 جلب موديلات Gemini المتاحة'}}
}
async function fetchAvailableGroqModels(){
  const btn=$('groqFetchModelsBtn');
  if(btn){btn.disabled=true;btn.textContent='⏳ جاري الجلب...'}
  try{
    const j=await api('groqmodels',{key:$('groqKeyInput')?$('groqKeyInput').value.trim():''});
    _fetchedGroqModels=Array.isArray(j.models)?j.models:[];
    const sel=$('groqModelSel');
    if(sel&&_fetchedGroqModels.length){
      const curSel=sel.value==='custom'?$('groqCustomModel').value.trim():sel.value;
      const liveOpts=_fetchedGroqModels.map(m=>`<option value="${esc(m.id)}">${esc(m.id)}</option>`).join('');
      sel.innerHTML=`<optgroup label="🚀 المتاحة على مفتاح Groq">${liveOpts}</optgroup><option value="custom">✏️ اسم موديل Groq مخصص...</option>`;
      selectModelIn('groqModelSel','groqCustomModel',curSel||j.current||_fetchedGroqModels[0].id);
    }
    const nowActive=sel?(sel.value==='custom'?$('groqCustomModel').value.trim():sel.value):(j.current||'');
    renderFetchedGroqModels(nowActive);
    toast(j.msg||('تم جلب '+_fetchedGroqModels.length+' موديل من Groq ✅'));
  }catch(e){toast(e.message||'تعذر جلب موديلات Groq',1)}
  finally{if(btn){btn.disabled=false;btn.textContent='🔄 جلب موديلات Groq المتاحة'}}
}
function pickFetchedAiModel(idx){
  const m=_fetchedAiModels[idx];if(!m)return;
  selectModelIn('aiModelSel','aiCustomModel',m.id);
  renderFetchedAiModels(m.id);
  toast('تم اختيار '+m.id+' — اضغط «💾 حفظ كل إعدادات الذكاء الاصطناعي»');
}
function pickFetchedGroqModel(idx){
  const m=_fetchedGroqModels[idx];if(!m)return;
  selectModelIn('groqModelSel','groqCustomModel',m.id);
  renderFetchedGroqModels(m.id);
  toast('تم اختيار '+m.id+' — اضغط «💾 حفظ كل إعدادات الذكاء الاصطناعي»');
}
async function aiSave(){
  const sel=$('aiModelSel').value;
  const model=sel==='custom'?$('aiCustomModel').value.trim():sel;
  const gsel=$('groqModelSel').value;
  const groqModel=gsel==='custom'?$('groqCustomModel').value.trim():gsel;
  const res=await act('aiset',{
    key:$('aiKeyInput').value.trim(),
    model,
    fallbacks:$('aiFallbacksInput')?$('aiFallbacksInput').value.trim():'',
    groqKey:$('groqKeyInput')?$('groqKeyInput').value.trim():'',
    groqModel,
    groqFallbacks:$('groqFallbacksInput')?$('groqFallbacksInput').value.trim():'',
    route:$('aiRouteSel')?$('aiRouteSel').value:'smart',
    dailyLimit:+$('aiDailyLimit').value||200
  });
  if(res){
    $('aiKeyInput').value='';
    if($('groqKeyInput'))$('groqKeyInput').value='';
    loadAiCfg();
  }
}
async function aiClearKey(){
  if(await askConfirm('حذف مفتاح Gemini API؟ (سيستمر Groq في العمل للنصوص لو مفعّل)')){
    if(await act('aiset',{clearKey:true})){_fetchedAiModels=[];if($('aiModelsBox'))$('aiModelsBox').innerHTML='';loadAiCfg()}
  }
}
async function groqClearKey(){
  if(await askConfirm('حذف مفتاح Groq API؟ (سيستمر Gemini في العمل لو مفعّل)')){
    if(await act('aiset',{clearGroqKey:true})){_fetchedGroqModels=[];if($('groqModelsBox'))$('groqModelsBox').innerHTML='';loadAiCfg()}
  }
}
async function aiTest(){
  const btn=$('aiTestBtn');
  if(btn){btn.disabled=true;btn.textContent='⏳ جاري فحص المحركات...'}
  try{
    const j=await api('aitest');
    toast(j.msg||'متصل بنجاح ✅');
    loadAiCfg();
  }catch(e){toast(e.message||'فشل الاتصال',1)}
  finally{if(btn){btn.disabled=false;btn.textContent='⚡ تجربة الاتصال (الكل)'}}
}
async function suggestTagsWithAi(){
  const title=$('addTitle').value.trim(),subject=$('addSubject').value.trim();
  if(!title)return toast('اكتب عنوان الملف الأول عشان الـ AI يقترحلك الوسوم والتصنيف',1);
  const btn=$('aiTagBtn');
  if(btn){btn.disabled=true;btn.textContent='⏳ بيقترح...'}
  try{
    const j=await api('aitags',{title,subject});
    if(j.tags)$('addTags').value=j.tags;
    if(j.type&&TYPES.includes(j.type)){$('addType').value=j.type;$('addType').dispatchEvent(new Event('change'))}
    if(j.week&&WEEKS.includes(j.week))$('addWeek').value=j.week;
    toast('تم اقتراح الوسوم والتصنيف بالذكاء الاصطناعي ✨');
  }catch(e){toast(e.message||'خطأ',1)}
  finally{if(btn){btn.disabled=false;btn.textContent='✨ اقتراح وسوم وتصنيف بالـ AI'}}
}
