
(function(){
'use strict';
const {esc,money,ymd,pad,uid,hash}=RM;
const $=s=>document.querySelector(s);
const IC={
 home:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
 spend:'<path d="M3 7h16a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M3 7l12-4v4"/><circle cx="16.5" cy="14" r="1.2"/>',
 vendors:'<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 005.3 0 2.7 2.7 0 005.4 0A2.7 2.7 0 0020 9"/><path d="M5 12v8h14v-8"/><path d="M10 20v-4h4v4"/>',
 bills:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
 more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
 bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
 scan:'<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><path d="M7 12h10"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 tasks:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 fam:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0112 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 015 5"/>',
 crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
 gift:'<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8c-3 0-4-4-1.5-4S12 8 12 8zm0 0c3 0 4-4 1.5-4S12 8 12 8z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 dl:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 chev:'<path d="M9 5l7 7-7 7"/>'};
Object.assign(IC,{income:'<path d="M4 5h16v14H4zM8 12h8m-4-4v8"/>',chart:'<path d="M4 19V5m0 14h16M8 15v-4m5 4V7m5 8v-6"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',repeat:'<path d="M4 10V7h15l-3-3m4 10v3H5l3 3"/>',moon:'<path d="M20 15A9 9 0 019 4a9 9 0 1011 11z"/>',chat:'<path d="M4 4h16v12H9l-5 4zM8 9h8m-8 3h5"/>',undo:'<path d="M9 5l-5 5 5 5M4 10h10a5 5 0 010 10"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',food:'<path d="M5 3v7a3 3 0 006 0V3M8 3v18M18 3c-3 3-3 8 0 9v9"/>',groc:'<path d="M3 10h18l-2 10H5zM7 10l5-7 5 7M9 14v3m6-3v3"/>',trans:'<path d="M4 16v-5l3-6h10l3 6v5H4zm0 0v3m16-3v3M7 12h2m6 0h2"/>',health:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',shop:'<path d="M5 8h14l2 13H3zM9 9V6a3 3 0 016 0v3"/>',edu:'<path d="m2 9 10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6"/>'});
const svg=(n,sw)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw||1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- state ---------- */
let lang=RM.get('lang','English'); if(!I18N[lang])lang='English';
const t=k=>(I18N[lang]&&I18N[lang][k])||I18N.English[k]||k;
const locale=()=>LANG_META[lang][1];
let S={user:null,data:null,view:'home',exFilter:'month',cal:null,calSel:RM.today(),authView:'welcome',otpStage:0,otpId:''};
const CATS=['food','groc','trans','bills','health','shop','edu','other','emi','rent','insurance'];
const catName=c=>(S.data?.customCategories||[]).find(x=>x.id===c)?.name||({emi:'EMI',rent:'Rent',insurance:'Insurance'})[c]||t('cat_'+c);

function toast(m){const e=$('#toast');e.textContent=m;e.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.display='none',2400)}
function dKey(id){return 'data.'+id}
function newData(){return {expenses:[],vendors:[],bills:[],tasks:[],family:[],budget:RM.settings().budgetDefault,notifSeen:0,incomes:[],customCategories:[],categoryBudgets:{},goals:[],udhar:[],recurring:[],deletedExpenses:[],theme:'system'}}
function loadData(id){const d=RM.get(dKey(id),null);return d?Object.assign(newData(),d):newData()}
function save(){if(!S.user||S.user.status==='Blocked')return;const id=S.user.id, value=JSON.parse(JSON.stringify(S.data));pendingWrites++;writeQueue=writeQueue.then(()=>FB.db.collection('ledgers').doc(id).set({value})).catch(cloudError).finally(()=>{pendingWrites--;});}
function me(){const u=RM.users().find(x=>x.id===(S.user&&S.user.id));return u||S.user}
function isPremium(u){u=u||me();if(!u)return false;return (u.plan==='Premium'&&(!u.premiumUntil||u.premiumUntil>Date.now()))||(u.trialEnd&&u.trialEnd>Date.now())}
function daysLeft(ts){return Math.max(0,Math.ceil((ts-Date.now())/864e5))}
function touch(){}

/* ---------- money helpers ---------- */
function lastDay(y,m){return new Date(y,m,0).getDate()}
function vendorOn(v,date){return date>=v.start&&date<=RM.today()&&v.log[date]!=='no'&&!(v.vacations||[]).some(x=>date>=x.from&&date<=x.to)}
function vendorAmount(v,date){const rate=(v.rates||[]).filter(x=>x.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0]?.amount??v.amt;return vendorOn(v,date)?rate*((v.quantities||{})[date]??1):0;}
function vendorMonth(v,ym){
  const [y,m]=ym.split('-').map(Number);let n=0;
  for(let d=1;d<=lastDay(y,m);d++){const k=ym+'-'+pad(d);n+=vendorAmount(v,k)}
  return n}
function spendOf(prefix){
  let s=0;const d=S.data;
  d.expenses.forEach(e=>{if(e.date.startsWith(prefix))s+=e.amt});
  d.vendors.forEach(v=>{s+=prefix.length===10?vendorAmount(v,prefix):vendorMonth(v,prefix)});
  return s}
function itemsOn(date){
  const a=S.data.expenses.filter(e=>e.date===date).map(e=>({note:e.note,amt:e.amt,kind:'e',id:e.id}));
  S.data.vendors.forEach(v=>{if(vendorOn(v,date))a.push({note:v.name,amt:vendorAmount(v,date),kind:'v'})});
  return a}
function fmtDate(s,opt){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(locale(),opt||{day:'numeric',month:'short'})}
function diffDays(s){const [y,m,d]=s.split('-').map(Number);const a=new Date(y,m-1,d),b=new Date();b.setHours(0,0,0,0);return Math.round((a-b)/864e5)}
function addMonth(s){const [y,m,d]=s.split('-').map(Number);const dt=new Date(y,m,Math.min(d,lastDay(y+(m===12?1:0),(m%12)+1)));return ymd(dt)}

/* ---------- gate ---------- */
function gate(){
  const st=RM.settings();
  if(st.maintenance){return `<div class="full"><img src="icons/icon-192.png" width="84" height="84" alt="" style="border-radius:22px"><h1 style="margin-top:18px">We're updating RozMate</h1><p class="mut" style="max-width:280px">Your data is safe. Please try again in a few minutes.</p><button class="btn sm" data-act="reload" style="margin-top:12px">Try again</button></div>`}
  if(S.user){const u=me();if(u&&u.status==='Blocked'){return `<div class="full"><h1>Account blocked</h1><p class="mut" style="max-width:290px">Your account has been blocked by the RozMate team. Contact support to get it restored.</p><button class="btn sm" data-act="logout" style="margin-top:12px">${esc(t('logout'))}</button></div>`}}
  return ''}

/* ---------- render shell ---------- */
function render(){
  applyTheme();const g=gate();
  if(S.user&&!RM.users().find(x=>x.id===S.user.id)){S.user=null;RM.del('session')}
  const root=$('#root');
  if(!S.user){root.innerHTML=authHTML()+g;return}
  const u=me(),notifs=unseen();
  const tabs=[['home','home'],['spend','spend'],['vendors','vendors'],['bills','bills'],['more','more']];
  root.innerHTML=`<header class="top"><img src="icons/icon-192.png" alt=""><b>RozMate</b>
   <button class="ibtn" data-act="notifs" aria-label="${esc(t('notifications'))}">${svg('bell')}${notifs?`<span class="dot">${notifs}</span>`:''}</button>
   <button class="ibtn" data-act="lang" aria-label="${esc(t('language'))}">${svg('globe')}</button></header>
   <main id="view">${viewHTML()}</main>
   <nav class="tabs">${tabs.map(([id,ic])=>`<button data-act="go" data-v="${id}" class="${tabOn(id)?'on':''}">${svg(ic)}<span>${esc(t(id==='spend'?'spend':id))}</span></button>`).join('')}</nav>${g}`;
  window.scrollTo(0,0)}
function tabOn(id){const sub=['tasks','calendar','family','premium','wishes','finance'];return S.view===id||(id==='more'&&sub.includes(S.view))}
function renderView(keepScroll){applyTheme();const y=window.scrollY;const v=$('#view');if(!v){render();return}v.innerHTML=viewHTML();
  document.querySelectorAll('nav.tabs button').forEach(b=>b.classList.toggle('on',tabOn(b.dataset.v)));if(keepScroll)window.scrollTo(0,y);else window.scrollTo(0,0)}
function viewHTML(){const f={home:vHome,spend:vSpend,vendors:vVendors,bills:vBills,more:vMore,tasks:vTasks,calendar:vCal,family:vFamily,premium:vPremium,wishes:vWishes,finance:vFinance}[S.view]||vHome;return f()}
function go(v){S.view=v;renderView()}
function sec(title,btn){return `<div class="sec"><h2>${esc(title)}</h2>${btn||''}</div>`}
function addBtn(act,label){return `<button class="btn sm" data-act="${act}">${svg('plus',2.4).replace('<svg','<svg width="16" height="16"')} ${esc(label)}</button>`}
function empty(){return `<div class="empty">${esc(t('empty'))}</div>`}

/* ---------- sheets ---------- */
function sheet(title,body){$('#sheet').innerHTML=`<div class="sheetbg" data-act="sheetbg"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd"><h2>${esc(title)}</h2><button class="ibtn" data-act="close" aria-label="Close">${svg('x')}</button></div>${body}</div></div>`;
  const f=$('#sheet input,#sheet select');if(f&&matchMedia('(pointer:fine)').matches)f.focus()}
function closeSheet(){$('#sheet').innerHTML=''}

/* ---------- auth ---------- */
function authHTML(){
  const a=S.authView,L=langChip();
  if(a==='welcome')return `<div class="auth welcome"><div class="welcome-top"><img src="icons/icon-192.png" alt=""><b>RozMate</b>${L}</div>
    <div class="welcome-art"><img src="assets/welcome.webp" alt="A smiling person using a smartphone"><div class="hero-float"><span class="hero-rupee">₹</span><div><b>Your daily khata</b><small>Expenses • Vendors • Bills</small></div></div></div>
    <div class="welcome-copy"><span class="eyebrow">EVERYDAY MONEY, SIMPLIFIED</span><h1>Make every<br>rupee count.</h1><p>Track daily expenses, bills and vendors. Build better money habits, one day at a time.</p></div>
    <div class="stack"><button class="btn" data-act="auth" data-v="signup">${esc(t('signup'))} <span aria-hidden="true">→</span></button><button class="btn alt" data-act="auth" data-v="login">${esc(t('login'))}</button></div></div>`;
  if(a==='login')return `<div class="auth"><div style="display:flex;justify-content:space-between;align-items:center"><button class="ibtn" data-act="auth" data-v="welcome" aria-label="Back">${svg('chev').replace('<svg','<svg style="transform:scaleX(-1)"')}</button>${L}</div>
   <h1 style="margin-top:22px">${esc(t('login'))}</h1><p class="mut">Welcome back. Pick up where you left off.</p>
   <label class="f" for="a-email">Email</label><input class="in" id="a-email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com">
   <label class="f" for="a-pass">Password</label><input class="in" id="a-pass" type="password" autocomplete="current-password" placeholder="••••••">
   <div class="err" id="a-err" role="alert"></div>
   <div class="stack"><button class="btn" data-act="doLogin">${esc(t('login'))}</button></div>
   <p style="text-align:center;margin-top:16px"><button class="pill" data-act="forgot">Forgot password?</button> <button class="pill" data-act="auth" data-v="signup">${esc(t('signup'))}</button></p></div>`;
  if(a==='signup')return `<div class="auth"><div style="display:flex;justify-content:space-between;align-items:center"><button class="ibtn" data-act="auth" data-v="welcome" aria-label="Back">${svg('chev').replace('<svg','<svg style="transform:scaleX(-1)"')}</button>${L}</div>
   <h1 style="margin-top:22px">${esc(t('signup'))}</h1><p class="mut">Free for ${RM.settings().trialDays} days with every Premium feature. No card needed.</p>
   <label class="f" for="s-name">${esc(t('name'))}</label><input class="in" id="s-name" autocomplete="name" placeholder="Harish Patil">
   <label class="f" for="s-email">Email</label><input class="in" id="s-email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com">
   <label class="f" for="s-phone">Phone number</label><input class="in" id="s-phone" type="tel" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number">
   <label class="f" for="s-pass">Password</label><input class="in" id="s-pass" type="password" autocomplete="new-password" placeholder="At least 6 characters">
   <label style="display:flex;gap:10px;align-items:center;margin:14px 0 0;font-size:13px"><input type="checkbox" id="s-terms" style="width:20px;height:20px"> I agree to use dummy data for this beta test</label>
   <div class="err" id="a-err" role="alert"></div>
   <button class="btn" data-act="doSignup">${esc(t('signup'))}</button>
   <p style="text-align:center" class="mut">Already have an account? <button class="pill" data-act="auth" data-v="login">${esc(t('login'))}</button></p></div>`;
  if(a==='otp')return `<div class="auth"><div style="display:flex;justify-content:space-between;align-items:center"><button class="ibtn" data-act="auth" data-v="login" aria-label="Back">${svg('chev').replace('<svg','<svg style="transform:scaleX(-1)"')}</button>${L}</div>
   <h1 style="margin-top:22px">${S.otpStage?'Enter the code':(S.otpKind==='gmail'?'Continue with Gmail':'Continue with phone')}</h1>
   ${S.otpStage?`<p class="mut">We sent a 4-digit code to ${esc(S.otpId)}. In this demo the code is <b>1234</b>.</p>
     <div class="otp">${[0,1,2,3].map(i=>`<input class="in" inputmode="numeric" maxlength="1" data-otp="${i}" aria-label="Digit ${i+1}">`).join('')}</div>
     <div class="err" id="a-err" role="alert"></div><button class="btn" data-act="otpVerify">Verify and continue</button>`
   :`<label class="f" for="o-id">${S.otpKind==='gmail'?'Gmail address':'Mobile number'}</label>
     <input class="in" id="o-id" ${S.otpKind==='gmail'?'type="email" inputmode="email" placeholder="you@gmail.com"':'type="tel" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number"'}>
     <div class="err" id="a-err" role="alert"></div><button class="btn" data-act="otpSend">Send code</button>`}</div>`;
  return ''}
function langChip(){return `<button class="pill" data-act="lang">${svg('globe').replace('<svg','<svg width="16" height="16" style="vertical-align:-3px"')} ${esc(LANG_META[lang][0])}</button>`}
function setErr(m){const e=$('#a-err');if(e)e.textContent=m}
function emailOk(e){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)}
let unsub=[], busy=false, epoch=0, writeQueue=Promise.resolve(), pendingWrites=0;
function clearListeners(){unsub.forEach(f=>f());unsub=[];epoch++;}
function cloudError(e){console.error(e);toast('Cloud sync failed. Check connection or contact support.');}
function showProfile(p){RM.saveUsers([p]);S.user=p;if(p.status==='Blocked'){S.data=newData();closeSheet();render();}}
async function connectUser(fu, signup){
 clearListeners(); const generation=epoch;
 const ref=FB.db.collection('users').doc(fu.uid), ledger=FB.db.collection('ledgers').doc(fu.uid);
 const settings=await FB.db.collection('publicConfig').doc('settings').get();
 if(settings.exists)RM.set('settings',settings.data().value);
 let snap=await ref.get();
 if(!snap.exists){if(!signup)throw Error('Profile not created. Contact support.');
 const now=Date.now(),days=Math.min(365,Math.max(0,RM.settings().trialDays));
 await ref.set({id:fu.uid,name:signup.name,email:fu.email,phone:signup.phone,plan:'Free',premiumUntil:null,trialEnd:now+days*864e5,joined:now,lastActive:now,status:'Active'});snap=await ref.get();}
 if(generation!==epoch)return;
 const profile=snap.data(); if(profile.status==='Blocked')throw Error('Account blocked. Contact support.');
 const data=await ledger.get(); if(generation!==epoch)return;
 RM.saveUsers([profile]);S.user=profile;S.data=data.exists?Object.assign(newData(),data.data().value):newData();S.view='home';
 await ref.update({lastActive:Date.now()});
 for(const key of ['settings','templates','notifications'])unsub.push(FB.db.collection('publicConfig').doc(key).onSnapshot(s=>{if(s.exists)RM.set(key,s.data().value);if(S.user&&!$('#sheet').children.length)render();},cloudError));
 unsub.push(ref.onSnapshot(s=>{if(s.exists&&S.user){const before=S.user.status;showProfile(s.data());if(before!==S.user.status)render();}},cloudError));
 unsub.push(ledger.onSnapshot(s=>{if(s.exists&&S.user&&!s.metadata.hasPendingWrites&&!pendingWrites){S.data=Object.assign(newData(),s.data().value);if(!$('#sheet').children.length&&S.user.status!=='Blocked')renderView(true);}},cloudError));
 render();
}
async function doLogin(){if(busy)return;busy=true;try{const c=await FB.auth.signInWithEmailAndPassword($('#a-email').value.trim(),$('#a-pass').value);await connectUser(c.user);}catch(e){await FB.auth.signOut();clearListeners();S.user=null;S.data=null;render();setErr(e.message);}finally{busy=false;}}
async function doSignup(){if(busy)return;const name=$('#s-name').value.trim(),email=$('#s-email').value.trim(),phone=$('#s-phone').value.trim(),pw=$('#s-pass').value;if(name.length<2||!emailOk(email)||!/^\d{10}$/.test(phone)||pw.length<6||!$('#s-terms').checked)return setErr('Check name, email, phone, password and consent.');busy=true;try{const c=await FB.auth.createUserWithEmailAndPassword(email,pw);await connectUser(c.user,{name,phone});toast('Welcome to RozMate!');}catch(e){await FB.auth.signOut();clearListeners();S.user=null;S.data=null;render();setErr(e.message);}finally{busy=false;}}
function forgot(){sheet('Reset password',`<label class="f" for="r-em">Email</label><input class="in" id="r-em" type="email"><div class="err" id="r-err"></div><button class="btn" data-act="doReset">Send reset email</button>`)}
async function doReset(){try{await FB.auth.sendPasswordResetEmail($('#r-em').value.trim());closeSheet();toast('If the account exists, check your email.');}catch(e){$('#r-err').textContent=e.message;}}
function demoAccount(){setErr('Demo login disabled.');}function otpSend(){setErr('OTP not available.');}function otpVerify(){setErr('OTP not available.');}
async function logout(){await writeQueue;clearListeners();await FB.auth.signOut();RM.saveUsers([]);S.user=null;S.data=null;S.search='';S.from='';S.to='';S.reportText='';S.authView='welcome';closeSheet();render();}

/* ---------- views ---------- */
function greet(){const h=new Date().getHours();return t(h<12?'gm':h<17?'ga':'ge')}
function toolTile(act,ic,label,tone){return `<button class="tool-tile" data-act="${act}"><span class="mini-icon tone-${tone}">${svg(ic)}</span><span>${esc(label)}</span></button>`}
function recentItems31(){const d=S.data,td=RM.today();const rows=d.expenses.map(e=>({...e,kind:'e'}));for(let k=0;k<7;k++){const dt=new Date();dt.setDate(dt.getDate()-k);const date=ymd(dt);d.vendors.forEach(v=>{if(vendorOn(v,date))rows.push({note:v.name,amt:vendorAmount(v,date),date,kind:'v'})})}return rows.sort((a,b)=>b.date.localeCompare(a.date));}
function chart31(entries,total,period){const colors=['#49cbb2','#f5b95f','#83aafa','#ef879e','#b5a0f4','#9bd17a'];let off=0;const arcs=entries.map(([c,v],i)=>{const len=v/total*100;const gap=entries.length>1?Math.min(1.8,len*.22):0;const a=`<circle cx="80" cy="80" r="61" pathLength="100" fill="none" stroke="${colors[i%colors.length]}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${Math.max(0,len-gap)} ${100-Math.max(0,len-gap)}" stroke-dashoffset="${-off-gap/2}" transform="rotate(-90 80 80)"/>`;off+=len;return a}).join('');return `<div class="analytics-glass chart31"><div class="chart-title"><b>Spending breakdown</b><span class="month-tag">${esc(period)}</span></div><div class="chart-body"><div class="ring31"><svg viewBox="0 0 160 160" role="img" aria-label="Spending ${esc(money(total))}"><circle cx="80" cy="80" r="61" fill="none" stroke="var(--line)" stroke-width="14"/>${arcs}</svg><div><small>Total spent</small><strong>${money(total)}</strong></div></div><div class="legend31">${entries.length?entries.map(([c,v],i)=>`<div><i style="background:${colors[i%colors.length]}"></i><span>${esc(c==='vendors'?t('vendors'):catName(c))}<small>${money(v)}</small></span><b>${Math.round(v/total*100)}%</b></div>`).join(''):'<span class="mut">No spending in this period.</span>'}</div></div></div>`}
function vHome(){
  const st=RM.settings(),u=me(),td=RM.today(),ym=td.slice(0,7),d=S.data;
  const todayItems=itemsOn(td),tTot=todayItems.reduce((a,b)=>a+b.amt,0),mTot=spendOf(ym),pct=d.budget?Math.min(100,Math.round(mTot/d.budget*100)):0;
  const bars=pct>=100?'bad':pct>=80?'warn':'';
  const bills=d.bills.filter(b=>!b.paid).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,3);
  const trial=!(u.plan==='Premium')&&u.trialEnd&&u.trialEnd>Date.now();
  const ann=st.announcementOn&&st.announcement?`<div class="banner" role="note">📢 ${esc(st.announcement)}</div>`:'';
  return `${ann}
   <div class="greeting"><div><div class="mut">${esc(greet())},</div><h1>${esc((u.name||'').split(' ')[0]||'RozMate')} <span class="hello">✦</span></h1><p class="mut">Your money, in focus.</p></div><button class="month-tag" data-act="analytics3">${svg('cal')} ${esc(fmtDate(td,{month:'short',year:'numeric'}))}</button></div>
   <div class="balance-wrap"><div class="balance-card"><div class="balance-head"><span>Monthly income less spending</span><span class="balance-icon">${svg('spend')}</span></div><div class="balance-amount tnum">${money(sumIncome(ym)-mTot)}</div><div class="balance-date">Recorded income minus spending</div><div class="balance-bottom"><div><small>↙ Income</small><b>${money(sumIncome(ym))}</b></div><div><small>↗ Spending</small><b>${money(mTot)}</b></div></div></div></div>
   <div class="today-strip"><span class="mini-icon tone-amber">${svg('cal')}</span><div><b>${esc(t('todaySpend'))}</b><small>${esc(fmtDate(td,{weekday:'short',day:'numeric',month:'short'}))}</small></div><strong>${money(tTot)}</strong></div>
   <div class="quick-grid">${[['addExpense','plus',t('addExpense'),'mint'],['income3','income','Income','blue'],['voice','mic',t('voice'),'rose'],['scan','scan',t('scanBill'),'amber']].map(([act,ic,label,tone])=>toolTile(act,ic,label,tone)).join('')}</div>
   <div class="section-link"><button class="lnk" data-act="go" data-v="finance">All finance tools ${svg('chev')}</button></div>
   ${trial?`<div class="trial"><b>Premium trial: ${daysLeft(u.trialEnd)} ${esc(t('days'))} left</b><button data-act="go" data-v="premium">${esc(t('upgrade'))}</button></div>`:''}
   ${sec('Recent expenses',`<button class="lnk" data-act="go" data-v="spend">See all →</button>`)}
   <div class="list recent-list">${recentItems31().slice(0,4).map(i=>`<div class="it"><span class="category-icon ${i.kind==='v'?'vendor-tone':'expense-tone'}">${svg(i.kind==='v'?'vendors':'spend')}</span><div class="g"><b>${esc(i.note||'Expense')}</b><span class="mut">${esc(i.kind==='v'?t('vendors'):fmtDate(i.date))}</span></div><span class="amt">${money(i.amt)}</span>${i.kind==='e'?`<button class="x" data-act="expenseMenu" data-id="${esc(i.id)}" aria-label="Expense options">⋮</button>`:''}</div>`).join('')||empty()}</div>
   ${sec(t('thisMonth'),`<button class="lnk" data-act="budget">${esc(t('budget'))}</button>`)}
   <div class="budget-glass"><div class="budget-line"><b class="tnum">${money(mTot)}</b><span class="mut tnum">${money(d.budget)} · ${d.budget>=mTot?money(d.budget-mTot)+' '+esc(t('left')):money(mTot-d.budget)+' '+esc(t('over'))}</span></div><div class="bar ${bars}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>${pct>=80?`<p class="mut">${pct>=100?'You are over budget this month.':'You have used '+pct+'% of this month’s budget.'}</p>`:''}</div>
   ${sec(t('vendors'),`<button class="lnk" data-act="go" data-v="vendors">${esc(t('more'))} →</button>`)}
   <div class="list">${d.vendors.map(v=>vendorRow(v,false)).join('')||empty()}</div>
   ${sec(t('bills'),`<button class="lnk" data-act="go" data-v="bills">${esc(t('more'))} →</button>`)}
   <div class="list">${bills.map(billRow).join('')||empty()}</div>`}
function vendorRow(v,full){
  const td=RM.today(),got=vendorOn(v,td);
  return `<div class="it"><span class="category-icon vendor-tone">${svg('vendors')}</span><div class="g"><b>${esc(v.name)}</b><span class="mut tnum">${money(v.amt)} ${esc(t('perDay'))}${full?` · ${money(vendorMonth(v,td.slice(0,7)))} ${esc(t('thisMonth')).toLowerCase()}`:''}</span></div>
   <button class="pill ${got?'on':''}" data-act="vToggle" data-id="${v.id}" aria-pressed="${got}">${got?'✓ '+esc(t('received')):esc(t('missed'))}</button>
   ${full?`<button class="x" data-act="vendor3" data-id="${esc(v.id)}" aria-label="Vendor options">⋮</button><button class="x" data-act="vDel" data-id="${v.id}" aria-label="${esc(t('delete'))}">${svg('x')}</button>`:''}</div>`}
function billRow(b){
  const n=diffDays(b.due);let chip;
  if(b.paid)chip=`<span class="chip ok">${esc(t('paid'))}</span>`;
  else if(n<0)chip=`<span class="chip red">${esc(t('overdue'))} ${-n} ${esc(t('days'))}</span>`;
  else if(n===0)chip=`<span class="chip red">${esc(t('today'))}</span>`;
  else chip=`<span class="chip ${n<=3?'amber':''}">${esc(t('dueIn'))} ${n} ${esc(t('days'))}</span>`;
  return `<div class="it ${b.paid?'done':''}"><span class="category-icon bill-tone">${svg('bills')}</span><div class="g"><b>${esc(b.name)}</b><span class="mut">${esc(fmtDate(b.due))}${b.rec?' · '+esc(t('monthly')):''}</span></div>
   <div style="text-align:right"><div class="amt">${money(b.amt)}</div>${chip}</div>
   ${b.paid?`<button class="x" data-act="bDel" data-id="${b.id}" aria-label="${esc(t('delete'))}">${svg('x')}</button>`:`<button class="pill on" data-act="bPay" data-id="${b.id}">${esc(t('markPaid'))}</button>`}</div>`}
function vSpend(){
  const td=RM.today(),ym=td.slice(0,7),f=S.exFilter,d=S.data;
  let list=d.expenses.slice();
  if(S.search)list=list.filter(e=>(e.note+' '+catName(e.cat)+' '+(e.method||'')).toLowerCase().includes(S.search.toLowerCase()));if(S.from)list=list.filter(e=>e.date>=S.from);if(S.to)list=list.filter(e=>e.date<=S.to);
  if(f==='today')list=list.filter(e=>e.date===td);else if(f==='month')list=list.filter(e=>e.date.startsWith(ym));
  list.sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
  const byCat={};list.forEach(e=>byCat[e.cat]=(byCat[e.cat]||0)+e.amt);
  let vm=0;for(const v of d.vendors){if(S.search&&!v.name.toLowerCase().includes(S.search.toLowerCase()))continue;let date=v.start;while(date<=td){if((f==='all'||(f==='today'?date===td:date.startsWith(ym)))&&(!S.from||date>=S.from)&&(!S.to||date<=S.to))vm+=vendorAmount(v,date);const [yy,mm,dd]=date.split('-').map(Number);date=ymd(new Date(yy,mm-1,dd+1));}}if(vm)byCat.vendors=vm;
  const entries=Object.entries(byCat).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const total=entries.reduce((a,[,v])=>a+v,0);
  const period=f==='today'?t('today'):f==='month'?t('thisMonth'):'All time';
  const chart=chart31(entries,total,period);
  const groups={};list.forEach(e=>(groups[e.date]=groups[e.date]||[]).push(e));
  const who=id=>id==='me'?t('you'):((d.family.find(x=>x.id===id)||{}).name||t('you'));
  return `${sec(t('spend'),addBtn('addExpense',t('add')))}
   <div class="pillbar">${[['today',t('today')],['month',t('thisMonth')],['all','All']].map(([k,l])=>`<button class="pill ${f===k?'on':''}" data-act="exFilter" data-v="${k}">${esc(l)}</button>`).join('')}</div>
   ${chart}
   <div class="section-link"><button class="filter-button" data-act="filter3">${svg('search')} Search & date filters ${svg('chev')}</button></div>
   ${sec('Transactions',`<span class="mut">${list.length} manual entries</span>`)}
   ${vm?`<div class="today-strip"><span class="mini-icon tone-mint">${svg('vendors')}</span><div><b>Vendor spending</b><small>Included in overview</small></div><strong>${money(vm)}</strong></div>`:''}
   ${Object.keys(groups).map(dt=>`<div class="sec" style="margin:16px 0 0"><h3>${esc(dt===td?t('today'):fmtDate(dt,{weekday:'short',day:'numeric',month:'short'}))}</h3><span class="mut tnum">${money(groups[dt].reduce((a,b)=>a+b.amt,0))}</span></div>
     <div class="list">${groups[dt].map(e=>`<div class="it"><span class="category-icon cat-${CATS.includes(e.cat)?e.cat:'other'}">${svg(IC[e.cat]?e.cat:'spend')}</span><div class="g"><b>${esc(e.note)}</b><span class="mut">${esc(catName(e.cat))} · ${esc(e.method||'Not recorded')}${d.family.length?' · '+esc(who(e.who)):''}</span></div><span class="amt">${money(e.amt)}</span><button class="x" data-act="expenseMenu" data-id="${esc(e.id)}" aria-label="Expense options">⋮</button></div>`).join('')}</div>`).join('')||empty()}`}
function vVendors(){const d=S.data,st=RM.settings(),ym=RM.today().slice(0,7),tot=d.vendors.reduce((a,v)=>a+vendorMonth(v,ym),0);
  return `${sec(t('vendors'),addBtn('addVendor',t('add')))}
   <p class="mut" style="margin:0 0 4px">Added every day automatically. Tap “${esc(t('received'))}” if the vendor did not come.</p>
   <div class="ledger" style="margin:10px 0"><div class="l"><span class="date">${esc(t('thisMonth'))}</span><span></span></div><div class="total tnum">${money(tot)}</div></div>
   <div class="list">${d.vendors.map(v=>vendorRow(v,true)).join('')||empty()}</div>
   ${!isPremium()?`<p class="mut">Free plan: up to ${st.limits.vendors} vendors.</p>`:''}`}
function vBills(){const d=S.data,open=d.bills.filter(b=>!b.paid).sort((a,b)=>a.due.localeCompare(b.due)),paid=d.bills.filter(b=>b.paid);
  return `${sec(t('bills'),addBtn('addBill',t('add')))}<div class="list">${open.map(billRow).join('')||empty()}</div>
   ${paid.length?`${sec(t('paid'))}<div class="list">${paid.map(billRow).join('')}</div>`:''}`}
function vTasks(){const d=S.data,open=d.tasks.filter(x=>!x.done),done=d.tasks.filter(x=>x.done);
  const row=x=>`<div class="it ${x.done?'done':''}"><button class="chkbox ${x.done?'on':''}" data-act="tToggle" data-id="${x.id}" aria-label="Toggle" aria-pressed="${x.done}">${x.done?'✓':''}</button><div class="g"><b>${esc(x.text)}</b>${x.date?`<span class="mut">${esc(fmtDate(x.date))}</span>`:''}</div><button class="x" data-act="tDel" data-id="${x.id}" aria-label="${esc(t('delete'))}">${svg('x')}</button></div>`;
  return `${sec(t('tasks'),addBtn('addTask',t('add')))}<div class="list">${open.map(row).join('')||empty()}</div>${done.length?`${sec('Done')}<div class="list">${done.map(row).join('')}</div>`:''}`}
function vCal(){
  const now=new Date();if(!S.cal)S.cal={y:now.getFullYear(),m:now.getMonth()};const {y,m}=S.cal,first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),td=RM.today(),d=S.data;
  const wd=[...Array(7)].map((_,i)=>new Date(2024,0,7+i).toLocaleDateString(locale(),{weekday:'narrow'}));
  let cells='';for(let i=0;i<first;i++)cells+='<button class="e" tabindex="-1" aria-hidden="true"></button>';
  for(let i=1;i<=n;i++){const k=y+'-'+pad(m+1)+'-'+pad(i);const hasE=itemsOn(k).length>0,hasB=d.bills.some(b=>!b.paid&&b.due===k),hasT=d.tasks.some(x=>!x.done&&x.date===k);
    cells+=`<button class="${k===td?'td ':''}${k===S.calSel?'sel':''}" data-act="calSel" data-v="${k}"><span>${i}</span><span class="ds">${hasE?'<i></i>':''}${hasB?'<i class="b"></i>':''}${hasT?'<i class="t"></i>':''}</span></button>`}
  const sel=S.calSel,items=itemsOn(sel),bs=d.bills.filter(b=>b.due===sel),ts=d.tasks.filter(x=>x.date===sel);
  return `${sec(t('calendar'))}<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><button class="ibtn" data-act="calNav" data-v="-1" aria-label="Previous month">${svg('chev').replace('<svg','<svg style="transform:scaleX(-1)"')}</button><b>${esc(new Date(y,m,1).toLocaleDateString(locale(),{month:'long',year:'numeric'}))}</b><button class="ibtn" data-act="calNav" data-v="1" aria-label="Next month">${svg('chev')}</button></div>
   <div class="cal">${wd.map(w=>`<div class="wd">${esc(w)}</div>`).join('')}${cells}</div>
   <div class="sec"><h3>${esc(fmtDate(sel,{weekday:'long',day:'numeric',month:'long'}))}</h3><b class="tnum">${money(items.reduce((a,b)=>a+b.amt,0))}</b></div>
   <div class="list">${items.map(i=>`<div class="it"><div class="g"><b>${esc(i.note)}</b></div><span class="amt">${money(i.amt)}</span></div>`).join('')}${bs.map(billRow).join('')}${ts.map(x=>`<div class="it"><div class="g"><b>${esc(x.text)}</b><span class="mut">${esc(t('tasks'))}</span></div><span class="chip amber">${x.done?'✓':'•'}</span></div>`).join('')}${!items.length&&!bs.length&&!ts.length?empty():''}</div>`}
function vFamily(){const d=S.data,ym=RM.today().slice(0,7),st=RM.settings();
  const own=id=>d.expenses.filter(e=>e.date.startsWith(ym)&&e.who===id).reduce((a,b)=>a+b.amt,0);
  const row=(id,name,rel,del)=>`<div class="it"><div class="g"><b>${esc(name)}</b><span class="mut">${esc(rel)}</span></div><div style="text-align:right"><div class="amt">${money(own(id))}</div><span class="mut">${esc(t('thisMonth'))}</span></div>${del?`<button class="x" data-act="fDel" data-id="${id}" aria-label="${esc(t('delete'))}">${svg('x')}</button>`:''}</div>`;
  return `${sec(t('family'),addBtn('addMember',t('add')))}<div class="list">${row('me',(me().name||'')+' ('+t('you')+')','Owner',false)}${d.family.map(f=>row(f.id,f.name,f.rel,true)).join('')}</div>
   ${!isPremium()?`<p class="mut">Free plan: up to ${st.limits.family} family members.</p>`:''}`}
function vPremium(){
  const st=RM.settings(),u=me(),prem=isPremium(u),pm=st.priceMonthly,py=st.priceYearly,save=Math.max(0,Math.round(100-py/(pm*12)*100));
  S.plan=S.plan||'yearly';
  let status='';
  if(u.plan==='Premium'&&u.premiumUntil&&u.premiumUntil>Date.now())status=`<div class="banner" style="background:#CDEEDD;border-color:#9fd6b6;color:#12643a">Premium is active for ${daysLeft(u.premiumUntil)} more days.</div>`;
  else if(u.trialEnd&&u.trialEnd>Date.now())status=`<div class="banner">Free trial: ${daysLeft(u.trialEnd)} days left. All Premium features are open.</div>`;
  return `${sec(t('premium'))}${status}
   <div class="stack" style="margin-top:14px">
   <div class="plan ${S.plan==='yearly'?'on':''}" data-act="plan" data-v="yearly" role="radio" aria-checked="${S.plan==='yearly'}" tabindex="0"><span class="tag">Save ${save}%</span><b>${esc(t('yearly'))}</b><div class="pr tnum">${money(py)}<span class="mut" style="font-size:14px;font-weight:600"> / year</span></div><span class="mut">${money(Math.round(py/12))} a month</span></div>
   <div class="plan ${S.plan==='monthly'?'on':''}" data-act="plan" data-v="monthly" role="radio" aria-checked="${S.plan==='monthly'}" tabindex="0"><b>${esc(t('monthly'))}</b><div class="pr tnum">${money(pm)}<span class="mut" style="font-size:14px;font-weight:600"> / month</span></div></div></div>
   <ul class="chk"><li>Unlimited daily vendors</li><li>Unlimited family members</li><li>Scan bills from photos</li><li>Export expenses to CSV</li><li class="no">Free plan: ${st.limits.vendors} vendors, ${st.limits.family} family members</li></ul>
   <button class="btn" data-act="payOpen">${prem?'Extend Premium':esc(t('upgrade'))} · ${money(S.plan==='yearly'?py:pm)}</button>
   <p class="mut" style="text-align:center">Demo payment. No real money is charged.</p>`}
function vWishes(){const tp=RM.templates().filter(x=>x.active);
  return `${sec(t('wishes'))}<p class="mut" style="margin:0">Pick a festival message and send it on WhatsApp.</p><div class="list">${tp.map(x=>`<div class="it" style="align-items:flex-start"><div class="g"><b>${esc(x.name)}</b><span class="mut">${esc(x.msg)}</span></div><button class="pill on" data-act="wish" data-id="${x.id}">${esc(t('share'))}</button></div>`).join('')||empty()}</div>`}
function vMore(){const u=me(),prem=isPremium(u);
  const it=(ic,label,act,v,extra)=>`<div class="it" data-act="${act}" data-v="${v||''}" role="button" tabindex="0">${svg(ic)}<div class="g">${esc(label)}</div>${extra||''}<span class="mut">${svg('chev').replace('<svg','<svg width="18" height="18"')}</span></div>`;
  return `<div style="padding:8px 2px 14px"><h1 style="margin:0;font-size:24px">${esc(u.name)}</h1><span class="mut">${esc(u.email||u.phone||'')}</span> <span class="chip ${prem?'ok':''}">${prem?(u.plan==='Premium'?'Premium':'Trial'):'Free'}</span></div>
   <div class="list menu">${it('spend','Finance tools','go','finance')}${it('tasks',t('tasks'),'go','tasks')}${it('cal',t('calendar'),'go','calendar')}${it('fam',t('family'),'go','family')}${it('crown',t('premium'),'go','premium')}${it('gift',t('wishes'),'go','wishes')}${it('globe',t('language'),'lang','',`<span class="mut">${esc(LANG_META[lang][0])}</span>`)}${it('dl',t('exportCsv'),'csv','',prem?'':'<span class="chip amber">Premium</span>')}${it('gear',t('settings'),'settings')}</div>`}

/* ---------- forms ---------- */
function selOpts(arr,sel){return arr.map(([v,l])=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(l)}</option>`).join('')}
function expenseForm(pre){pre=pre||{};const d=S.data;
  sheet(pre.editId?'Edit expense':t('addExpense'),`<label class="f" for="x-amt">${esc(t('amount'))} (₹)</label><input class="in" id="x-amt" type="number" inputmode="decimal" min="0" value="${esc(pre.amt||'')}" placeholder="0">
   <label class="f" for="x-note">${esc(t('note'))}</label><input class="in" id="x-note" value="${esc(pre.note||'')}" placeholder="Chai, vegetables, auto fare…">
   <div class="row2"><div><label class="f" for="x-cat">${esc(t('category'))}</label><select class="in" id="x-cat">${selOpts(CATS.map(c=>[c,catName(c)]).concat((d.customCategories||[]).map(c=>[c.id,c.name])),pre.cat||'food')}</select></div>
   <div><label class="f" for="x-date">${esc(t('dueDate').replace(/.*/,'Date'))}</label><input class="in" id="x-date" type="date" value="${esc(pre.date||RM.today())}" max="${RM.today()}"></div></div>
   ${d.family.length?`<label class="f" for="x-who">${esc(t('who'))}</label><select class="in" id="x-who">${selOpts([['me',t('you')]].concat(d.family.map(f=>[f.id,f.name])),pre.who||'me')}</select>`:''}
   <label class="f">Payment method</label><select class="in" id="x-method">${selOpts(methods.map(x=>[x,x]),pre.method||"Not recorded")}</select><div class="err" id="f-err" role="alert"></div><button class="btn" data-act="saveExpense" data-id="${esc(pre.editId||'')}">${esc(t('save'))}</button>`)}
function saveExpense(el){const amt=Number($('#x-amt').value),date=$('#x-date').value;if(!Number.isFinite(amt)||amt<=0||!date||date>RM.today())return $('#f-err').textContent='Enter a valid amount and date.';
 const old=S.data.expenses.find(e=>e.id===el.dataset.id);if(el.dataset.id&&!old)return toast('Expense no longer exists');const record={...old,id:old?.id||uid('e'),amt,note:$('#x-note').value.trim()||catName($('#x-cat').value),cat:$('#x-cat').value,date,who:($('#x-who')||{}).value||old?.who||'me',method:$('#x-method').value};if(old)Object.assign(old,record);else S.data.expenses.push(record);save();closeSheet();renderView(true);toast('Expense saved');}
function budgetForm(){sheet(t('budget'),`<label class="f" for="b-amt">${esc(t('amount'))} (₹)</label><input class="in" id="b-amt" type="number" inputmode="numeric" value="${S.data.budget}"><div class="err" id="f-err"></div><button class="btn" data-act="saveBudget">${esc(t('save'))}</button>`)}
function limitHit(kind){const st=RM.settings(),n=kind==='vendors'?S.data.vendors.length:S.data.family.length;
  if(!isPremium()&&n>=st.limits[kind]){sheet('Premium feature',`<p>The free plan allows ${st.limits[kind]} ${kind==='vendors'?'vendors':'family members'}. Upgrade to add more.</p><button class="btn" data-act="goPrem">${esc(t('upgrade'))}</button>`);return true}return false}
function vendorForm(){if(limitHit('vendors'))return;
  sheet(t('addVendor'),`<label class="f" for="v-name">${esc(t('name'))}</label><input class="in" id="v-name" placeholder="Milk, newspaper, tiffin…"><label class="f" for="v-amt">${esc(t('amount'))} ${esc(t('perDay'))} (₹)</label><input class="in" id="v-amt" type="number" inputmode="decimal" placeholder="30"><div class="err" id="f-err"></div><button class="btn" data-act="saveVendor">${esc(t('save'))}</button>`)}
function billForm(){sheet(t('addBill'),`<label class="f" for="bl-name">${esc(t('name'))}</label><input class="in" id="bl-name" placeholder="Electricity, EMI, Wi-Fi…"><div class="row2"><div><label class="f" for="bl-amt">${esc(t('amount'))} (₹)</label><input class="in" id="bl-amt" type="number" inputmode="decimal"></div><div><label class="f" for="bl-due">${esc(t('dueDate'))}</label><input class="in" id="bl-due" type="date" value="${RM.today()}"></div></div>
  <label style="display:flex;gap:10px;align-items:center;margin-top:14px"><input type="checkbox" id="bl-rec" checked style="width:20px;height:20px"> Repeats every month</label><div class="err" id="f-err"></div><button class="btn" data-act="saveBill">${esc(t('save'))}</button>`)}
function taskForm(date){sheet(t('addTask'),`<label class="f" for="tk-text">${esc(t('name'))}</label><input class="in" id="tk-text" placeholder="Pay school fees"><label class="f" for="tk-date">${esc(t('dueDate'))}</label><input class="in" id="tk-date" type="date" value="${esc(date||'')}"><div class="err" id="f-err"></div><button class="btn" data-act="saveTask">${esc(t('save'))}</button>`)}
function memberForm(){if(limitHit('family'))return;sheet(t('addMember'),`<label class="f" for="m-name">${esc(t('name'))}</label><input class="in" id="m-name"><label class="f" for="m-rel">Relation</label><select class="in" id="m-rel">${['Wife','Husband','Son','Daughter','Father','Mother','Brother','Sister','Other'].map(r=>`<option>${r}</option>`).join('')}</select><div class="err" id="f-err"></div><button class="btn" data-act="saveMember">${esc(t('save'))}</button>`)}
function langSheet(){const st=RM.settings();sheet(t('language'),`<div class="list">${RM.LANGS.filter(l=>st.langs[l]!==false).map(l=>`<div class="it" data-act="setLang" data-v="${l}" role="button" tabindex="0"><div class="g"><b>${esc(LANG_META[l][0])}</b><span class="mut">${esc(l)}</span></div>${l===lang?'<span class="chip ok">✓</span>':''}</div>`).join('')}</div><p class="mut">Menus, buttons and labels change. Longer help text stays in English in this demo.</p>`)}
function notifSheet(){const n=RM.notifications().slice().sort((a,b)=>b.ts-a.ts);
  sheet(t('notifications'),`<div class="list">${n.map(x=>`<div class="it" style="align-items:flex-start"><div class="g"><b>${esc(x.title)}</b><span>${esc(x.message)}</span><div class="mut">${esc(new Date(x.ts).toLocaleString(locale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))}</div></div></div>`).join('')||empty()}</div>`);
  S.data.notifSeen=Date.now();save();const b=document.querySelector('.top .dot');if(b)b.remove()}
function unseen(){return RM.notifications().filter(n=>n.ts>(S.data.notifSeen||0)).length}
function settingsSheet(){sheet(t('settings'),`<div class="stack"><button class="btn alt" data-act="lang">${esc(t('language'))}: ${esc(LANG_META[lang][0])}</button><button class="btn danger" data-act="resetData">Reset my data</button><button class="btn danger" data-act="delAcc">Request account deletion</button><button class="btn" data-act="logout">${esc(t('logout'))}</button></div><p class="mut" style="text-align:center">RozMate cloud beta</p>`)}
function payOpen(){toast('Payments are disabled in beta.');}function payNow(){payOpen();}

/* ---------- voice, scan, csv ---------- */
function parseVoice(txt){const m=txt.match(/(\d+(?:[.,]\d+)?)/);if(!m)return null;return {amt:parseFloat(m[1].replace(',','.')),note:txt.replace(m[0],'').replace(/rupees?|rs\.?|₹/ig,'').trim()}}
function voice(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const fallback=()=>sheet(t('voice'),`<p class="mut" style="margin-top:0">Voice is not available in this browser. Type it like you would say it, for example “chai 20”.</p><input class="in" id="vt" placeholder="chai 20"><div class="err" id="f-err"></div><button class="btn" data-act="voiceText">${esc(t('add'))}</button>`);
  if(!SR)return fallback();
  let r;try{r=new SR()}catch(e){return fallback()}
  r.lang=locale();r.interimResults=false;
  sheet(t('voice'),`<p style="text-align:center;font-size:18px;margin:20px 0">Listening… say something like “chai 20”.</p><button class="btn alt" data-act="close">${esc(t('cancel'))}</button>`);
  r.onresult=e=>{const txt=e.results[0][0].transcript,p=parseVoice(txt);closeSheet();if(p)expenseForm({amt:p.amt,note:p.note});else{toast('Heard “'+txt+'” but no amount. Try again.')}};
  r.onerror=()=>{closeSheet();fallback()};try{r.start()}catch(e){closeSheet();fallback()}}
function scan(){
  if(!isPremium()){sheet('Premium feature',`<p>Scanning bills from photos is part of Premium.</p><button class="btn" data-act="goPrem">${esc(t('upgrade'))}</button>`);return}
  const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.setAttribute('capture','environment');
  inp.onchange=()=>{const f=inp.files[0];if(!f)return;const url=URL.createObjectURL(f);
    sheet(t('scanBill'),`<img src="${url}" alt="Bill photo" style="width:100%;max-height:220px;object-fit:contain;border-radius:12px;background:#fff"><p class="mut">Demo: automatic reading of bills needs a server. Type the total from the bill below.</p>
     <label class="f" for="x-amt">${esc(t('amount'))} (₹)</label><input class="in" id="x-amt" type="number" inputmode="decimal"><label class="f" for="x-note">${esc(t('note'))}</label><input class="in" id="x-note" placeholder="Shop name">
     <input type="hidden" id="x-cat" value="groc"><input type="hidden" id="x-date" value="${RM.today()}"><div class="err" id="f-err"></div><button class="btn" data-act="saveExpense">${esc(t('save'))}</button>`)};
  inp.click()}
function csv(){
  if(!isPremium()){sheet('Premium feature',`<p>Exporting to CSV is part of Premium.</p><button class="btn" data-act="goPrem">${esc(t('upgrade'))}</button>`);return}
  const d=S.data,q=s=>'"'+String(s).replace(/"/g,'""')+'"';
  const rows=[['Date','Note','Category','Spent by','Amount']].concat(d.expenses.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=>[e.date,e.note,catName(e.cat),e.who==='me'?'You':((d.family.find(f=>f.id===e.who)||{}).name||''),e.amt]));
  const blob=new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='rozmate-expenses-'+RM.today()+'.csv';document.body.appendChild(a);a.click();a.remove();toast('Expenses exported')}

/* ---------- actions ---------- */
const ACT={
 go:el=>{closeSheet();go(el.dataset.v)},
 goPrem:()=>{closeSheet();go('premium')},
 reload:()=>location.reload(),
 sheetbg:(el,e)=>{if(e.target===el)closeSheet()},close:closeSheet,
 auth:el=>{S.authView=el.dataset.v;S.otpStage=0;render()},
 demo:demoAccount,doLogin,doSignup,forgot,doReset,
 otpStart:el=>{S.otpKind=el.dataset.v;S.otpStage=0;S.authView='otp';render()},otpSend,otpVerify,
 logout,
 lang:langSheet,setLang:el=>{lang=el.dataset.v;RM.set('lang',lang);closeSheet();render()},
 notifs:notifSheet,settings:settingsSheet,
 addExpense:()=>expenseForm(),saveExpense,budget:budgetForm,
 saveBudget:()=>{const v=parseFloat($('#b-amt').value);if(!(v>0))return $('#f-err').textContent='Enter a budget above 0.';S.data.budget=v;save();closeSheet();renderView(true)},
 exFilter:el=>{S.exFilter=el.dataset.v;renderView(true)},
 exDel:el=>{S.data.expenses=S.data.expenses.filter(e=>e.id!==el.dataset.id);save();renderView(true);toast('Deleted')},
 addVendor:vendorForm,
 saveVendor:()=>{const n=$('#v-name').value.trim(),a=parseFloat($('#v-amt').value);if(!n)return $('#f-err').textContent='Enter a vendor name.';if(!(a>0))return $('#f-err').textContent='Enter the daily amount.';
   S.data.vendors.push({id:uid('v'),name:n,amt:a,start:RM.today(),log:{}});save();closeSheet();renderView(true);toast(n+' added')},
 vToggle:el=>{const v=S.data.vendors.find(x=>x.id===el.dataset.id),td=RM.today();if(v.log[td]==='no')delete v.log[td];else v.log[td]='no';save();renderView(true);toast(v.log[td]==='no'?v.name+': not received today':v.name+': received')},
 vDel:el=>{S.data.vendors=S.data.vendors.filter(x=>x.id!==el.dataset.id);save();renderView(true)},
 addBill:billForm,
 saveBill:()=>{const n=$('#bl-name').value.trim(),a=parseFloat($('#bl-amt').value),d=$('#bl-due').value;if(!n)return $('#f-err').textContent='Enter a bill name.';if(!(a>0))return $('#f-err').textContent='Enter the bill amount.';if(!d)return $('#f-err').textContent='Pick a due date.';
   S.data.bills.push({id:uid('b'),name:n,amt:a,due:d,rec:$('#bl-rec').checked,paid:false});save();closeSheet();renderView(true);toast(n+' added')},
 bPay:el=>{const b=S.data.bills.find(x=>x.id===el.dataset.id);S.data.expenses.push({id:uid('e'),amt:b.amt,note:b.name,cat:'bills',date:RM.today(),who:'me'});
   if(b.rec)b.due=addMonth(b.due);else b.paid=true;save();renderView(true);toast(b.name+' paid'+(b.rec?'. Next due '+fmtDate(b.due):''))},
 bDel:el=>{S.data.bills=S.data.bills.filter(x=>x.id!==el.dataset.id);save();renderView(true)},
 addTask:el=>taskForm(el.dataset.date),
 saveTask:()=>{const x=$('#tk-text').value.trim();if(!x)return $('#f-err').textContent='Enter the task.';S.data.tasks.push({id:uid('t'),text:x,done:false,date:$('#tk-date').value||''});save();closeSheet();renderView(true)},
 tToggle:el=>{const x=S.data.tasks.find(y=>y.id===el.dataset.id);x.done=!x.done;save();renderView(true)},
 tDel:el=>{S.data.tasks=S.data.tasks.filter(y=>y.id!==el.dataset.id);save();renderView(true)},
 calSel:el=>{S.calSel=el.dataset.v;renderView(true)},
 calNav:el=>{const c=S.cal;let m=c.m+Number(el.dataset.v),y=c.y;if(m<0){m=11;y--}if(m>11){m=0;y++}S.cal={y,m};renderView(true)},
 addMember:memberForm,
 saveMember:()=>{const n=$('#m-name').value.trim();if(!n)return $('#f-err').textContent='Enter a name.';S.data.family.push({id:uid('f'),name:n,rel:$('#m-rel').value});save();closeSheet();renderView(true)},
 fDel:el=>{S.data.family=S.data.family.filter(f=>f.id!==el.dataset.id);S.data.expenses.forEach(e=>{if(e.who===el.dataset.id)e.who='me'});save();renderView(true)},
 plan:el=>{S.plan=el.dataset.v;renderView(true)},payOpen,payNow,
 payMethod:el=>{document.querySelectorAll('[data-act=payMethod]').forEach(b=>{b.classList.toggle('on',b===el);b.setAttribute('aria-checked',b===el)});$('#paybtn').dataset.m=el.dataset.v},
 voice,voiceText:()=>{const p=parseVoice($('#vt').value||'');if(!p)return $('#f-err').textContent='Include an amount, like “chai 20”.';expenseForm({amt:p.amt,note:p.note})},
 scan,csv,
 wish:el=>{const x=RM.templates().find(y=>y.id===el.dataset.id);if(!x)return;if(navigator.share){navigator.share({text:x.msg}).catch(()=>{})}else window.open('https://wa.me/?text='+encodeURIComponent(x.msg),'_blank')},
 resetData:()=>{if(!confirm('Permanently reset your entire ledger? Export a backup first.'))return;S.data=newData();const st=RM.settings();S.data.vendors=st.vendorDefaults.map(v=>({id:uid('v'),name:v.name,amt:v.amt,start:RM.today(),log:{}}));save();closeSheet();go('home');toast('Your data was reset')},
 delAcc:()=>toast('Contact support to delete your account.')
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const f=ACT[el.dataset.act];if(f)f(el,e)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button],[role=radio]')){e.preventDefault();e.target.click()}
  if(e.key==='Escape')closeSheet();
  if(e.key==='Enter'&&e.target.matches('.auth .in')){const b=e.target.closest('.auth').querySelector('.btn:not(.alt):not(.ghost)');if(b)b.click()}});
document.addEventListener('input',e=>{const o=e.target.dataset&&e.target.dataset.otp;if(o!==undefined){const i=Number(o);if(e.target.value&&i<3)document.querySelector('[data-otp="'+(i+1)+'"]').focus()}});
window.addEventListener('storage',e=>{if(e.key&&e.key.indexOf('rozmate.v1.')===0&&!e.key.endsWith('lang')){if($('#sheet').children.length)return;render()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.user&&!$('#sheet').children.length)render()});

/* RozMate 3.0 beta extensions; existing ledger schema retained. */
const methods=['Not recorded','Cash','UPI','Credit card','Debit card','Bank transfer','Other'];
const sumIncome=p=>(S.data?.incomes||[]).filter(x=>x.date.startsWith(p)).reduce((a,x)=>a+x.amt,0);
const btn=(act,label,id='')=>`<button class="btn alt sm" data-act="${act}" data-id="${esc(id)}">${esc(label)}</button>`;
const field=(id,label,type='text',value='')=>`<label class="f" for="${id}">${esc(label)}</label><input class="in" id="${id}" type="${type}" value="${esc(value)}">`;
const val=id=>$('#'+id).value.trim();const positive=id=>{const n=Number(val(id));return Number.isFinite(n)&&n>0?n:0};
const finish=()=>{save();closeSheet();renderView(true)};
function form3(title,body,act,id=''){sheet(title,body+'<div class="err" id="f-err"></div>'+btn(act,'Save',id))}
function applyTheme(){const theme=S.data?.theme||'system';document.documentElement.classList.toggle('rm-dark',theme==='dark'||(theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches));}
function vFinanceLegacy(){const d=S.data,ym=RM.today().slice(0,7),inc=sumIncome(ym),sp=spendOf(ym),due=d.bills.filter(b=>!b.paid&&diffDays(b.due)<=7);const budgets=Object.entries(d.categoryBudgets||{});return `<div class="page-intro"><span class="eyebrow">YOUR MONEY SPACE</span><h1>Finance tools</h1><p class="mut">Plan, track and grow at your pace.</p></div><div class="finance-summary"><div><small>Monthly income less spending</small><strong>${money(inc-sp)}</strong></div><span class="mini-icon tone-mint">${svg('spend')}</span><div class="finance-split"><span>Income <b>${money(inc)}</b></span><span>Spending <b>${money(sp)}</b></span></div></div><div class="tool-group"><h2>Manage money</h2><div class="tools-grid">${[['income3','income','Income','blue'],['category3','groc','Categories','rose'],['budget3','chart','Budgets','amber'],['goal3','target','Savings','mint'],['udhar3','spend','Udhar','violet'],['repeat3','repeat','Recurring','blue']].map(x=>toolTile(...x)).join('')}</div></div><div class="tool-group"><h2>Reports & settings</h2><div class="tools-grid">${[['analytics3','chart','Analytics','mint'],['report3','dl','Reports','amber'],['theme3','moon','Theme','violet'],['trash3','undo','Restore','rose'],['feedback3','chat','Feedback','blue']].map(x=>toolTile(...x)).join('')}</div></div><div class="finance-records">${sec('Income')}${(d.incomes||[]).map(x=>`<div class="it"><div class="g">${esc(x.name)}<div class="mut">${esc(x.date)} · ${esc(x.method)}</div></div>${money(x.amt)} ${btn('income3','Edit',x.id)} ${btn('incomeDel3','Delete',x.id)}</div>`).join('')||empty()}${sec('Budget insights')}<p>${d.budget>0?Math.round(sp/d.budget*100)+'% of monthly budget used':'Set a monthly budget'}</p>${budgets.map(([c,b])=>{const a=d.expenses.filter(e=>e.cat===c&&e.date.startsWith(ym)).reduce((n,e)=>n+e.amt,0);return `<p>${esc(catName(c))}: ${money(a)} / ${money(b)} ${a>b?'· Over budget':''}</p><div class="bar"><i style="width:${Math.min(100,a/b*100)}%"></i></div>`}).join('')}${sec('Saving goals')}${(d.goals||[]).map(x=>`<div class="it"><div class="g">${esc(x.name)}<div class="mut">${money(x.saved)} / ${money(x.target)} · ${esc(x.date)}</div><div class="bar"><i style="width:${Math.min(100,x.saved/x.target*100)}%"></i></div></div>${btn('goal3','Edit',x.id)}</div>`).join('')||empty()}${sec('Udhar')}${(d.udhar||[]).map(x=>`<div class="it"><div class="g">${esc(x.name)} · ${esc(x.kind)}<div class="mut">Outstanding ${money(x.amount-x.paid)} · ${esc(x.date)}</div></div>${btn('udhar3','Edit',x.id)}</div>`).join('')||empty()}${sec('Recurring expenses')}${(d.recurring||[]).map(x=>`<div class="it"><div class="g">${esc(x.name)} · ${money(x.amt)}<div class="mut">Next due ${esc(x.next)}</div></div>${btn('repeatPost3','Record due',x.id)}${btn('repeatDel3','Remove',x.id)}</div>`).join('')||empty()}${sec('Bill & EMI reminders')}<p class="mut">In-app reminders only</p>${due.map(b=>`<p>${esc(b.name)} · ${money(b.amt)} · ${esc(b.due)}</p>`).join('')||empty()}</div>`;}
function editRecord(key,id,record){const arr=S.data[key]||(S.data[key]=[]);const old=arr.find(x=>x.id===id);if(old)Object.assign(old,record);else arr.push({id:uid(key),...record});finish()}
const select3=(id,items,value)=>`<select class="in" id="${id}">${selOpts(items.map(x=>[x,x]),value)}</select>`;
Object.assign(ACT,{
 feedback3:()=>form3('Feedback or bug report',select3('kind3',['Feedback','Bug report','Feature request'])+'<label class="f">Message (do not include private financial information)</label><textarea class="in" id="msg3" maxlength="2000" rows="5"></textarea>','feedbackSend3'),
 feedbackSend3:async()=>{const message=val('msg3');if(!message||message.length>2000)return toast('Enter a message');if(!S.user||S.feedbackBusy)return;S.feedbackBusy=true;try{await FB.db.collection('feedback').add({uid:S.user.id,kind:val('kind3'),message,status:'Open',createdAt:firebase.firestore.FieldValue.serverTimestamp()});closeSheet();toast('Feedback sent');}catch(e){cloudError(e)}finally{S.feedbackBusy=false}},
 analytics3:()=>form3('Spending analytics',field('month3','Month','month',RM.today().slice(0,7)),'analyticsShow3'),
 analyticsShow3:()=>{const m=val('month3');if(!/^\d{4}-\d{2}$/.test(m))return;const total=spendOf(m),inc=sumIncome(m),groups={};S.data.expenses.filter(e=>e.date.startsWith(m)).forEach(e=>groups[e.method||'Not recorded']=(groups[e.method||'Not recorded']||0)+e.amt);const [y,mo]=m.split('-').map(Number),prev=ymd(new Date(y,mo-2,1)).slice(0,7),prevSpend=spendOf(prev);let daily='';for(let i=1;i<=lastDay(y,mo);i++){const a=spendOf(m+'-'+pad(i));if(a)daily+=`<div class="catrow"><span>${i}</span><div class="bar"><i style="width:${total?Math.min(100,a/total*100):0}%"></i></div><b>${money(a)}</b></div>`}sheet('Analytics · '+m,`<p>Income ${money(inc)} · Spending ${money(total)}</p><p>Previous month ${money(prevSpend)}${prevSpend?' · Change '+Math.round((total-prevSpend)/prevSpend*100)+'%':''}</p><h3>Daily spending</h3>${daily||empty()}<h3>Payment methods (manual expenses)</h3>${Object.entries(groups).map(([k,v])=>`<p>${esc(k)} · ${money(v)}</p>`).join('')||empty()}`)},
 expenseMenu:el=>{const x=S.data.expenses.find(e=>e.id===el.dataset.id);if(x)sheet('Expense options',`<div class="stack">${btn('editExpense3','Edit expense',x.id)}${btn('duplicateExpense3','Duplicate expense',x.id)}${btn('deleteExpense3','Delete expense',x.id)}</div>`)},
 editExpense3:el=>{const x=S.data.expenses.find(e=>e.id===el.dataset.id);if(x)expenseForm({...x,editId:x.id})},duplicateExpense3:el=>{const x=S.data.expenses.find(e=>e.id===el.dataset.id);if(x)expenseForm({...x,date:RM.today()})},
 deleteExpense3:el=>{const x=S.data.expenses.find(e=>e.id===el.dataset.id);if(!x||!confirm('Delete this expense? You can restore it from Recently deleted.'))return;(S.data.deletedExpenses||=[]).push({...x,deletedAt:Date.now()});S.data.expenses=S.data.expenses.filter(e=>e.id!==x.id);finish();sheet('Expense deleted',btn('restore3','Undo',x.id))},
 trash3:()=>sheet('Recently deleted',(S.data.deletedExpenses||[]).map(x=>`<p>${esc(x.note)} · ${money(x.amt)} ${btn('restore3','Restore',x.id)}</p>`).join('')||empty()),restore3:el=>{const x=S.data.deletedExpenses.find(e=>e.id===el.dataset.id);if(!x)return;const {deletedAt,...record}=x;if(!S.data.expenses.some(e=>e.id===x.id))S.data.expenses.push(record);S.data.deletedExpenses=S.data.deletedExpenses.filter(e=>e.id!==x.id);finish()},
 filter3:()=>form3('Search & date filters',field('q3','Search','text',S.search||'')+field('from3','From','date',S.from||'')+field('to3','To','date',S.to||''),'filterSave3'),filterSave3:()=>{S.search=val('q3');S.from=val('from3');S.to=val('to3');if(S.from&&S.to&&S.from>S.to)return toast('Invalid date range');S.exFilter='all';closeSheet();renderView(true)},
 income3:el=>{const x=S.data.incomes.find(x=>x.id===el.dataset.id)||{};form3('Income',field('n3','Source','text',x.name)+field('a3','Amount','number',x.amt)+field('d3','Date','date',x.date||RM.today())+select3('m3',methods,x.method),'incomeSave3',x.id)},incomeSave3:el=>{const amt=positive('a3');if(!amt||!val('n3')||!val('d3')||val('d3')>RM.today())return toast('Enter source, amount and a valid date');editRecord('incomes',el.dataset.id,{name:val('n3'),amt,date:val('d3'),method:val('m3')})},incomeDel3:el=>{if(confirm('Delete income?')){S.data.incomes=S.data.incomes.filter(x=>x.id!==el.dataset.id);finish()}},
 category3:()=>form3('Custom category',field('n3','Category name'),'categorySave3'),categorySave3:()=>{const name=val('n3');if(!name)return;editRecord('customCategories','',{name})},
 budget3:()=>form3('Category budget',`<select class="in" id="c3">${selOpts(CATS.map(c=>[c,catName(c)]).concat(S.data.customCategories.map(c=>[c.id,c.name])))}</select>`+field('a3','Monthly limit','number'),'budgetSave3'),budgetSave3:()=>{const a=positive('a3');if(!a)return toast('Enter a positive budget');S.data.categoryBudgets[val('c3')]=a;finish()},
 goal3:el=>{const x=S.data.goals.find(x=>x.id===el.dataset.id)||{};form3('Saving goal',field('n3','Goal','text',x.name)+field('a3','Target amount','number',x.target)+field('p3','Saved so far','number',x.saved??0)+field('d3','Target date','date',x.date),'goalSave3',x.id)},goalSave3:el=>{const target=positive('a3'),saved=Number(val('p3'));if(!target||!val('n3')||!Number.isFinite(saved)||saved<0)return toast('Check goal amounts');editRecord('goals',el.dataset.id,{name:val('n3'),target,saved,date:val('d3')})},
 udhar3:el=>{const x=S.data.udhar.find(x=>x.id===el.dataset.id)||{};form3('Udhar',field('n3','Contact','text',x.name)+select3('k3',['Receivable','Payable'],x.kind)+field('a3','Amount','number',x.amount)+field('p3','Repaid so far','number',x.paid??0)+field('d3','Due date','date',x.date),'udharSave3',x.id)},udharSave3:el=>{const amount=positive('a3'),paid=Number(val('p3'));if(!amount||!val('n3')||!Number.isFinite(paid)||paid<0||paid>amount)return toast('Check amounts');editRecord('udhar',el.dataset.id,{name:val('n3'),kind:val('k3'),amount,paid,date:val('d3')})},
 repeat3:()=>form3('Monthly recurring expense',field('n3','Name')+field('a3','Amount','number')+field('d3','Next due','date',RM.today()),'repeatSave3'),repeatSave3:()=>{if(!val('n3')||!positive('a3')||!val('d3'))return toast('Complete all fields');editRecord('recurring','',{name:val('n3'),amt:positive('a3'),next:val('d3')})},repeatPost3:el=>{const x=S.data.recurring.find(x=>x.id===el.dataset.id);if(!x||x.next>RM.today())return toast('Not due yet');const id='rec-'+x.id+'-'+x.next;if(!S.data.expenses.some(e=>e.id===id))S.data.expenses.push({id,amt:x.amt,note:x.name,cat:'bills',date:x.next,who:'me',method:'Other'});x.next=addMonth(x.next);finish()},repeatDel3:el=>{if(confirm('Remove recurring schedule?')){S.data.recurring=S.data.recurring.filter(x=>x.id!==el.dataset.id);finish()}},
 theme3:()=>form3('Appearance',select3('th3',['system','light','dark'],S.data.theme),'themeSave3'),themeSave3:()=>{S.data.theme=val('th3');save();closeSheet();render()},
 vendor3:el=>{const v=S.data.vendors.find(x=>x.id===el.dataset.id);if(!v)return;sheet('Vendor options',`<div class="stack">${btn('vacation3','Vacation dates',v.id)}${btn('quantity3','Daily quantity',v.id)}${btn('rate3','Rate change',v.id)}${btn('vendorPay3','Record partial payment',v.id)}</div><p>Payments recorded this month: ${money((v.payments||[]).filter(p=>p.date.startsWith(RM.today().slice(0,7))).reduce((a,p)=>a+p.amount,0))}</p>`)},
 vacation3:el=>form3('Vacation',field('from3','From','date',RM.today())+field('to3','To','date',RM.today()),'vacationSave3',el.dataset.id),vacationSave3:el=>{const v=S.data.vendors.find(x=>x.id===el.dataset.id),from=val('from3'),to=val('to3');if(!v||!from||!to||from>to)return toast('Invalid dates');(v.vacations||=[]).push({from,to});finish()},
 quantity3:el=>form3('Daily quantity multiplier',field('d3','Delivery date','date',RM.today())+field('a3','Quantity (1 = normal daily delivery)','number',1),'quantitySave3',el.dataset.id),quantitySave3:el=>{const v=S.data.vendors.find(x=>x.id===el.dataset.id),n=positive('a3');if(!v||!n||!val('d3'))return toast('Check quantity');(v.quantities||={})[val('d3')]=n;finish()},
 rate3:el=>form3('New daily rate',field('d3','Effective date','date',RM.today())+field('a3','Daily amount','number'),'rateSave3',el.dataset.id),rateSave3:el=>{const v=S.data.vendors.find(x=>x.id===el.dataset.id),amount=positive('a3'),date=val('d3');if(!v||!amount||!date)return toast('Check rate');v.rates=(v.rates||[]).filter(x=>x.date!==date);v.rates.push({date,amount});finish()},
 vendorPay3:el=>form3('Partial payment (settlement only)',field('d3','Payment date','date',RM.today())+field('a3','Paid amount','number'),'vendorPaySave3',el.dataset.id),vendorPaySave3:el=>{const v=S.data.vendors.find(x=>x.id===el.dataset.id),amount=positive('a3');if(!v||!amount||!val('d3'))return toast('Check payment');(v.payments||=[]).push({id:uid('vp'),date:val('d3'),amount});finish()},
 report3:()=>form3('Monthly report',field('month3','Month','month',RM.today().slice(0,7)),'reportShow3'),reportShow3:()=>{const m=val('month3');if(!/^\d{4}-\d{2}$/.test(m))return;const income=sumIncome(m),expense=spendOf(m);S.reportText=`RozMate report ${m}\nIncome ${money(income)}\nRecorded spending ${money(expense)}\nDifference ${money(income-expense)}`;sheet('Monthly report',`<div class="rm-print"><h2>RozMate · ${esc(m)}</h2><p>Income ${money(income)}</p><p>Recorded spending ${money(expense)}</p><p>Difference ${money(income-expense)}</p>${S.data.expenses.filter(e=>e.date.startsWith(m)).map(e=>`<p>${esc(e.date)} · ${esc(e.note)} · ${money(e.amt)}</p>`).join('')}</div>${btn('print3','Print / Save PDF')}${btn('share3','Share summary on WhatsApp')}`)},print3:()=>window.print(),share3:()=>window.open('https://wa.me/?text='+encodeURIComponent(S.reportText||''),'_blank','noopener')
});

/* 3.2 finance workspace; retains existing ledger fields. */
const fm=()=>S.financeMonth||RM.today().slice(0,7), fs=()=>S.financeSection||'overview';
const m32=n=> '₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const h32=(a,l,id='')=>btn(a,l,id), row32=(title,sub,amount,actions='')=>`<div class="f32row"><div><b>${esc(title)}</b><small>${esc(sub)}</small></div><strong>${esc(amount)}</strong>${actions}</div>`;
const progress32=(n,t)=>`<div class="f32progress"><i style="width:${Math.max(0,Math.min(100,t?n/t*100:0))}%"></i></div>`;
const cats32=()=>[...CATS,...S.data.customCategories.map(x=>x.id),'vendor'];
const cname32=c=>c==='vendor'?'Vendors':catName(c);
const spent32=(c,m)=>c==='vendor'?S.data.vendors.reduce((a,v)=>a+vendorMonth(v,m),0):S.data.expenses.filter(e=>e.cat===c&&e.date.startsWith(m)).reduce((a,e)=>a+e.amt,0);
const month32=()=>`<input aria-label="Report month" class="in f32month" type="month" id="fm32" value="${esc(fm())}">${h32('month32','Apply')}`;
const sections32=[['overview','chart','Overview','mint'],['income','income','Cash flow','blue'],['udhar','spend','People / Udhar','violet'],['categories','groc','Categories','rose'],['budgets','chart','Budgets','amber'],['goals','target','Savings','mint'],['recurring','repeat','Recurring','blue']];
const sub32=(s)=>`<div class="f32tabs">${sections32.map(([id,ic,n,tone])=>`<button class="${s===id?'on':''}" data-act="section32" data-id="${id}"><span class="mini-icon tone-${tone}">${svg(ic)}</span>${n}</button>`).join('')}</div>`;
function vFinance(){const d=S.data,m=fm(),s=fs(),inc=sumIncome(m),sp=spendOf(m),net=inc-sp; let body='';
const summary=`<div class="f32hero"><small>Income minus recorded spending · ${esc(m)}</small><strong>${m32(net)}</strong><div class="f32split"><div><small>Income</small><b>${m32(inc)}</b></div><div><small>Spending</small><b>${m32(sp)}</b></div></div></div>`;
if(s==='overview')body=summary+`<div class="f32panel"><h2>Monthly plan</h2>${row32('Budget','Recorded spending',m32(d.budget))}${progress32(sp,d.budget)}<p>${m32(d.budget-sp)} budget remaining</p>${h32('budget','Edit monthly budget')}</div><div class="f32panel"><h2>Tools & reports</h2><div class="tools-grid">${[['analytics3','chart','Analytics','mint'],['report3','dl','Reports','amber'],['theme3','moon','Theme','violet'],['trash3','undo','Restore','rose'],['feedback3','chat','Feedback','blue']].map(x=>toolTile(...x)).join('')}</div></div>`;
if(s==='income'){const sources=d.incomes.filter(x=>x.date.startsWith(m)); const expenses=d.expenses.filter(x=>x.date.startsWith(m));const groups=cats32().map(c=>[c,spent32(c,m)]).filter(x=>x[1]>0);body=summary+`<div class="f32actions">${h32('income3','+ Income')}${h32('addExpense','+ Expense')}${h32('addBill','+ Bill / EMI')}</div><div class="f32panel"><h2>Income sources</h2>${sources.map(x=>row32(x.name,x.date+' · '+x.method,m32(x.amt),h32('income3','Edit',x.id)+h32('incomeDel3','Delete',x.id))).join('')||empty()}</div><div class="f32panel"><h2>Spending breakdown</h2>${groups.map(([c,n])=>`<div class="f32stat">${row32(cname32(c),'',m32(n))}${progress32(n,sp)}</div>`).join('')||empty()}</div><div class="f32panel"><h2>Expense history</h2>${expenses.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>row32(x.note,x.date+' · '+catName(x.cat),m32(x.amt),h32('expenseMenu','Options',x.id))).join('')||empty()}${row32('Vendor charges','Accrued, not necessarily paid',m32(spent32('vendor',m)))}</div><div class="f32panel"><h2>Unpaid bills / EMI</h2>${d.bills.filter(b=>!b.paid&&b.due.startsWith(m)).map(b=>row32(b.name,b.due,m32(b.amt),h32('bPay','Mark paid',b.id))).join('')||empty()}<p class="mut">Unpaid bills are not deducted until recorded as paid. Vendor charges are accrued spending.</p></div>`;}
if(s==='udhar'){const all=d.udhar;const total=k=>all.filter(x=>x.kind===k).reduce((a,x)=>a+owed32(x),0);body=`<div class="f32panel"><div class="f32split"><div><small>To receive</small><b>${m32(total('Receivable'))}</b></div><div><small>To repay</small><b>${m32(total('Payable'))}</b></div></div></div>${h32('person32','+ Add person / account')}<div class="f32panel"><h2>People & accounts</h2>${all.map(x=>row32(x.name,x.kind+' · '+(owed32(x)===0?'Settled':'Outstanding'),m32(owed32(x)),h32('personOpen32','Open ledger',x.id))).join('')||empty()}<p class="mut">Settled accounts remain here. Separate accounts can track money lent and borrowed.</p></div>`;}
if(s==='categories')body=`${h32('category3','+ Custom category')}<div class="f32panel"><h2>All expense categories</h2>${cats32().map(c=>row32(cname32(c),d.expenses.filter(e=>e.cat===c&&e.date.startsWith(m)).length+' recorded entries',m32(spent32(c,m)),h32('budget32','Budget',c)+(d.customCategories.some(x=>x.id===c)?h32('catEdit32','Rename',c):''))).join('')}</div>`;
if(s==='budgets')body=`<div class="f32panel"><h2>Monthly spending limit</h2>${row32('Used / limit','',m32(sp)+' / '+m32(d.budget))}${progress32(sp,d.budget)}${h32('budget','Edit overall limit')}</div><div class="f32panel"><h2>Category limits</h2>${cats32().map(c=>{const a=spent32(c,m),b=d.categoryBudgets[c]||0;return `<div class="f32stat">${row32(cname32(c),b?(a>b?'Over by '+m32(a-b):m32(b-a)+' remaining'):'No limit',m32(a)+(b?' / '+m32(b):''),h32('budget32',b?'Edit':'Set',c))}${b?progress32(a,b):''}</div>`}).join('')}<p class="mut">Limits repeat each month; category limits do not change the overall limit.</p></div>`;
if(s==='goals')body=`${h32('goal32','+ Saving goal')}<div class="f32panel"><h2>Your goals</h2>${d.goals.map(x=>`<div class="f32stat">${row32(x.name,'Target '+(x.date||'not set'),m32(saved32(x))+' / '+m32(x.target),h32('goalOpen32','Open goal',x.id))}${progress32(saved32(x),x.target)}<small>${m32(Math.max(0,x.target-saved32(x)))} to go</small></div>`).join('')||empty()}<p class="mut">Savings allocations are tracked separately; not counted as expenses.</p></div>`;
if(s==='recurring')body=`${h32('repeat3','+ Recurring expense')}${h32('addBill','+ Bill / EMI')}<div class="f32panel"><h2>Recurring expenses</h2>${d.recurring.map(x=>row32(x.name,'Next due '+x.next,m32(x.amt),h32('repeatPost3','Record due',x.id)+h32('repeatDel3','Remove',x.id))).join('')||empty()}</div><div class="f32panel"><h2>Upcoming bills</h2>${d.bills.filter(b=>!b.paid).sort((a,b)=>a.due.localeCompare(b.due)).map(b=>row32(b.name,b.due,m32(b.amt),h32('bPay','Mark paid',b.id))).join('')||empty()}</div>`;
return `<div class="f32"><div class="page-intro"><span class="eyebrow">MONEY WORKSPACE</span><h1>Finance tools</h1><p class="mut">Every rupee, accounted for.</p></div><div class="f32monthrow">${month32()}</div>${sub32(s)}${body}</div>`;}
const owed32=x=>Math.round(((Number(x.amount)||0)-(Number(x.paid)||0)+(x.entries||[]).reduce((a,e)=>a+(e.type==='Advance'?1:-1)*e.amount,0))*100)/100;
const saved32=x=>Math.round(((Number(x.saved)||0)+(x.entries||[]).reduce((a,e)=>a+(e.type==='Deposit'?1:-1)*e.amount,0))*100)/100;
function openHistory32(key,id){const x=S.data[key].find(y=>y.id===id);if(!x)return;const u=key==='udhar',entries=x.entries||[];sheet(x.name,`<div class="f32panel"><small>${u?esc(x.kind)+' · Outstanding':'Saved so far'}</small><h1>${m32(u?owed32(x):saved32(x))}</h1>${u?'Opening amount '+m32(x.amount)+' · Opening repayments '+m32(x.paid):'Target '+m32(x.target)+' · Opening savings '+m32(x.saved)}<p class="mut">${esc(x.date||'No target / due date')}</p>${h32(u?'person32':'goal32','Edit details',id)}${h32(u?'uEntry32':'gEntry32','+ Add transaction',id)}</div><h2>Transaction history</h2>${entries.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(e=>row32(e.type,e.date+' · '+(e.note||'')+' · '+(e.method||''),m32(e.amount),`<button class="btn alt sm" data-act="entryEdit32" data-id="${esc(id)}" data-key="${key}" data-entry="${esc(e.id)}">Edit</button><button class="btn alt sm" data-act="entryDelete32" data-id="${esc(id)}" data-key="${key}" data-entry="${esc(e.id)}">Delete</button>`)).join('')||empty()}<p class="mut">Opening balances from older versions have no individual transaction dates. New entries retain full history.</p>`);}
function entryForm32(key,id,eid){const x=S.data[key].find(y=>y.id===id);if(!x)return;const e=(x.entries||[]).find(y=>y.id===eid)||{};sheet(key==='udhar'?'Udhar transaction':'Savings transaction',`<label class="f">Type</label>${select3('k3',key==='udhar'?['Advance','Repayment']:['Deposit','Withdrawal'],e.type)}${field('a3','Amount (₹)','number',e.amount)}${field('d3','Date','date',e.date||RM.today())}${field('n3','Note','text',e.note)}<label class="f">Payment method</label>${select3('m3',methods,e.method)}<button class="btn" data-act="entrySave32" data-id="${esc(id)}" data-key="${key}" data-entry="${esc(eid||'')}">Save transaction</button>`);}
Object.assign(ACT,{section32:e=>{S.financeSection=e.dataset.id;renderView(false)},month32:()=>{const m=val('fm32');if(/^\d{4}-\d{2}$/.test(m)){S.financeMonth=m;renderView(true)}},personOpen32:e=>openHistory32('udhar',e.dataset.id),goalOpen32:e=>openHistory32('goals',e.dataset.id),person32:e=>{const x=S.data.udhar.find(y=>y.id===e.dataset.id)||{};form3('Person / account',field('n3','Name','text',x.name)+field('phone32','Phone (optional)','text',x.phone)+select3('k3',['Receivable','Payable'],x.kind)+field('a3','Opening amount','number',x.amount??0)+field('p3','Opening repayments','number',x.paid??0)+field('d3','Due date','date',x.date),'personSave32',x.id)},personSave32:e=>{const x=S.data.udhar.find(y=>y.id===e.dataset.id),name=val('n3'),amount=Number(val('a3')),paid=Number(val('p3'));const r={name,phone:val('phone32'),kind:val('k3'),amount,paid,date:val('d3')};if(x?.entries?.length&&x.kind!==r.kind)return toast('Keep the existing account direction; create a separate account instead');if(!name||!Number.isFinite(amount)||!Number.isFinite(paid)||amount<0||paid<0||paid>amount||owed32({...x,...r})<0)return toast('Check opening balances');editRecord('udhar',e.dataset.id,r)},goal32:e=>{const x=S.data.goals.find(y=>y.id===e.dataset.id)||{};form3('Saving goal',field('n3','Goal name','text',x.name)+field('a3','Target (₹)','number',x.target)+field('p3','Opening savings','number',x.saved??0)+field('d3','Target date','date',x.date),'goalSave32',x.id)},goalSave32:e=>{const x=S.data.goals.find(y=>y.id===e.dataset.id),r={name:val('n3'),target:positive('a3'),saved:Number(val('p3')),date:val('d3')};if(!r.name||!r.target||!Number.isFinite(r.saved)||r.saved<0||saved32({...x,...r})<0)return toast('Check goal details');editRecord('goals',e.dataset.id,r)},uEntry32:e=>entryForm32('udhar',e.dataset.id),gEntry32:e=>entryForm32('goals',e.dataset.id),entryEdit32:e=>entryForm32(e.dataset.key,e.dataset.id,e.dataset.entry),entrySave32:e=>{const {key,id,entry}=e.dataset;if(!['udhar','goals'].includes(key))return;const x=S.data[key].find(y=>y.id===id),amount=positive('a3'),date=val('d3');if(!x||!amount||!date||date>RM.today())return toast('Enter valid amount and date');const entries=(x.entries||[]).filter(y=>y.id!==entry).concat({id:entry||uid('entry'),amount,date,type:val('k3'),note:val('n3'),method:val('m3')});if((key==='udhar'?owed32:saved32)({...x,entries})<0)return toast('Amount exceeds available balance');x.entries=entries;save();renderView(true);openHistory32(key,id)},entryDelete32:e=>{const {key,id,entry}=e.dataset;if(!['udhar','goals'].includes(key))return;const x=S.data[key].find(y=>y.id===id);if(!x||!confirm('Delete this transaction?'))return;const entries=(x.entries||[]).filter(y=>y.id!==entry);if((key==='udhar'?owed32:saved32)({...x,entries})<0)return toast('Cannot leave a negative balance');x.entries=entries;save();renderView(true);openHistory32(key,id)},budget32:e=>{const c=e.dataset.id;form3(cname32(c)+' monthly budget',field('a3','Limit (₹); 0 removes limit','number',S.data.categoryBudgets[c]||0),'budgetSave32',c)},budgetSave32:e=>{const n=Number(val('a3'));if(!Number.isFinite(n)||n<0)return toast('Enter valid limit');if(n===0)delete S.data.categoryBudgets[e.dataset.id];else S.data.categoryBudgets[e.dataset.id]=n;finish()},catEdit32:e=>{const x=S.data.customCategories.find(y=>y.id===e.dataset.id);if(x)form3('Rename category',field('n3','Category name','text',x.name),'catSave32',x.id)},catSave32:e=>{const name=val('n3');if(!name||cats32().some(c=>c!==e.dataset.id&&cname32(c).toLowerCase()===name.toLowerCase()))return toast('Choose a unique name');editRecord('customCategories',e.dataset.id,{name})},categorySave3:()=>{const name=val('n3');if(!name||cats32().some(c=>cname32(c).toLowerCase()===name.toLowerCase()))return toast('Choose a unique name');editRecord('customCategories','',{name})}});

/* ---------- boot ---------- */

render();
FB.auth.onAuthStateChanged(async fu=>{if(fu&&!busy&&!S.user){busy=true;try{await connectUser(fu);}catch(e){await FB.auth.signOut();clearListeners();S.user=null;S.data=null;S.authView='login';render();setErr(e.message);}finally{busy=false;}}});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});

})();
