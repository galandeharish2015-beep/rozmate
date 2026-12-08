
(function(){
'use strict';
const {esc,money,uid,hash}=RM;const $=s=>document.querySelector(s);
const IC={dash:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14a5 5 0 015 5"/>',
 pay:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
 ctl:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
let A={in:false,tab:'dash',uf:'All',uq:'',pf:'All',fails:0,lockUntil:0};
function toast(m){const e=$('#toast');e.textContent=m;e.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.display='none',2400)}
const dayStart=ts=>{const d=new Date(ts);d.setHours(0,0,0,0);return d.getTime()};
const ago=ts=>{const m=Math.round((Date.now()-ts)/6e4);if(m<2)return 'Just now';if(m<60)return m+' min ago';const h=Math.round(m/60);if(h<24)return h+' h ago';const d=Math.round(h/24);return d+' d ago'};
const dt=ts=>new Date(ts).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const isPrem=u=>u.plan==='Premium'&&(!u.premiumUntil||u.premiumUntil>Date.now());

function render(){
  if(!A.in){$('#app').innerHTML=loginHTML();return}
  const tabs=[['dash','Dashboard','dash'],['users','Users','users'],['pay','Payments','pay'],['ctl','App control','ctl'],['content','Content','doc'],['feedback','Feedback','doc']];
  $('#app').innerHTML=`<div class="shell"><aside class="side"><div class="brand"><img src="icons/icon-192.png" alt=""><b>RozMate<small>Super Admin</small></b><button class="out" data-a="logout">Log out</button></div>
   <nav class="nav" aria-label="Admin sections">${tabs.map(([id,l,ic])=>`<button data-a="tab" data-v="${id}" class="${A.tab===id?'on':''}">${svg(ic)}${l}</button>`).join('')}</nav>
   <div class="foot">Cloud beta<br>Firebase connected</div></aside>
   <main id="main">${page()}</main></div>`}
function loginHTML(){return `<div class="login"><form class="box" data-a="login" onsubmit="return false"><div style="display:flex;align-items:center;gap:12px"><img src="icons/icon-192.png" width="52" height="52" style="border-radius:14px" alt=""><div><h1 style="font-size:22px">RozMate Super Admin</h1><span class="mut">Owner access only</span></div></div>
   <label class="f" for="l-em">Email</label><input class="in" id="l-em" type="email" autocomplete="username" placeholder="owner@rozmate.app">
   <label class="f" for="l-pw">Password</label><input class="in" id="l-pw" type="password" autocomplete="current-password" placeholder="Your password">
   <div class="err" id="l-err" role="alert"></div><button class="btn lg" data-a="doLogin" type="submit">Log in</button>
   <p class="mut" style="text-align:center;margin:14px 0 0">Sign in with your authorized Firebase account.</p></form></div>`}
let listeners=[],busy=false;
function stop(){listeners.forEach(f=>f());listeners=[];}
function cloudError(e){console.error(e);toast('Cloud operation failed. '+e.message);}
async function connectAdmin(fu){stop();const ref=FB.db.collection('admins').doc(fu.uid),snap=await ref.get();if(!snap.exists||snap.data().role!=='superadmin'||snap.data().active!==true)throw Error('Not an authorized administrator.');
 const users=await FB.db.collection('users').get();RM.saveUsers(users.docs.map(x=>x.data()));
 for(const k of ['settings','templates','notifications']){const d=await FB.db.collection('publicConfig').doc(k).get();if(d.exists)RM.set(k,d.data().value);}
 A.in=true;A.tab='dash';render();
 listeners.push(ref.onSnapshot(d=>{if(!d.exists||d.data().active!==true||d.data().role!=='superadmin')ACT.logout();},()=>ACT.logout()));
 listeners.push(FB.db.collection('users').onSnapshot(q=>{RM.saveUsers(q.docs.map(x=>x.data()));if(A.in&&!$('#modal').children.length&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))refresh();},cloudError));
 for(const k of ['settings','templates','notifications'])listeners.push(FB.db.collection('publicConfig').doc(k).onSnapshot(d=>{if(d.exists)RM.set(k,d.data().value);},cloudError));
}
async function doLogin(){if(busy)return;busy=true;try{const c=await FB.auth.signInWithEmailAndPassword($('#l-em').value.trim(),$('#l-pw').value);await connectAdmin(c.user);}catch(e){await FB.auth.signOut();A.in=false;stop();render();$('#l-err').textContent=e.message;}finally{busy=false;}}
let tickets=[];let ticketFilter33="All";let feedbackError='';
function feedback(){return `${head('Feedback', '<button class="btn" data-a="loadFeedback">Refresh</button>')}<p class="mut">User feedback and bug reports. No private ledgers are exposed.</p><div class="panel">${['All','Open','Resolved','Deletion requests'].map(k=>`<button class="btn alt" data-a="filterTicket33" data-v="${k}">${k}</button>`).join(' ')}</div>${feedbackError?`<div class="note">${esc(feedbackError)}</div>`:''}<div class="panel">${tickets.filter(x=>ticketFilter33==='All'||(ticketFilter33==='Deletion requests'?x.message.startsWith('ACCOUNT DELETION REQUEST'):x.status===ticketFilter33)).map(x=>`<div class="row"><div><b>${esc(x.kind)} · ${esc(x.status)}</b><p>${esc(x.message)}</p><span class="mut">User: ${esc(x.uid)}</span></div><button class="btn alt" data-a="resolveFeedback" data-id="${esc(x.id)}">${x.status==='Resolved'?'Reopen':'Resolve'}</button></div>`).join('')||'<p>No feedback loaded. Click Refresh.</p>'}</div>`}
function page(){return {dash,users,pay,ctl,content,feedback}[A.tab]()}
function head(t,btn){return `<div class="head"><h1>${t}</h1>${btn||''}</div>`}
const demoNote=()=>RM.users().some(u=>u.demo)?'<div class="note">Sample users and payments are mixed into these numbers so the dashboard has something to show. Remove them under App control, Data.</div>':'';

/* ---- dashboard ---- */
function dash(){
  const U=RM.users(),P=RM.payments(),now=Date.now(),t0=dayStart(now),m0=new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime();
  const ok=P.filter(p=>p.status==='Success'),sum=a=>a.reduce((s,p)=>s+p.amount,0);
  const paid=U.filter(isPrem).length,active=U.filter(u=>u.lastActive>=t0).length,newToday=U.filter(u=>u.joined>=t0).length;
  const days=[...Array(7)].map((_,i)=>{const s=t0-(6-i)*864e5;return {l:new Date(s).toLocaleDateString('en-IN',{weekday:'short'}),v:sum(ok.filter(p=>p.ts>=s&&p.ts<s+864e5)),t:i===6}});
  const mx=Math.max(1,...days.map(d=>d.v)),mo=U.filter(u=>u.plan==='Premium').length;
  const yr=P.filter(p=>p.plan==='Yearly'&&p.status==='Success').length,mn=P.filter(p=>p.plan==='Monthly'&&p.status==='Success').length;
  return `${head('Dashboard')}${demoNote()}
   <div class="daybook"><div><div class="mut">Collected today</div><div class="n tnum">${money(sum(ok.filter(p=>p.ts>=t0)))}</div></div><div><div class="mut">This month</div><div class="n tnum">${money(sum(ok.filter(p=>p.ts>=m0)))}</div></div><div><div class="mut">Users</div><div class="n tnum">${U.length}</div><div class="mut">${newToday} new today · ${active} active</div></div><div><div class="mut">Premium</div><div class="n tnum">${paid}</div><div class="mut">${U.length?Math.round(paid/U.length*100):0}% of users</div></div></div>
   <div class="grid2"><div class="panel"><h2>Last 7 days</h2><div class="bars" role="img" aria-label="Revenue for the last 7 days">${days.map(d=>`<div class="${d.t?'t':''}"><span class="tnum">${d.v?'₹'+(d.v>=1000?(d.v/1000).toFixed(1)+'k':d.v):''}</span><i style="height:${Math.max(2,d.v/mx*100)}%"></i><span>${d.l}</span></div>`).join('')}</div></div>
   <div class="panel"><h2>Plans sold</h2><div class="mix"><i style="width:${yr+mn?yr/(yr+mn)*100:0}%"></i></div><div style="display:flex;justify-content:space-between"><span><b>${yr}</b> <span class="mut">yearly</span></span><span><b>${mn}</b> <span class="mut">monthly</span></span></div>
     <div class="setrow" style="margin-top:12px"><span class="mut">Refunded</span><b class="tnum">${money(sum(P.filter(p=>p.status==='Refunded')))}</b></div><div class="setrow"><span class="mut">Failed payments</span><b>${P.filter(p=>p.status==='Failed').length}</b></div><div class="setrow"><span class="mut">Blocked users</span><b>${U.filter(u=>u.status==='Blocked').length}</b></div></div></div>
   <div class="panel" style="margin-top:18px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Recent payments</h2><button class="btn alt sm" data-a="tab" data-v="pay">See all</button></div>
    ${P.slice().sort((a,b)=>b.ts-a.ts).slice(0,5).map(p=>`<div class="row r-user" style="grid-template-columns:1fr auto auto"><div><b>${esc(p.user)}</b><div class="mut">${esc(p.plan)} · ${esc(p.method)} · ${ago(p.ts)}</div></div><b class="tnum">${money(p.amount)}</b>${stChip(p.status)}</div>`).join('')||'<div class="empty">No payments yet.</div>'}</div>`}
const stChip=s=>`<span class="chip ${s==='Success'?'ok':s==='Failed'?'red':'amber'}">${esc(s)}</span>`;

/* ---- users ---- */
function users(){
  let U=RM.users().slice().sort((a,b)=>b.joined-a.joined);
  if(A.uf==='Premium')U=U.filter(isPrem);else if(A.uf==='Free')U=U.filter(u=>!isPrem(u));else if(A.uf==='Blocked')U=U.filter(u=>u.status==='Blocked');
  const q=A.uq.trim().toLowerCase();if(q)U=U.filter(u=>(u.name+' '+(u.email||'')+' '+(u.phone||'')).toLowerCase().includes(q));
  return `${head('Users',`<button class="btn" data-a="addUser">Registration info</button><button class="btn alt" data-a="csvUsers">Export CSV</button>`)}
   <input class="in" id="uq" placeholder="Search name, phone or email" value="${esc(A.uq)}" style="margin-bottom:10px" aria-label="Search users">
   <div class="pillbar">${['All','Premium','Free','Blocked'].map(f=>`<button class="pill ${A.uf===f?'on':''}" data-a="uf" data-v="${f}">${f}</button>`).join('')}</div>
   <div class="panel"><div class="hdr r-user"><span>User</span><span>Contact</span><span>Plan</span><span>Last active</span><span></span></div>
   ${U.map(u=>`<div class="row r-user"><div><b>${esc(u.name)}</b> ${u.status==='Blocked'?'<span class="chip red">Blocked</span>':''}<div class="mut">Joined ${new Date(u.joined).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</div></div>
     <div class="mut">${esc(u.phone||'—')}<br>${esc(u.email||'—')}</div><div>${isPrem(u)?'<span class="chip ok">Premium</span>':(u.trialEnd&&u.trialEnd>Date.now()?'<span class="chip amber">Trial</span>':'<span class="chip gray">Free</span>')}</div><div class="mut">${ago(u.lastActive)}</div>
     <div class="a"><button class="btn alt sm" data-a="togPrem" data-id="${u.id}">${isPrem(u)&&u.plan==='Premium'?'Remove Premium':'Make Premium'}</button><button class="btn ${u.status==='Blocked'?'alt':'danger'} sm" data-a="block" data-id="${u.id}">${u.status==='Blocked'?'Unblock':'Block'}</button><button class="btn danger sm" data-a="delUser" data-id="${u.id}" aria-label="Delete ${esc(u.name)}">Account deletion info</button></div></div>`).join('')||'<div class="empty">No users match.</div>'}</div>`}

/* ---- payments ---- */
function pay(){
  let P=RM.payments().slice().sort((a,b)=>b.ts-a.ts);const all=P;if(A.pf!=='All')P=P.filter(p=>p.status===A.pf);
  const tot=all.filter(p=>p.status==='Success').reduce((s,p)=>s+p.amount,0),ref=all.filter(p=>p.status==='Refunded').reduce((s,p)=>s+p.amount,0);
  return `${head('Payments',`<button class="btn alt" data-a="csvPay">Export CSV</button>`)}
   <div class="daybook" style="grid-template-columns:repeat(2,1fr)"><div><div class="mut">Total collected</div><div class="n tnum">${money(tot)}</div></div><div style="border-right:0"><div class="mut">Refunded</div><div class="n tnum">${money(ref)}</div></div></div>
   <div class="pillbar" style="margin-top:14px">${['All','Success','Failed','Refunded'].map(f=>`<button class="pill ${A.pf===f?'on':''}" data-a="pf" data-v="${f}">${f}</button>`).join('')}</div>
   <div class="panel"><div class="hdr r-pay"><span>ID</span><span>User</span><span>Plan</span><span>Amount</span><span>Method</span><span>Status</span><span></span></div>
   ${P.map(p=>`<div class="row r-pay"><div class="mut">${esc(p.txn)}<br>${dt(p.ts)}</div><b>${esc(p.user)}</b><span>${esc(p.plan)}</span><b class="tnum">${money(p.amount)}</b><span>${esc(p.method)}</span><div>${stChip(p.status)}</div><div class="a">${p.status==='Success'?`<button class="btn danger sm" data-a="refund" data-id="${p.id}">Refund</button>`:''}</div></div>`).join('')||'<div class="empty">No payments in this view.</div>'}</div>`}

/* ---- control ---- */
function ctl(){const s=RM.settings();
  return `${head('App control')}
   <div class="cols"><div class="panel"><h2>Availability</h2>
     <div class="setrow"><div><b>Maintenance mode</b><div class="mut">Shows an “updating” screen to every client app user.</div></div><button class="sw ${s.maintenance?'on':''}" role="switch" aria-checked="${s.maintenance}" aria-label="Maintenance mode" data-a="maint"></button></div>
     <h2 style="margin-top:18px">Announcement banner</h2><label class="f" for="an">Message shown at the top of the client home screen</label><textarea class="in" id="an" rows="2" maxlength="140" placeholder="Premium yearly plan now at a launch price.">${esc(s.announcement)}</textarea>
     <div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-a="annPub">Publish</button><button class="btn alt" data-a="annClear">Remove banner</button></div><p class="mut">${s.announcementOn&&s.announcement?'Live now.':'No banner is live.'}</p></div>
   <div class="panel"><h2>Pricing and trial</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label class="f" for="pm">Monthly (₹)</label><input class="in" id="pm" type="number" min="1" value="${s.priceMonthly}"></div><div><label class="f" for="py">Yearly (₹)</label><input class="in" id="py" type="number" min="1" value="${s.priceYearly}"></div>
     <div><label class="f" for="td">Free trial (days)</label><input class="in" id="td" type="number" min="0" max="365" value="${s.trialDays}"></div><div><label class="f" for="bd">Default budget (₹)</label><input class="in" id="bd" type="number" min="1" value="${s.budgetDefault}"></div>
     <div><label class="f" for="lv">Free vendors</label><input class="in" id="lv" type="number" min="1" value="${s.limits.vendors}"></div><div><label class="f" for="lf">Free family members</label><input class="in" id="lf" type="number" min="0" value="${s.limits.family}"></div></div>
     <button class="btn" style="margin-top:14px" data-a="savePrice">Save pricing and limits</button></div>
   <div class="panel"><h2>Languages</h2><p class="mut" style="margin-top:4px">Turned-off languages disappear from the client app’s language list.</p><div class="pillbar" style="flex-wrap:wrap">${RM.LANGS.map(l=>`<button class="pill ${s.langs[l]!==false?'on':''}" data-a="lang" data-v="${l}" aria-pressed="${s.langs[l]!==false}">${l}</button>`).join('')}</div></div>
   <div class="panel"><h2>Security</h2><p class="mut">Firebase Authentication and authorized admin UID. Payments and account deletion are disabled in beta.</p></div></div>`}

/* ---- content ---- */
function content(){const s=RM.settings(),T=RM.templates(),N=RM.notifications().slice().sort((a,b)=>b.ts-a.ts);
  return `${head('Content',`<button class="btn" data-a="addTpl">+ Add template</button>`)}
   <div class="cols"><div class="panel"><h2>Festival templates</h2><p class="mut" style="margin-top:4px">Active templates appear in the client app under Festival wishes.</p>
     ${T.map(x=>`<div class="tpl"><div class="g"><b>${esc(x.name)}</b> <span class="chip ${x.active?'ok':'gray'}">${x.active?'Active':'Inactive'}</span><span>${esc(x.msg)}</span></div><div style="display:flex;flex-direction:column;gap:6px"><button class="btn alt sm" data-a="tplTog" data-id="${x.id}">${x.active?'Turn off':'Turn on'}</button><button class="btn danger sm" data-a="tplDel" data-id="${x.id}">Delete</button></div></div>`).join('')||'<div class="empty">No templates yet.</div>'}</div>
   <div class="panel"><h2>Push notification</h2><p class="mut" style="margin-top:4px">Appears in every user’s bell inside the client app. (Real phone push needs Firebase Cloud Messaging.)</p>
     <label class="f" for="nt">Title</label><input class="in" id="nt" maxlength="60" placeholder="Diwali offer"><label class="f" for="nm">Message</label><textarea class="in" id="nm" rows="3" maxlength="200" placeholder="Get Premium yearly at ₹799 till Sunday."></textarea><div class="err" id="n-err"></div><button class="btn" data-a="sendN">Send to all users</button>
     <h3 style="margin-top:18px">Sent</h3>${N.slice(0,6).map(n=>`<div class="tpl"><div class="g"><b>${esc(n.title)}</b><span>${esc(n.message)}</span><span>${dt(n.ts)}</span></div></div>`).join('')||'<div class="empty">Nothing sent yet.</div>'}
     <h2 style="margin-top:18px">Default daily vendors</h2><p class="mut" style="margin-top:4px">New users start with these vendors.</p>
     ${s.vendorDefaults.map((v,i)=>`<div class="setrow"><span><b>${esc(v.name)}</b> <span class="mut tnum">${money(v.amt)} / day</span></span><button class="btn danger sm" data-a="vdDel" data-v="${i}">Remove</button></div>`).join('')}
     <div style="display:grid;grid-template-columns:1.4fr 1fr auto;gap:8px;margin-top:10px"><input class="in" id="vdn" placeholder="Vendor" aria-label="Vendor name"><input class="in" id="vda" type="number" placeholder="₹ per day" aria-label="Amount per day"><button class="btn" data-a="vdAdd">Add</button></div></div></div>`}

/* ---- modal ---- */
function modal(h){$('#modal').innerHTML=`<div class="modalbg" data-a="mbg"><div class="modal" role="dialog" aria-modal="true">${h}</div></div>`;const f=$('#modal input');if(f)f.focus()}
function closeM(){$('#modal').innerHTML=''}
function csvDown(name,rows){const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';const b=new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Exported '+name)}
const refresh=()=>{const y=window.scrollY;render();window.scrollTo(0,y)};
const tick=id=>{const el=document.getElementById(id);return el?el.value:''};

const ACT={
 filterTicket33:el=>{ticketFilter33=el.dataset.v;refresh()},
 loadFeedback:async()=>{try{const q=await FB.db.collection('feedback').orderBy('createdAt','desc').limit(100).get();tickets=q.docs.map(d=>({...d.data(),id:d.id}));feedbackError='';}catch(e){feedbackError=e.message;}if(A.in&&A.tab==='feedback')refresh()},
 resolveFeedback:async el=>{const x=tickets.find(x=>x.id===el.dataset.id);if(!x)return;try{await FB.db.collection('feedback').doc(x.id).update({status:x.status==='Resolved'?'Open':'Resolved'});await ACT.loadFeedback()}catch(e){cloudError(e)}},
 logout:async()=>{stop();A.in=false;tickets=[];feedbackError='';RM.saveUsers([]);await FB.auth.signOut();render()},doLogin,
 tab:el=>{A.tab=el.dataset.v;render();if(A.tab==='feedback')ACT.loadFeedback();window.scrollTo(0,0)},
 uf:el=>{A.uf=el.dataset.v;refresh()},pf:el=>{A.pf=el.dataset.v;refresh()},
 mbg:(el,e)=>{if(e.target===el)closeM()},closeM,
 addUser:()=>toast('Users must register in the User App.'),
 saveUser:()=>toast('Users must register in the User App.'),
 togPrem:async el=>{try{const u=RM.users().find(x=>x.id===el.dataset.id);const patch=u.plan==='Premium'&&isPrem(u)?{plan:'Free',premiumUntil:null,trialEnd:0}:{plan:'Premium',premiumUntil:Date.now()+30*864e5};await FB.db.collection('users').doc(u.id).update(patch);toast('Plan updated');}catch(e){cloudError(e);}},
 block:async el=>{try{const u=RM.users().find(x=>x.id===el.dataset.id);await FB.db.collection('users').doc(u.id).update({status:u.status==='Blocked'?'Active':'Blocked'});toast('Status updated');}catch(e){cloudError(e);}},
 delUser:()=>toast('Account deletion requires Firebase Console administration.'),refund:()=>toast('Real payments are disabled.'),
 maint:()=>{const s=RM.settings();s.maintenance=!s.maintenance;RM.saveSettings(s);refresh();toast(s.maintenance?'Maintenance mode is ON. Clients see the updating screen.':'Maintenance mode is OFF')},
 annPub:()=>{const m=tick('an').trim();if(!m){toast('Write a message first');return}const s=RM.settings();s.announcement=m;s.announcementOn=true;RM.saveSettings(s);refresh();toast('Announcement published')},
 annClear:()=>{const s=RM.settings();s.announcementOn=false;s.announcement='';RM.saveSettings(s);refresh();toast('Banner removed')},
 savePrice:()=>{const n=id=>Number(tick(id));const s=RM.settings();const pm=n('pm'),py=n('py'),td=n('td'),bd=n('bd'),lv=n('lv'),lf=n('lf');
   if(!(pm>0&&py>0&&bd>0&&lv>=1&&lf>=0&&td>=0)){toast('Check the numbers: prices and limits must be valid');return}
   Object.assign(s,{priceMonthly:pm,priceYearly:py,trialDays:td,budgetDefault:bd,limits:{vendors:lv,family:lf}});RM.saveSettings(s);toast('Saved. Clients use the new prices right away.')},
 lang:el=>{const s=RM.settings(),l=el.dataset.v,on=Object.keys(s.langs).filter(k=>s.langs[k]!==false);if(l==='English'){toast('English is always on');return}
   s.langs[l]=s.langs[l]===false;RM.saveSettings(s);refresh()},
 savePin:()=>toast('Use Firebase account password.'),clearDemo:()=>toast('No demo records.'),wipe:()=>toast('Bulk deletion disabled.'),
 addTpl:()=>modal(`<h2>Add festival template</h2><label class="f" for="tp-n">Template name</label><input class="in" id="tp-n" placeholder="Holi wishes"><label class="f" for="tp-m">Message</label><textarea class="in" id="tp-m" rows="4" maxlength="240"></textarea><div class="err" id="m-err"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-a="saveTpl">Save template</button><button class="btn alt" data-a="closeM">Cancel</button></div>`),
 saveTpl:()=>{const n=tick('tp-n').trim(),m=tick('tp-m').trim();if(!n||!m){$('#m-err').textContent='Name and message are required.';return}const T=RM.templates();T.unshift({id:uid('t'),name:n,festival:n,msg:m,active:true});RM.saveTemplates(T);closeM();refresh();toast('Template added')},
 tplTog:el=>{RM.saveTemplates(RM.templates().map(x=>x.id===el.dataset.id?Object.assign({},x,{active:!x.active}):x));refresh()},
 tplDel:el=>{RM.saveTemplates(RM.templates().filter(x=>x.id!==el.dataset.id));refresh()},
 sendN:()=>{const t=tick('nt').trim(),m=tick('nm').trim();if(!t||!m){$('#n-err').textContent='Title and message are both required.';return}const N=RM.notifications();N.push({id:uid('n'),title:t,message:m,ts:Date.now()});RM.saveNotifications(N);refresh();toast('Sent to all users')},
 vdAdd:()=>{const n=tick('vdn').trim(),a=Number(tick('vda'));if(!n||!(a>0)){toast('Enter a vendor name and daily amount');return}const s=RM.settings();s.vendorDefaults.push({name:n,amt:a});RM.saveSettings(s);refresh()},
 vdDel:el=>{const s=RM.settings();s.vendorDefaults.splice(Number(el.dataset.v),1);RM.saveSettings(s);refresh()},
 csvUsers:()=>csvDown('rozmate-users.csv',[['Name','Phone','Email','Plan','Status','Joined']].concat(RM.users().map(u=>[u.name,u.phone,u.email,isPrem(u)?'Premium':'Free',u.status,new Date(u.joined).toISOString().slice(0,10)]))),
 csvPay:()=>csvDown('rozmate-payments.csv',[['Txn','User','Plan','Amount','Method','Status','Date']].concat(RM.payments().map(p=>[p.txn,p.user,p.plan,p.amount,p.method,p.status,new Date(p.ts).toISOString()])))
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.tagName==='FORM')return;const f=ACT[el.dataset.a];if(f){if(el.type==='submit')e.preventDefault();f(el,e)}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.dataset.a==='login')doLogin()});
document.addEventListener('input',e=>{if(e.target.id==='uq'){A.uq=e.target.value;const pos=e.target.selectionStart;refresh();const n=$('#uq');if(n){n.focus();n.setSelectionRange(pos,pos)}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeM()});
window.addEventListener('storage',e=>{if(A.in&&e.key&&e.key.indexOf('rozmate.v1.')===0&&!$('#modal').children.length&&document.activeElement&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))refresh()});
render();
FB.auth.onAuthStateChanged(async fu=>{if(fu&&!busy&&!A.in){busy=true;try{await connectAdmin(fu);}catch(e){await FB.auth.signOut();stop();A.in=false;render();$('#l-err').textContent=e.message;}finally{busy=false;}}});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});

})();
