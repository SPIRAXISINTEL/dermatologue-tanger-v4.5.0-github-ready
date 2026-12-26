import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import './dashboard.css';
const $=id=>document.getElementById(id);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const zone={timeZone:'Africa/Casablanca'};
const day=d=>d.toLocaleDateString('en-CA',zone);
const hour=d=>d.toLocaleTimeString('fr-FR',{...zone,hour:'2-digit',minute:'2-digit'});
const ST={pending:['En attente','jaune'],confirmed:['Confirmé','vert'],declined:['Refusé','corail'],cancelled:['Annulé','rose']};
const V={demandes:['Demandes','🔔'],agenda:['Agenda','📅'],patients:['Patients','👤'],consultations:['Consultations','🩺'],insurance:['e-mutuelle','📄'],catalogue:['Catalogue','💊'],articles:['Articles','📰'],notifications:['Notifications','✉️'],audit:['Journal','🕘'],settings:['Accès','🛡️']};
const ALLOW={secretary:['demandes','agenda','patients','insurance','notifications'],moderator:['articles']};
let role='doctor';
const allowed=()=>Object.entries(V).filter(([k])=>!ALLOW[role]||ALLOW[role].includes(k));
let rows=[],view='demandes',week=0,online=false;

async function api(path,method='GET',body){
  const res=await fetch('/api/admin/'+path,{method,cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body&&JSON.stringify(body)});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw Error(data.error||'Erreur '+res.status);
  return data;
}
let timer;
const toast=s=>{$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',5000)};
async function load(){
  try{rows=await api('appointments');online=true}catch(e){online=false;toast(e.message)}
  render();
}
const match=a=>(a.name+' '+a.phone).toLowerCase().includes($('q').value.trim().toLowerCase());
const past=a=>a.preferred_date+' '+a.preferred_time<day(new Date())+' '+hour(new Date());
const card=a=>`<article class="card" style="background:var(--${ST[a.status][1]})"><span class="tag">${ST[a.status][0]}</span><h3>${h(a.name)}</h3><a href="tel:${h(a.phone)}">${h(a.phone)}</a><span>${h(a.confirmed_local||a.preferred_date+' '+a.preferred_time)}</span><small>${h(a.patient_message)}</small><div class="acts">${a.status==='pending'?`${past(a)?'<small>Date passée</small>':`<button class="btn n" data-set="confirmed" data-id="${a.id}">Confirmer</button>`}<button class="btn" data-set="declined" data-id="${a.id}">Refuser</button>`:''}${a.status==='confirmed'?`<button class="btn" data-set="cancelled" data-id="${a.id}">Annuler</button>`:''}</div></article>`;
const cards=l=>l.length?`<div class="cards">${l.map(card).join('')}</div>`:'<p class="vide">Aucun élément à afficher.</p>';
const monday=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7+week*7);return d};
const days=()=>[0,1,2,3,4,5].map(i=>{const d=monday();d.setDate(d.getDate()+i);return d});
const booked=d=>rows.filter(a=>a.status==='confirmed'&&day(new Date(a.confirmed_at))===day(d));
function agenda(){
  return `<div class="cal"><span></span>${days().map(d=>`<div class="day ${day(d)===day(new Date())?'now':''}">${d.getDate()} <small>/ ${d.toLocaleDateString('fr-FR',{weekday:'short'})}</small></div>`).join('')}<div class="hours">${[...Array(12)].map((_,i)=>`<span style="top:${i*64}px">${i+8}:00</span>`).join('')}</div>${days().map(d=>`<div class="col" style="height:768px">${booked(d).filter(match).map(a=>{const [x,y]=hour(new Date(a.confirmed_at)).split(':');return `<div class="ev" style="top:${((x-8)*60+ +y)*64/60}px;height:22px;background:var(--bleu)"><b>${y&&x}:${y} ${h(a.name)}</b></div>`}).join('')}</div>`).join('')}</div>`;
}
function render(){
  const pending=rows.filter(a=>a.status==='pending'&&!past(a));
  $('title').textContent=V[view][0];
  $('syncBadge').textContent=online?'D1 connecté':'Hors connexion';
  $('syncBadge').className='badge-sync'+(online?' live':'');
  $('new').textContent='+ Rendez-vous';
  $('nav').innerHTML=allowed().map(([k,v])=>`<button data-v="${k}" class="${k===view?'on':''}"><span class="nav-icon">${v[1]}</span><span class="nav-label">${v[0]}</span>${k==='demandes'&&pending.length?`<i>${pending.length}</i>`:''}</button>`).join('');
  const own=view==='demandes'||view==='agenda';
  $('view').style.display=own?'':'none';$('frame').style.display=own?'none':'';
  for(const id of ['q','new'])$(id).style.display=own?'':'none';
  if(own)$('view').innerHTML=view==='agenda'?agenda():cards(rows.filter(match));
  else if($('frame').dataset.tab!==view){$('frame').dataset.tab=view;$('frame').src='/admin/avance/?tab='+view}
  $('tool').innerHTML=view==='agenda'?'<button data-week="-1">Semaine précédente</button><button data-week="1">Semaine suivante</button>':view==='demandes'?'200 demandes les plus récentes':'';
  $('side').innerHTML=`<p>${new Date().toLocaleDateString('fr-FR',zone)}</p><h2>À traiter (${pending.length})</h2>${pending.map(card).join('')}`;
  $('stats').innerHTML=[['En attente',pending.length],['Confirmés',rows.filter(a=>a.status==='confirmed').length],['Cette semaine',days().reduce((n,d)=>n+booked(d).length,0)],['Contacts',new Set(rows.map(a=>a.phone)).size]].map(([t,n])=>`<section class="stat"><h2>${t}</h2><p style="font-size:48px">${n}</p></section>`).join('');
}
function manual(){
  $('dlg').innerHTML=`<form><h2>Nouveau rendez-vous</h2><label>Nom<input name="name" required></label><label>Téléphone (+212…)<input name="phone" required></label><label>Date<input name="date" type="date" required></label><label>Heure<input name="time" type="time" step="1200" required></label><p class="err" role="alert"></p><div class="acts"><button type="button" class="btn" data-close>Fermer</button><button class="btn n">Enregistrer</button></div></form>`;
  $('dlg').querySelector('form').onsubmit=async e=>{e.preventDefault();try{await api('calendar/manual','POST',Object.fromEntries(new FormData(e.target)));$('dlg').close();load()}catch(x){e.target.querySelector('.err').textContent=x.message}};
  $('dlg').showModal();
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if('close' in b.dataset)$('dlg').close();
  else if(b.dataset.v){if($('frame').contentWindow?.__dirty&&b.dataset.v!==view){if(!confirm('Quitter la consultation sans enregistrer ?'))return;$('frame').dataset.tab='';$('frame').src='about:blank'}view=b.dataset.v;render()}
  else if(b.dataset.week){week+=+b.dataset.week;render()}
  else if(b.id==='new')manual();
  else if(b.id==='syncBadge')load();
  else if(b.dataset.set){
    const a=rows.find(x=>x.id===b.dataset.id);
    if(a.status==='confirmed'&&!confirm('Annuler ce rendez-vous ?'))return;
    b.disabled=true;
    try{await api('appointments/'+a.id,'PATCH',{status:b.dataset.set,version:a.version,date:a.preferred_date,time:a.preferred_time});toast('Enregistré')}catch(x){toast(x.message)}
    load();
  }
});
$('q').oninput=render;
render();api('me').then(u=>{role=u.role;if(role==='moderator')view='articles';render()}).catch(e=>toast(e.message));load();setInterval(load,60000);
