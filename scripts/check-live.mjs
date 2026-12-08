// Read-only smoke check. Never creates an appointment or accesses patient/admin data.
// node scripts/check-live.mjs https://YOUR-EXACT-HOST
const input=process.argv[2];
if(!input)throw Error('Origine HTTPS requise.');
const base=new URL(input);
if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Origine HTTPS seule requise.');
let failed=false;
async function check(path,verify){
 try{
  const r=await fetch(base.origin+path,{headers:{Accept:path==='/sitemap.xml'?'application/xml':'application/json'},redirect:'manual',signal:AbortSignal.timeout(20000)});
  if(r.status!==200)throw Error(`HTTP ${r.status} — vérifier routage Worker, Access/WAF et bindings`);
  await verify(r);console.log('OK '+path);
 }catch(e){failed=true;console.error('FAIL '+path+': '+e.message);}
}
await check('/api/config',async r=>{
 if(!/application\/json/.test(r.headers.get('content-type')||''))throw Error('HTML reçu au lieu du JSON API. Domaine non routé vers le bon runtime ou interception.');
 const d=await r.json();if(typeof d.bookingEnabled!=='boolean')throw Error('Schéma config incorrect.');
 if(!d.bookingEnabled||!d.agendaEnabled)throw Error('Demandes/agenda désactivés : vérifier DB, BOOKING_ENABLED, AGENDA_ENABLED, LEGAL_READY sans forcer la validation légale.');
 if(!d.turnstileSiteKey)throw Error('TURNSTILE_SITE_KEY manquante.');
});
const day=new Date(Date.now()+86400000).toLocaleDateString('en-CA',{timeZone:'Africa/Casablanca'});
await check('/api/availability?date='+day,async r=>{
 if(!/application\/json/.test(r.headers.get('content-type')||''))throw Error('Réponse non JSON.');
 const d=await r.json();if(!Array.isArray(d.slots))throw Error('Schéma agenda incorrect.');
 console.log('Créneaux retournés: '+d.slots.length+' (zéro est possible un jour fermé/complet).');
});
await check('/sitemap.xml',async r=>{
 const xml=await r.text();const count=(xml.match(/<loc>/g)||[]).length;
 if(count<26)throw Error(`Seulement ${count} URL : ancien runtime/sitemap, vérifier déploiement et cache.`);
 if(!xml.includes(base.origin+'/conseils/'))throw Error('Origine ou routes conseils incorrectes.');
 console.log('URL sitemap : '+count);
});
process.exitCode=failed?1:0;
