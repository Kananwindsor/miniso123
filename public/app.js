/* MINISO Inspection App - Server-backed version */
const CATS=[
{id:"safety",name:"Safety Management",color:"#E63946",items:[
{no:1,t:"Cash register: petty cash/daily sales/pending payment/counterfeit/change sufficient",c:"Petty cash insufficient -2pts; short/over -2pts; pending payment -5pts",s:3},
{no:2,t:"CCTV spot-check: opening & closing with 2+ staff; safe used correctly",c:"Procedure not followed -2pts; safe misused -2pts",s:2},
{no:3,t:"Cashiers use own accounts; resigned staff deactivated; manager account for discounts only",c:"Any non-compliance -2pts",s:2},
{no:4,t:"Designated items have security tags; security gate on",c:"Missing tag -1pt; gate off -1pt",s:2},
{no:5,t:"Licences/insurance/pest control/product certificates available immediately",c:"Unable to provide without reason -2pts",s:2},
{no:6,t:"Store manager reviews CCTV 5+ min daily; record provided",c:"Not done as required -2pts",s:2}]},
{id:"image",name:"Store Image",color:"#7C4DFF",items:[
{no:7,t:"Maintenance issues reported; maintenance request form available",c:"Issue not reported -2pts",s:2},
{no:8,t:"Cash counter/back cabinet free of clutter; cabinet closed; drawers tidy",c:"Each issue -1pt up to 2pts",s:2},
{no:9,t:"Cash counter meets standard; closed sign correct; cross-sell display proper",c:"Each non-compliance -1pt",s:2},
{no:10,t:"No damaged display props; POP/materials meet standards",c:"No proof provided -1pt",s:2},
{no:11,t:"Logo and lights fully on; no large-scale rearrangement or carton stacking",c:"Each issue -1pt",s:2},
{no:12,t:"TV/LCD/lightbox working; A/C appropriate; videos and music comply",c:"Each issue -1pt",s:2},
{no:13,t:"All end-shelves have end-shelf POP; POP price is the lowest",c:"Each issue -1pt",s:2},
{no:14,t:"All products accurately priced; price tag placement correct",c:"Each issue -1pt",s:2}]},
{id:"report",name:"Report Management",color:"#3574E2",items:[
{no:15,t:"Cash management forms accurate: revolving fund/FX/deposit/gift card log",c:"Each form not updated -1pt",s:2},
{no:16,t:"POS: transfer/receipt/inventory adjustment confirmed within 24 hrs",c:"Each incomplete item -1pt",s:2},
{no:17,t:"Meeting log/leave register updated daily; training materials filed",c:"No same-day update -1pt; unregistered departure -1pt",s:2},
{no:18,t:"Daily settlement completed before store close",c:"Not done -2pts",s:2}]},
{id:"stock",name:"Stock Management",color:"#F4A10A",items:[
{no:19,t:"Display materials categorised; props used on floor; damaged props reported",c:"Not categorised -1pt; disorganised -1pt; unused props in stockroom -1pt",s:2},
{no:20,t:"Products classified (damaged/FI/testers); followed up and cleared promptly",c:"Mixed storage -1pt each",s:2},
{no:21,t:"Stockroom clean and tidy; CCTV unobstructed",c:"Poor hygiene -1pt; personal bag outside -1pt; CCTV blocked -1pt",s:2},
{no:22,t:"Products stored safely; heavy items below light; no overstocking while shelves empty",c:"Safety issue -1pt; empty shelves/overstock -1pt",s:2}]},
{id:"hygiene",name:"Hygiene Management",color:"#0CB8A8",items:[
{no:23,t:"Products, shelves, floor and shelf bases clean; no dust or solid waste",c:"Each issue -1pt up to 3pts",s:3},
{no:24,t:"Windows, mirrors, display tools and baskets free of fingerprints, stains and dust",c:"Each issue -1pt up to 3pts",s:3}]},
{id:"disp1",name:"Display Principles (Basic)",color:"#E91E8C",items:[
{no:25,t:"Replenishment and maintenance timely; FIFO observed",c:"Each issue -1pt",s:2},
{no:26,t:"Products accessible and vertically displayed; fragile items have safety barriers",c:"Each issue -1pt",s:2},
{no:27,t:"Products face-up; no empty hooks or empty shelves",c:"Upside-down -1pt; 3+ empty hooks or >50% empty shelf -1pt",s:2},
{no:28,t:"Attention to display detail (colour/size/series); maximum styles displayed",c:"Each unreasonable display -1pt up to 4pts",s:4}]},
{id:"disp2",name:"Display Principles (VM)",color:"#E91E8C",items:[
{no:29,t:"Specified display executed: end-shelf/seasonal/hero/VM guidelines",c:"Partially executed -1pt; not executed -2pts",s:2},
{no:30,t:"Special fixtures (promo rack/jewellery/umbrella/nail polish) displayed correctly",c:"Each issue -1pt",s:2},
{no:31,t:"Latest display category guidelines followed; IP series grouped together",c:"Each issue -1pt",s:2},
{no:32,t:"Window display: 2+ Nordic shelves, same category, full and rich",c:"Each issue -1pt",s:2}]},
{id:"product",name:"Product Management",color:"#1B9E6E",items:[
{no:33,t:"No unsellable products (expired/damaged/recalled) on shop floor",c:"Each issue -1pt",s:2},
{no:34,t:"Monthly TOP product list, store layout map and A3 report updated",c:"Each issue -1pt up to 3pts",s:3},
{no:35,t:"TOP 100 fulfilment rate 85%+; supply planner contacted if below",c:"Resolved >1 week after contact -1pt; no contact -2pts",s:2},
{no:36,t:"Testers clean with tester code and label; tester display standards observed",c:"Each issue -1pt up to 3pts",s:3},
{no:37,t:"No OOS at cash counter cross-sell/Level A&B end-shelves/TOP 10",c:"Each issue -1pt up to 3pts",s:3}]},
{id:"staff",name:"Staff Management",color:"#3574E2",items:[
{no:38,t:"Staff dress code compliant (uniform/blue jeans/white shoes); grooming met",c:"Each non-compliant staff -1pt",s:2},
{no:39,t:"Staff on schedule; manpower balanced during breaks",c:"Each non-compliant staff -1pt",s:2},
{no:40,t:"Cashier procedure standard; no customer waiting >30 sec without cashier",c:"Non-compliance -2pts",s:2},
{no:41,t:"Staff posture/customer guidance correct; no leaning or phone use",c:"Each non-compliant staff -1pt",s:2},
{no:42,t:"Greet customers with a smile; no foreign languages on shop floor",c:"Each non-compliant staff -1pt",s:2}]},
{id:"notice",name:"Announcements",color:"#7C4DFF",items:[
{no:43,t:"All staff aware of announcements and can understand and implement them",c:"Each unaware staff -2pts up to 4pts",s:4},
{no:44,t:"Staff familiar with promotions; cashiers deliver promotion script and cross-sell",c:"Unaware of promotion -1pt; no cross-sell -1pt",s:2},
{no:45,t:"Issues from previous inspection have been resolved",c:"Any unresolved issue -2pts",s:2}]}
];

let stores=[],records=[],fixes=[],notices=[],auditLog=[],users=[];
let iState={},currentUser=null,currentRole='inspector';
let editingRecId=null,editingFixId=null,editingNoticeId=null,editingStoreId=null;
let evtSource=null,lang=localStorage.getItem('miniso_lang')||'en';
const PT={dash:'Dashboard',inspect:'New Inspection',records:'Inspection Records',report:'Monthly Report',fix:'Corrective Actions',stores:'Store Management',notice:'Announcements',users:'Account Management',audit:'Audit Trail'};
const ROLE_MAP={headquarters:'admin',regional:'rm',inspector:'sup',store_manager:'sup'};

/* ── API helper ─────────────────────────────────────── */
async function api(path,opts={}){
  const r=await fetch(path,{headers:{"Content-Type":"application/json",...(opts.headers||{})},...opts});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.error||'Request failed');
  return d;
}

/* ── Auth ────────────────────────────────────────────── */
async function doLogin(){
  document.getElementById('login-msg').textContent='';
  try{
    const d=await api('/api/login',{method:'POST',body:JSON.stringify({username:document.getElementById('l-user').value,password:document.getElementById('l-pass').value})});
    currentUser=d.user;currentRole=ROLE_MAP[d.user.role]||'sup';
    document.getElementById('login-overlay').style.display='none';
    document.getElementById('app-shell').style.display='flex';
    document.getElementById('user-chip').textContent=d.user.name+' · '+(d.user.role==='headquarters'?'HQ Admin':d.user.role==='regional'?'Area Mgr':d.user.role==='inspector'?'Inspector':'Store Mgr');
    applyRole();
    await loadData();
    connectSSE();
  }catch(e){document.getElementById('login-msg').textContent=e.message}
}
async function doLogout(){
  try{await api('/api/logout',{method:'POST',body:'{}'})}catch{}
  if(evtSource)evtSource.close();
  location.reload();
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&document.getElementById('login-overlay').style.display!=='none')doLogin()});

/* ── SSE real-time sync ─────────────────────────────── */
function connectSSE(){
  if(evtSource)evtSource.close();
  evtSource=new EventSource('/api/events');
  evtSource.addEventListener('refresh',()=>loadData());
  evtSource.onopen=()=>{const d=document.getElementById('sync-dot');if(d){d.className='sync-dot on'}};
  evtSource.onerror=()=>{const d=document.getElementById('sync-dot');if(d){d.className='sync-dot off'};evtSource.close();setTimeout(connectSSE,3000)};
}

/* ── Data loading ───────────────────────────────────── */
async function loadData(){
  try{
    const d=await api('/api/data');
    stores=d.stores||[];records=d.records||[];fixes=d.fixes||[];notices=d.notices||[];auditLog=d.audit||[];users=d.users||[];
    currentUser=d.user;currentRole=ROLE_MAP[d.user.role]||'sup';
    initSelects();populateMonths();renderDash();
    const activePage=document.querySelector('.page.active');
    if(activePage){const id=activePage.id.replace('page-','');({dash:renderDash,records:renderRec,report:renderReport,fix:renderFix,stores:renderStores,notice:renderNotice,users:renderUsers,audit:renderAudit})[id]?.()}
  }catch(e){console.error('loadData',e)}
}

/* ── i18n ────────────────────────────────────────────── */
function toggleLang(){lang=lang==='en'?'zh':'en';localStorage.setItem('miniso_lang',lang);document.getElementById('lang-label').textContent=lang==='en'?'中文':'English';toast(lang==='en'?'Switched to English':'已切换到中文','s')}

/* ── Permissions ─────────────────────────────────────── */
function applyRole(){
  const isAdmin=currentRole==='admin';const isRM=currentRole==='rm';const ok=isAdmin||isRM;
  const adminSec=document.getElementById('admin-sec');
  if(adminSec)adminSec.style.display=currentUser?.role==='headquarters'?'block':'none';
  const fixAdd=document.getElementById('fix-admin-add');if(fixAdd)fixAdd.style.display=ok?'block':'none';
  const noticeAdd=document.getElementById('notice-add-card');if(noticeAdd)noticeAdd.style.display=ok?'block':'none';
}

/* ── Navigation ──────────────────────────────────────── */
function nav(p){
  document.querySelectorAll('.page').forEach(el=>el.classList.remove('active'));
  document.querySelectorAll('.ni').forEach(el=>el.classList.remove('active'));
  const pg=document.getElementById('page-'+p);if(pg)pg.classList.add('active');
  const items=document.querySelectorAll('.ni');
  const idx={dash:0,inspect:1,records:2,report:3,fix:4,stores:5,notice:6,users:7,audit:8}[p];
  if(items[idx])items[idx].classList.add('active');
  document.getElementById('tb-t').textContent=PT[p]||'';
  closePanels();
  ({dash:renderDash,inspect:()=>{},records:renderRec,report:renderReport,fix:renderFix,stores:renderStores,notice:renderNotice,users:renderUsers,audit:renderAudit})[p]?.();
}
function closePanels(){['rec-edit-panel','fix-edit-panel','store-edit-panel','notice-edit-panel','add-store-panel'].forEach(id=>{const el=document.getElementById(id);if(el)el.classList.remove('show')});['rec-detail-panel','store-detail-panel'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='none'})}

/* ── Selects ─────────────────────────────────────────── */
function initSelects(){
  const opts=stores.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
  ['s-store','f-store','fix-store'].forEach(id=>{const el=document.getElementById(id);if(!el)return;el.innerHTML=(id==='f-store'?'<option value="">All Stores</option>':'')+opts});
  const fixCat=document.getElementById('fix-cat');if(fixCat)fixCat.innerHTML='<option value="">-- Select Category --</option>'+CATS.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  const dists=[...new Set(stores.map(s=>s.dist))].sort();
  const distEl=document.getElementById('st-dist');if(distEl)distEl.innerHTML='<option value="">All Districts</option>'+dists.map(d=>`<option>${d}</option>`).join('');
}
function populateMonths(){const months=[...new Set(records.map(r=>r.month))].sort().reverse();const now=new Date().toISOString().substring(0,7);if(!months.includes(now))months.unshift(now);['f-month','r-month'].forEach(id=>{const el=document.getElementById(id);if(!el)return;el.innerHTML=(id==='f-month'?'<option value="">All Months</option>':'')+months.map(m=>`<option value="${m}">${m}</option>`).join('')})}

/* ── Inspection form ─────────────────────────────────── */
function buildInspectForm(){
  let h='';
  CATS.forEach(cat=>{
    const tot=cat.items.reduce((s,i)=>s+i.s,0);
    h+=`<div class="card" style="margin-bottom:10px"><div class="csh" onclick="toggleSec('sec-${cat.id}')"><div class="cst"><span style="width:9px;height:9px;border-radius:50%;background:${cat.color};display:inline-block;flex-shrink:0"></span>${cat.name}</div><div style="display:flex;align-items:center;gap:9px"><span class="cssc" id="cs-${cat.id}">0/${tot}pts</span><i class="ti ti-chevron-down" style="font-size:13px;color:var(--text3)"></i></div></div><div id="sec-${cat.id}">`;
    cat.items.forEach(item=>{h+=`<div class="ci2"><div class="cih"><div class="cino">${item.no}</div><div style="flex:1"><div class="citi">${item.t}</div><div class="cihi">${item.c}</div><div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap"><button class="ccb" id="rp-${item.no}" onclick="setR(${item.no},'pass','${cat.id}')"><i class="ti ti-check"></i> Pass</button><button class="ccb" id="rf-${item.no}" onclick="setR(${item.no},'fail','${cat.id}')"><i class="ti ti-x"></i> Fail</button><button class="ccb" id="rn-${item.no}" onclick="setR(${item.no},'na','${cat.id}')">N/A</button><span class="cpts">${item.s}pts</span></div></div></div><div class="cdet" id="cd-${item.no}"><div class="fg" style="margin-bottom:7px"><label class="fl">Remarks</label><textarea rows="2" id="cn-${item.no}" class="fc" placeholder="Describe the issue..."></textarea></div></div></div>`});
    h+='</div></div>';
  });
  document.getElementById('inspect-body').innerHTML=h;
  iState={};updateLive();
}
function toggleSec(id){const el=document.getElementById(id);if(el)el.style.display=el.style.display==='none'?'':'none'}
function setR(no,result,catId){
  iState[no]={result,catId};
  ['p','f','n'].forEach(r=>{const b=document.getElementById(`r${r}-${no}`);if(b)b.className='ccb'+(r==='p'&&result==='pass'?' pass':r==='f'&&result==='fail'?' fail':r==='n'&&result==='na'?' na':'')});
  const det=document.getElementById('cd-'+no);if(det)det.className='cdet'+(result==='fail'?' show':'');
  updCS(catId);updateLive();
}
function updCS(catId){const cat=CATS.find(c=>c.id===catId);if(!cat)return;let e=0,t=0;cat.items.forEach(i=>{const s=iState[i.no];if(!s||s.result==='na')return;t+=i.s;if(s.result==='pass')e+=i.s});const el=document.getElementById('cs-'+catId);if(el)el.textContent=`${e}/${t}pts`}
function calcScore(){let e=0,t=0;CATS.forEach(cat=>cat.items.forEach(i=>{const s=iState[i.no];if(!s||s.result==='na')return;t+=i.s;if(s.result==='pass')e+=i.s}));return t>0?Math.round(e/t*100):0}
function updateLive(){document.getElementById('live-score').textContent=calcScore()}

async function submitInsp(){
  const sid=document.getElementById('s-store').value,date=document.getElementById('s-date').value;
  if(!sid){toast('Please select a store','e');return}if(!date){toast('Please select a date','e');return}
  const store=stores.find(s=>s.id===sid),score=calcScore();
  const catScores={};CATS.forEach(cat=>{let e=0,t=0;cat.items.forEach(i=>{const s=iState[i.no];if(!s||s.result==='na')return;t+=i.s;if(s.result==='pass')e+=i.s});catScores[cat.id]=t>0?Math.round(e/t*100):null});
  const failItems=[];CATS.forEach(cat=>cat.items.forEach(i=>{const s=iState[i.no];if(s&&s.result==='fail')failItems.push({no:i.no,title:i.t,cat:cat.name,catId:cat.id,note:document.getElementById('cn-'+i.no)?.value||''})}));
  const rec={storeId:sid,storeName:store.name,storeArea:store.area,storeDist:store.dist,storeLevel:store.lv,date,type:document.getElementById('s-type').value,inspector:document.getElementById('s-insp').value||currentUser?.name||'',arrival:document.getElementById('s-arr').value,departure:document.getElementById('s-dep').value,score,catScores,failItems,issues:document.getElementById('s-issues').value,actions:document.getElementById('s-actions').value,month:date.substring(0,7)};
  await api('/api/records',{method:'POST',body:JSON.stringify(rec)});
  if(failItems.length&&confirm(`${failItems.length} failed item(s). Auto-create corrective action tasks?`)){
    for(const f of failItems)await api('/api/fixes',{method:'POST',body:JSON.stringify({storeId:sid,storeName:store.name,catId:f.catId,catName:f.cat,desc:f.title+(f.note?': '+f.note:''),prio:'mid',status:'pending',due:'',inspector:rec.inspector})});
  }
  toast('Submitted! Score: '+score,'s');await loadData();resetInsp();nav('records');
}
function resetInsp(){document.getElementById('s-store').value='';document.getElementById('s-date').value=new Date().toISOString().substring(0,10);['s-insp','s-arr','s-dep','s-issues','s-actions'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=''});buildInspectForm()}

/* ── Score helpers ───────────────────────────────────── */
function sb2(s){if(s>=90)return`<span class="badge bg"><i class="ti ti-star-filled"></i>Excellent ${s}</span>`;if(s>=80)return`<span class="badge bb">Good ${s}</span>`;if(s>=70)return`<span class="badge ba">Pass ${s}</span>`;return`<span class="badge br"><i class="ti ti-alert-circle"></i>Fail ${s}</span>`}
function sc(s){return s>=90?'var(--green)':s>=70?'var(--amber)':'var(--red)'}
function pfc(s){return s>=90?'pg':s>=70?'pa':'pr'}

/* ── Dashboard ───────────────────────────────────────── */
function renderDash(){
  const now=new Date().toISOString().substring(0,7);const mr=records.filter(r=>r.month===now);
  document.getElementById('d-total').textContent=stores.length;
  document.getElementById('d-count').textContent=mr.length;
  document.getElementById('d-fix').textContent=fixes.filter(f=>f.status==='pending').length;
  if(mr.length){const avg=Math.round(mr.reduce((s,r)=>s+r.score,0)/mr.length);const el=document.getElementById('d-avg');el.textContent=avg;el.style.color=sc(avg)}else document.getElementById('d-avg').textContent='—';
  const ranked=[...mr].sort((a,b)=>b.score-a.score).slice(0,8);
  document.getElementById('d-rank').innerHTML=ranked.length?ranked.map((r,i)=>`<div class="rr"><div class="rn ${i<3?'top':''}">${i+1}</div><div class="rna">${r.storeName}</div><div class="rsb"><div class="pb"><div class="pf ${pfc(r.score)}" style="width:${r.score}%"></div></div></div><div class="rsc" style="color:${sc(r.score)}">${r.score}</div></div>`).join(''):'<div class="es"><i class="ti ti-clipboard-off"></i><p>No records this month</p></div>';
  document.getElementById('d-cats').innerHTML=records.length?CATS.map(cat=>{const vals=records.map(r=>r.catScores?.[cat.id]).filter(v=>v!=null);const avg=vals.length?Math.round(vals.reduce((s,v)=>s+v,0)/vals.length):null;return`<div style="display:flex;align-items:center;gap:9px;margin-bottom:9px"><span style="font-size:11px;font-weight:600;color:var(--text2);width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${cat.name}</span><div style="flex:1"><div class="pb"><div class="pf" style="width:${avg||0}%;background:${cat.color}"></div></div></div><span style="font-size:11.5px;font-weight:700;width:30px;text-align:right;font-family:'DM Mono',monospace">${avg!=null?avg+'%':'—'}</span></div>`}).join(''):'<div class="es"><i class="ti ti-chart-bar"></i><p>No data yet</p></div>';
  const allFail={};records.forEach(r=>r.failItems?.forEach(f=>{allFail[f.title]=(allFail[f.title]||0)+1}));const top=Object.entries(allFail).sort((a,b)=>b[1]-a[1]).slice(0,10);
  document.getElementById('d-issues').innerHTML=top.length?`<div style="display:flex;flex-wrap:wrap;gap:5px">${top.map(([t,c])=>`<span class="badge ${c>=3?'br':'ba'}">${t.substring(0,24)}... x${c}</span>`).join('')}</div>`:'<div class="es"><i class="ti ti-checks"></i><p>No issues</p></div>';
}

/* ── Records ─────────────────────────────────────────── */
function renderRec(){
  const fs=document.getElementById('f-store')?.value,fa=document.getElementById('f-area')?.value,fm=document.getElementById('f-month')?.value,ft=document.getElementById('f-type')?.value,fsc=document.getElementById('f-score')?.value;
  let recs=[...records].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  if(fs)recs=recs.filter(r=>r.storeId===fs);if(fa)recs=recs.filter(r=>r.storeArea===fa);if(fm)recs=recs.filter(r=>r.month===fm);if(ft)recs=recs.filter(r=>r.type===ft);
  if(fsc!==undefined&&fsc!==''){const v=parseInt(fsc);recs=recs.filter(r=>v===90?r.score>=90:v===80?r.score>=80&&r.score<90:v===70?r.score>=70&&r.score<80:r.score<70)}
  const tb=document.getElementById('rec-body');
  if(!recs.length){tb.innerHTML='<tr><td colspan="8"><div class="es"><i class="ti ti-clipboard-off"></i><p>No records</p></div></td></tr>';return}
  const canEdit=currentRole==='admin'||currentRole==='rm';
  tb.innerHTML=recs.map(r=>`<tr><td><div style="font-weight:700;font-size:12.5px">${r.storeName||''}</div><div style="font-size:11px;color:var(--text3)">${r.storeArea||''} · L${r.storeLevel||''}</div></td><td><span class="badge bx">${r.storeArea||''}</span></td><td style="font-family:'DM Mono',monospace;font-size:12px">${r.date||''}</td><td><span class="badge ${r.type==='Routine'?'bt':r.type==='Special'?'bp':'br'}">${r.type||''}</span></td><td style="font-size:12px">${r.inspector||'—'}</td><td>${sb2(r.score)}</td><td><span style="font-weight:700;color:${r.failItems?.length?'var(--red)':'var(--text3)'}">${r.failItems?.length||0}</span></td><td style="white-space:nowrap"><button class="btn bo bxs" onclick="viewRecDetail('${r.id}')" style="margin-right:3px"><i class="ti ti-eye"></i></button>${canEdit?`<button class="btn bw bxs" onclick="openEditRec('${r.id}')"><i class="ti ti-edit"></i></button>`:''}</td></tr>`).join('');
}
function viewRecDetail(id){
  closePanels();const r=records.find(x=>x.id===id);if(!r)return;
  const catRows=CATS.map(cat=>{const v=r.catScores?.[cat.id];return`<tr><td style="font-size:12px;color:var(--text2);padding:6px 8px">${cat.name}</td><td style="font-size:12px;font-family:'DM Mono',monospace;padding:6px 8px">${v!=null?v+'%':'N/A'}</td><td style="width:100px;padding:6px 8px">${v!=null?`<div class="pb"><div class="pf ${pfc(v)}" style="width:${v}%"></div></div>`:''}</td></tr>`}).join('');
  const fH=r.failItems?.length?r.failItems.map(f=>`<div style="padding:5px 0;border-bottom:1px solid var(--border);font-size:12px"><span class="badge br" style="margin-right:5px">${f.cat}</span>${f.title}${f.note?`<div style="color:var(--text3);margin-top:2px">${f.note}</div>`:''}</div>`).join(''):'<span style="font-size:12px;color:var(--text3)">No failed items</span>';
  document.getElementById('rec-detail-title').textContent=(r.storeName||'')+' — '+r.date;
  document.getElementById('rec-detail-body').innerHTML=`<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:11px">${sb2(r.score)}<span class="badge bx">${r.type}</span><span class="badge bx">Inspector: ${r.inspector||'—'}</span></div><div class="div"></div><div style="font-size:12px;font-weight:700;margin-bottom:7px">Score by Category</div><table style="width:100%">${catRows}</table><div class="div"></div><div style="font-size:12px;font-weight:700;margin-bottom:7px">Failed Items (${r.failItems?.length||0})</div>${fH}${r.issues?`<div class="div"></div><div style="font-size:12px;font-weight:700;margin-bottom:3px">Main Issues</div><div style="font-size:12px;color:var(--text2)">${r.issues}</div>`:''}${r.actions?`<div class="div"></div><div style="font-size:12px;font-weight:700;margin-bottom:3px">Actions</div><div style="font-size:12px;color:var(--text2)">${r.actions}</div>`:''}`;
  const panel=document.getElementById('rec-detail-panel');panel.style.display='block';panel.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function openEditRec(id){closePanels();const r=records.find(x=>x.id===id);if(!r)return;editingRecId=id;document.getElementById('er-date').value=r.date;document.getElementById('er-type').value=r.type;document.getElementById('er-insp').value=r.inspector||'';document.getElementById('er-score').value=r.score;document.getElementById('er-issues').value=r.issues||'';document.getElementById('er-actions').value=r.actions||'';document.getElementById('rec-edit-label').textContent='Edit: '+r.storeName;const panel=document.getElementById('rec-edit-panel');panel.classList.add('show');panel.scrollIntoView({behavior:'smooth',block:'nearest'})}
async function saveRec(){const r=records.find(x=>x.id===editingRecId);if(!r)return;await api(`/api/records/${editingRecId}`,{method:'PUT',body:JSON.stringify({date:document.getElementById('er-date').value,type:document.getElementById('er-type').value,inspector:document.getElementById('er-insp').value,score:parseInt(document.getElementById('er-score').value)||r.score,issues:document.getElementById('er-issues').value,actions:document.getElementById('er-actions').value,month:(document.getElementById('er-date').value||'').substring(0,7)})});await loadData();toast('Updated','s');document.getElementById('rec-edit-panel').classList.remove('show')}
async function deleteRec(){if(!confirm('Delete this record?'))return;await api(`/api/records/${editingRecId}`,{method:'DELETE'});await loadData();toast('Deleted','s');document.getElementById('rec-edit-panel').classList.remove('show')}
function exportCSV(){const h=['Store','Region','Level','Date','Type','Inspector','Score','Failed Items','Issues','Actions'];const rows=records.map(r=>[r.storeName,r.storeArea,r.storeLevel,r.date,r.type,r.inspector||'',r.score,r.failItems?.length||0,r.issues||'',r.actions||'']);const csv=[h,...rows].map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=`inspection_${new Date().toISOString().substring(0,10)}.csv`;a.click();toast('CSV downloaded','s')}

/* ── Report ──────────────────────────────────────────── */
function renderReport(){
  const m=document.getElementById('r-month')?.value,a=document.getElementById('r-area')?.value;const el=document.getElementById('rpt-body');
  if(!m){el.innerHTML='<div class="card"><div class="es"><i class="ti ti-calendar"></i><p>Select a month</p></div></div>';return}
  let recs=records.filter(r=>r.month===m);if(a)recs=recs.filter(r=>r.storeArea===a);
  if(!recs.length){el.innerHTML='<div class="card"><div class="es"><i class="ti ti-clipboard-off"></i><p>No records</p></div></div>';return}
  const avg=Math.round(recs.reduce((s,r)=>s+r.score,0)/recs.length);const ranked=[...recs].sort((a,b)=>b.score-a.score);
  const catAvgs=CATS.map(cat=>{const vals=recs.map(r=>r.catScores?.[cat.id]).filter(v=>v!=null);return{name:cat.name,color:cat.color,avg:vals.length?Math.round(vals.reduce((s,v)=>s+v,0)/vals.length):null}});
  const allFail={};recs.forEach(r=>r.failItems?.forEach(f=>{allFail[f.title]=(allFail[f.title]||0)+1}));const topIssues=Object.entries(allFail).sort((a,b)=>b[1]-a[1]).slice(0,8);
  el.innerHTML=`<div class="card"><div class="ch"><div class="ct"><div class="ci" style="background:var(--purple-lt);color:var(--purple)"><i class="ti ti-file-analytics"></i></div>${m} Monthly Report ${a?`<span class='badge bx' style='margin-left:7px'>${a}</span>`:''}</div></div><div class="rss"><div class="rs2"><div class="rs2v">${recs.length}</div><div class="rs2l">Stores Inspected</div></div><div class="rs2"><div class="rs2v" style="color:${sc(avg)}">${avg}</div><div class="rs2l">Monthly Average</div></div><div class="rs2"><div class="rs2v" style="color:var(--green)">${recs.filter(r=>r.score>=90).length}</div><div class="rs2l">Excellent (≥90)</div></div><div class="rs2"><div class="rs2v" style="color:var(--red)">${recs.filter(r=>r.score<70).length}</div><div class="rs2l">Fail (<70)</div></div></div></div><div class="g2"><div class="card" style="margin-bottom:0"><div class="ch"><div class="ct"><div class="ci" style="background:var(--amber-lt);color:var(--amber)"><i class="ti ti-trophy"></i></div>Rankings</div></div>${ranked.map((r,i)=>`<div class="rr"><div class="rn ${i<3?'top':''}">${i+1}</div><div class="rna">${r.storeName}</div><div class="rsb"><div class="pb"><div class="pf ${pfc(r.score)}" style="width:${r.score}%"></div></div></div><div class="rsc" style="color:${sc(r.score)}">${r.score}</div></div>`).join('')}</div><div><div class="card" style="margin-bottom:14px"><div class="ch"><div class="ct"><div class="ci" style="background:var(--blue-lt);color:var(--blue)"><i class="ti ti-chart-bar"></i></div>Category Scores</div></div>${catAvgs.map(c=>`<div style="display:flex;align-items:center;gap:9px;margin-bottom:9px"><span style="font-size:11px;font-weight:600;color:var(--text2);width:105px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.name}</span><div style="flex:1"><div class="pb"><div class="pf" style="width:${c.avg||0}%;background:${c.color}"></div></div></div><span style="font-size:11.5px;font-weight:700;width:32px;text-align:right;font-family:'DM Mono',monospace">${c.avg!=null?c.avg+'%':'—'}</span></div>`).join('')}</div><div class="card" style="margin-bottom:0"><div class="ch"><div class="ct"><div class="ci" style="background:var(--red-lt);color:var(--red)"><i class="ti ti-flame"></i></div>Top Issues</div></div>${topIssues.length?topIssues.map(([t,c])=>`<div style="display:flex;align-items:center;gap:7px;padding:6px 0;border-bottom:1px solid var(--border)"><span style="font-size:11.5px;flex:1;color:var(--text2)">${t.substring(0,36)}...</span><span class="badge ${c>=3?'br':'ba'}">${c}x</span></div>`).join(''):'<div class="es" style="padding:18px"><i class="ti ti-checks"></i><p>No issues</p></div>'}</div></div></div>`;
}

/* ── Fixes ────────────────────────────────────────────── */
async function addFix(){const sid=document.getElementById('fix-store').value,desc=document.getElementById('fix-desc').value;if(!sid||!desc){toast('Select store and describe issue','e');return}const store=stores.find(s=>s.id===sid),catId=document.getElementById('fix-cat').value;await api('/api/fixes',{method:'POST',body:JSON.stringify({storeId:sid,storeName:store?.name||sid,catId,catName:CATS.find(c=>c.id===catId)?.name||catId,desc,prio:document.getElementById('fix-prio').value,status:'pending',due:document.getElementById('fix-due').value,inspector:''})});await loadData();document.getElementById('fix-desc').value='';document.getElementById('fix-store').value='';toast('Action assigned','s')}
function renderFix(){
  const fs=document.getElementById('fix-f-status')?.value,fp=document.getElementById('fix-f-prio')?.value;let list=[...fixes].sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));if(fs)list=list.filter(f=>f.status===fs);if(fp)list=list.filter(f=>f.prio===fp);
  const el=document.getElementById('fix-list');if(!list.length){el.innerHTML='<div class="es"><i class="ti ti-tool"></i><p>No actions yet</p></div>';return}
  const pL={high:'High',mid:'Medium',low:'Low'},pT={high:'br',mid:'ba',low:'bt'},sL={pending:'Pending',done:'Completed',verify:'Awaiting'},sT={pending:'br',done:'bg',verify:'ba'};const canEdit=currentRole==='admin'||currentRole==='rm';
  el.innerHTML=list.map(f=>`<div class="fi"><div class="fit"><div class="fin"><div class="fina">${f.storeName||''} <span style="font-weight:400;color:var(--text3)">·</span> ${f.catName||''}</div><div class="fide">${(f.desc||'').substring(0,58)}${(f.desc?.length||0)>58?'...':''}</div><div class="fim"><span class="badge ${pT[f.prio]||'bx'}">${pL[f.prio]||f.prio}</span><span class="badge ${sT[f.status]||'bx'}">${sL[f.status]||f.status}</span>${f.due?`<span class="badge bx"><i class="ti ti-calendar"></i> ${f.due}</span>`:''}<span class="badge bx">Created: ${f.createdAt||'—'}</span></div></div><div class="fia">${f.status==='pending'?`<button class="btn bs bxs" onclick="fixStatus('${f.id}','verify')"><i class="ti ti-upload"></i>Submit</button>`:''}${f.status==='verify'&&canEdit?`<button class="btn bi bxs" onclick="fixStatus('${f.id}','done')"><i class="ti ti-check"></i>Confirm</button>`:''}${canEdit?`<button class="btn bw bxs" onclick="openEditFix('${f.id}')"><i class="ti ti-edit"></i>Edit</button>`:''}</div></div></div>`).join('');
}
async function fixStatus(id,status){await api(`/api/fixes/${id}`,{method:'PUT',body:JSON.stringify({status})});await loadData();toast(status==='verify'?'Submitted':'Confirmed','s')}
function openEditFix(id){closePanels();const f=fixes.find(x=>x.id===id);if(!f)return;editingFixId=id;document.getElementById('ef-desc').value=f.desc||'';document.getElementById('ef-prio').value=f.prio||'mid';document.getElementById('ef-status').value=f.status||'pending';document.getElementById('ef-due').value=f.due||'';const panel=document.getElementById('fix-edit-panel');panel.classList.add('show');panel.scrollIntoView({behavior:'smooth',block:'nearest'})}
async function saveFix(){await api(`/api/fixes/${editingFixId}`,{method:'PUT',body:JSON.stringify({desc:document.getElementById('ef-desc').value,prio:document.getElementById('ef-prio').value,status:document.getElementById('ef-status').value,due:document.getElementById('ef-due').value})});await loadData();toast('Updated','s');document.getElementById('fix-edit-panel').classList.remove('show')}
async function deleteFix(){if(!confirm('Delete?'))return;await api(`/api/fixes/${editingFixId}`,{method:'DELETE'});await loadData();toast('Deleted','s');document.getElementById('fix-edit-panel').classList.remove('show')}

/* ── Stores ───────────────────────────────────────────── */
function renderStores(){
  const a=document.getElementById('st-area')?.value,d=document.getElementById('st-dist')?.value,l=document.getElementById('st-level')?.value,q=(document.getElementById('st-search')?.value||'').toLowerCase();
  let list=stores;if(a)list=list.filter(s=>s.area===a);if(d)list=list.filter(s=>s.dist===d);if(l)list=list.filter(s=>s.lv===l);if(q)list=list.filter(s=>(s.name||'').toLowerCase().includes(q)||(s.nick||'').toLowerCase().includes(q));
  const lvC={A:'bg',B:'bb',C:'ba',D:'br'};const el=document.getElementById('stores-grid');const canEdit=currentRole==='admin';
  if(!list.length){el.innerHTML='<div class="es" style="grid-column:1/-1"><i class="ti ti-map-pin-off"></i><p>No stores match</p></div>';return}
  el.innerHTML=list.map(s=>{const recs=records.filter(r=>r.storeId===s.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));const last=recs[0];const pf=fixes.filter(f=>f.storeId===s.id&&f.status==='pending').length;return`<div class="sc2"><div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:7px"><span class="badge ${lvC[s.lv]||'bx'}">Lv ${s.lv}</span>${pf?`<span class="badge br">${pf}⚠</span>`:''}</div><div class="scn" title="${s.name}">${s.name}</div><div class="scm">${s.area||''} · ${s.dist||''}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span style="font-size:11px;color:var(--text3)">Last insp.</span>${last?sb2(last.score):'<span style="font-size:11px;color:var(--text3)">None</span>'}</div><div style="display:flex;gap:4px;margin-top:7px"><button class="btn bo bxs" style="flex:1" onclick="viewStoreDetail('${s.id}')"><i class="ti ti-eye"></i>View</button>${canEdit?`<button class="btn bw bxs" style="flex:1" onclick="openEditStore('${s.id}')"><i class="ti ti-edit"></i>Edit</button>`:''}</div></div>`}).join('');
}
function viewStoreDetail(id){closePanels();const s=stores.find(x=>x.id===id);if(!s)return;const recs=[...records].filter(r=>r.storeId===id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));const pf=fixes.filter(f=>f.storeId===id&&f.status!=='done');document.getElementById('store-detail-title').textContent=s.name;document.getElementById('store-detail-body').innerHTML=`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"><span class="badge ${s.lv==='A'?'bg':s.lv==='B'?'bb':s.lv==='C'?'ba':'br'}">Level ${s.lv}</span><span class="badge bx">${s.area} · ${s.dist}</span><span class="badge bx">ID: ${s.id}</span></div><div class="div"></div><div style="font-size:12px;font-weight:700;margin-bottom:7px">Recent Inspections</div>${recs.length?`<table><thead><tr><th>Date</th><th>Type</th><th>Score</th><th>Issues</th></tr></thead><tbody>${recs.slice(0,5).map(r=>`<tr><td style="font-family:'DM Mono',monospace;font-size:12px">${r.date}</td><td>${r.type}</td><td>${sb2(r.score)}</td><td><span style="color:${r.failItems?.length?'var(--red)':'var(--text3)'}">${r.failItems?.length||0}</span></td></tr>`).join('')}</tbody></table>`:'<span style="font-size:12px;color:var(--text3)">No records</span>'}<div class="div"></div><div style="font-size:12px;font-weight:700;margin-bottom:7px">Pending Actions (${pf.length})</div>${pf.length?pf.map(f=>`<div style="padding:5px 0;border-bottom:1px solid var(--border);font-size:12px"><span class="badge br" style="margin-right:5px">${f.catName||''}</span>${(f.desc||'').substring(0,42)}</div>`).join(''):'<span style="font-size:12px;color:var(--text3)">None</span>'}`;const panel=document.getElementById('store-detail-panel');panel.style.display='block';panel.scrollIntoView({behavior:'smooth',block:'nearest'})}
function openEditStore(id){closePanels();const s=stores.find(x=>x.id===id);if(!s)return;editingStoreId=id;document.getElementById('es-name').value=s.name;document.getElementById('es-nick').value=s.nick;document.getElementById('es-id').value=s.id;document.getElementById('es-area').value=s.area;document.getElementById('es-dist').value=s.dist;document.getElementById('es-lv').value=s.lv;document.getElementById('store-edit-label').textContent='Edit: '+s.name;const panel=document.getElementById('store-edit-panel');panel.classList.add('show');panel.scrollIntoView({behavior:'smooth',block:'nearest'})}
async function saveStoreEdit(){await api(`/api/stores`,{method:'POST',body:JSON.stringify({id:editingStoreId,name:document.getElementById('es-name').value,nick:document.getElementById('es-nick').value,area:document.getElementById('es-area').value,dist:document.getElementById('es-dist').value,lv:document.getElementById('es-lv').value})});await loadData();toast('Updated','s');document.getElementById('store-edit-panel').classList.remove('show')}
async function deleteStore(){if(!confirm('Delete?'))return;await api(`/api/stores/${editingStoreId}`,{method:'DELETE'});await loadData();toast('Deleted','s');document.getElementById('store-edit-panel').classList.remove('show')}
function toggleAddStore(){const p=document.getElementById('add-store-panel');p.classList.toggle('show');if(p.classList.contains('show'))p.scrollIntoView({behavior:'smooth',block:'nearest'})}
async function saveNewStore(){const name=document.getElementById('ns-name').value.toUpperCase(),id=document.getElementById('ns-id').value;if(!name||!id){toast('Enter store name and ID','e');return}await api('/api/stores',{method:'POST',body:JSON.stringify({id,name,nick:document.getElementById('ns-nick').value,area:document.getElementById('ns-area').value,dist:document.getElementById('ns-dist').value,lv:document.getElementById('ns-lv').value})});await loadData();['ns-name','ns-nick','ns-id','ns-dist'].forEach(i=>{const el=document.getElementById(i);if(el)el.value=''});document.getElementById('add-store-panel').classList.remove('show');toast('Store added','s')}

/* ── Notices ──────────────────────────────────────────── */
async function addNotice(){const title=document.getElementById('n-title').value,body=document.getElementById('n-body').value;if(!title||!body){toast('Fill in title and content','e');return}await api('/api/notices',{method:'POST',body:JSON.stringify({title,body,type:document.getElementById('n-type').value,area:document.getElementById('n-area').value})});await loadData();document.getElementById('n-title').value='';document.getElementById('n-body').value='';toast('Posted','s')}
function renderNotice(){
  const ft=document.getElementById('nf-type')?.value,fa=document.getElementById('nf-area')?.value;let list=[...notices].sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));if(ft)list=list.filter(n=>n.type===ft);if(fa)list=list.filter(n=>!n.area||n.area===fa);
  const el=document.getElementById('notice-list');if(!list.length){el.innerHTML='<div class="es"><i class="ti ti-speakerphone"></i><p>No announcements</p></div>';return}
  const tc={Promotion:'br','Display Update':'bb','Staff Management':'ba','Safety Notice':'bp',Other:'bx'};const canEdit=currentRole==='admin'||currentRole==='rm';
  el.innerHTML=list.map(n=>`<div class="nc"><div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:7px"><div><div style="display:flex;align-items:center;gap:5px;margin-bottom:4px"><span class="badge ${tc[n.type]||'bx'}">${n.type||''}</span>${n.area?`<span class="badge bx">${n.area}</span>`:'<span class="badge bx">All Regions</span>'}</div><div style="font-size:13px;font-weight:700">${n.title||''}</div><div style="font-size:11px;color:var(--text3);margin-top:2px">${n.createdAt||''} · ${n.author||'—'}</div></div>${canEdit?`<div style="display:flex;gap:4px;flex-shrink:0"><button class="btn bw bxs" onclick="openEditNotice('${n.id}')"><i class="ti ti-edit"></i></button><button class="btn bo bxs" onclick="quickDelNotice('${n.id}')"><i class="ti ti-trash"></i></button></div>`:''}</div><div style="font-size:12.5px;color:var(--text2);line-height:1.6">${n.body||''}</div></div>`).join('');
}
function openEditNotice(id){closePanels();const n=notices.find(x=>x.id===id);if(!n)return;editingNoticeId=id;document.getElementById('en-title').value=n.title;document.getElementById('en-type').value=n.type;document.getElementById('en-area').value=n.area||'';document.getElementById('en-body').value=n.body;const panel=document.getElementById('notice-edit-panel');panel.classList.add('show');panel.scrollIntoView({behavior:'smooth',block:'nearest'})}
async function saveNotice(){await api(`/api/notices/${editingNoticeId}`,{method:'PUT',body:JSON.stringify({title:document.getElementById('en-title').value,type:document.getElementById('en-type').value,area:document.getElementById('en-area').value,body:document.getElementById('en-body').value})});await loadData();toast('Updated','s');document.getElementById('notice-edit-panel').classList.remove('show')}
async function deleteNoticeEdit(){if(!confirm('Delete?'))return;await api(`/api/notices/${editingNoticeId}`,{method:'DELETE'});await loadData();toast('Deleted','s');document.getElementById('notice-edit-panel').classList.remove('show')}
async function quickDelNotice(id){if(!confirm('Delete?'))return;await api(`/api/notices/${id}`,{method:'DELETE'});await loadData();toast('Deleted','s')}

/* ── Users ────────────────────────────────────────────── */
function renderUsers(){
  const el=document.getElementById('users-list');if(!el)return;
  if(!users.length){el.innerHTML='<div class="es"><p>No accounts visible</p></div>';return}
  const rL={headquarters:'HQ Admin',regional:'Area Mgr',inspector:'Inspector',store_manager:'Store Mgr'};
  el.innerHTML=users.map(u=>`<div class="fi"><div class="fit"><div class="fin"><div class="fina">${u.name||u.username}</div><div class="fide">${u.username} · <span class="badge bx">${rL[u.role]||u.role}</span>${u.regions?.length?' · Regions: '+u.regions.join(', '):''}${u.storeIds?.length?' · '+u.storeIds.length+' stores':''}</div></div></div></div>`).join('');
}
async function createUser(){
  const name=document.getElementById('nu-name').value,user=document.getElementById('nu-user').value,pass=document.getElementById('nu-pass').value;
  if(!user||!pass){toast('Username & password required','e');return}
  const regionsVal=(document.getElementById('nu-regions').value||'').trim();
  const storesVal=(document.getElementById('nu-stores').value||'').trim();
  await api('/api/users',{method:'POST',body:JSON.stringify({name,username:user,password:pass,role:document.getElementById('nu-role').value,regions:regionsVal?regionsVal.split(',').map(s=>s.trim()):[],storeIds:storesVal?storesVal.split(',').map(s=>s.trim()):[]})});
  await loadData();['nu-name','nu-user','nu-pass','nu-regions','nu-stores'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=''});toast('Account created','s');
}

/* ── Audit Trail ──────────────────────────────────────── */
function renderAudit(){
  const tb=document.getElementById('audit-body');if(!tb)return;
  if(!auditLog.length){tb.innerHTML='<tr><td colspan="8"><div class="es"><i class="ti ti-history"></i><p>No activity</p></div></td></tr>';return}
  const rL={headquarters:'HQ',regional:'Area',inspector:'Inspector',store_manager:'Store',system:'System',anon:'—'};
  tb.innerHTML=auditLog.slice(0,200).map(a=>`<tr><td style="font-family:'DM Mono',monospace;font-size:11px;white-space:nowrap">${a.at?new Date(a.at).toLocaleString():''}</td><td style="font-size:12px;font-weight:600">${a.username||''}</td><td><span class="badge bx">${rL[a.role]||a.role||''}</span></td><td style="font-size:12px">${a.action||''}</td><td style="font-size:12px;color:var(--text3)">${a.target||''}</td><td style="font-size:12px">${a.detail||''}</td><td style="font-size:11px;color:var(--text3)">${a.ip||''}</td><td style="font-size:10px;color:var(--text3);max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${(a.device||'').substring(0,50)}</td></tr>`).join('');
}

/* ── Toast ────────────────────────────────────────────── */
function toast(msg,type){const el=document.getElementById('toast');el.textContent=msg;el.className='toast toast-'+(type==='e'?'e':'s');el.style.display='block';setTimeout(()=>el.style.display='none',2400)}

/* ── Init ─────────────────────────────────────────────── */
async function init(){
  try{
    const me=await api('/api/me');
    currentUser=me.user;currentRole=ROLE_MAP[me.user.role]||'sup';
    document.getElementById('login-overlay').style.display='none';
    document.getElementById('app-shell').style.display='flex';
    document.getElementById('user-chip').textContent=me.user.name+' · '+(me.user.role==='headquarters'?'HQ Admin':me.user.role==='regional'?'Area Mgr':me.user.role==='inspector'?'Inspector':'Store Mgr');
    applyRole();
    await loadData();
    connectSSE();
  }catch{
    // Not logged in, show login
  }
  document.getElementById('s-date').value=new Date().toISOString().substring(0,10);
  document.getElementById('fix-due').value=new Date(Date.now()+7*86400000).toISOString().substring(0,10);
  buildInspectForm();
}
init();
