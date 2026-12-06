
const FB = (()=>{firebase.initializeApp({apiKey:"AIzaSyAY3ATLTd3KEAcXOsR04hirRIVmKxmp-54",authDomain:"rozmate-fcc08.firebaseapp.com",projectId:"rozmate-fcc08",storageBucket:"rozmate-fcc08.firebasestorage.app",messagingSenderId:"296800546617",appId:"1:296800546617:web:66ca289f375f7d3656c2e8"},"rozmate-admin");const a=firebase.app("rozmate-admin");return {auth:a.auth(),db:a.firestore()};})();
/* RozMate shared demo store (localStorage). Client app and Super Admin share it when hosted on the same domain. */
const RM=(()=>{
  const memory={};
  const get=(k,d)=>Object.prototype.hasOwnProperty.call(memory,k)?memory[k]:d;
  const set=(k,v)=>{memory[k]=v;return true};
  const del=k=>{delete memory[k]};
  const uid=p=>(p||'')+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const pad=n=>String(n).padStart(2,'0');
  const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const today=()=>ymd(new Date());
  const money=n=>'₹'+Math.round(Number(n)||0).toLocaleString('en-IN');
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const hash=s=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
    h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
    return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)};
  const LANGS=['English','Hindi','Marathi','Tamil','Telugu','Bengali','Gujarati','Kannada','Malayalam','Punjabi'];
  const DEF={maintenance:false,priceMonthly:149,priceYearly:999,trialDays:365,announcement:'',announcementOn:false,
    budgetDefault:15000,limits:{vendors:3,family:2},
    vendorDefaults:[]};
  const settings=()=>{const s=get('settings',{});const langs={};LANGS.forEach(l=>langs[l]=true);
    return Object.assign({},DEF,s,{langs:Object.assign(langs,s.langs||{}),limits:Object.assign({},DEF.limits,s.limits||{})})};
  const saveSettings=s=>{delete s.adminPin;set('settings',s);FB.db.collection('publicConfig').doc('settings').set({value:s}).catch(e=>alert('Settings not saved: '+e.message));};
  const users=()=>get('users',[]);
  const saveUsers=u=>set('users',u);
  const payments=()=>get('payments',[]);
  const savePayments=p=>set('payments',p);
  const templates=()=>get('templates',[]);
  const saveTemplates=t=>{set('templates',t);FB.db.collection('publicConfig').doc('templates').set({value:t}).catch(e=>alert('Not saved: '+e.message));};
  const notifications=()=>get('notifications',[]);
  const saveNotifications=n=>{set('notifications',n);FB.db.collection('publicConfig').doc('notifications').set({value:n}).catch(e=>alert('Not saved: '+e.message));};
  function updateUser(id,patch){const u=users();const i=u.findIndex(x=>x.id===id);if(i<0)return null;
    u[i]=Object.assign({},u[i],typeof patch==='function'?patch(u[i]):patch);saveUsers(u);return u[i]}
  function seed(){}
  function clearDemo(){}
  return {get,set,del,uid,pad,ymd,today,money,esc,hash,LANGS,settings,saveSettings,users,saveUsers,payments,savePayments,templates,saveTemplates,notifications,saveNotifications,updateUser,seed,clearDemo};
})();

