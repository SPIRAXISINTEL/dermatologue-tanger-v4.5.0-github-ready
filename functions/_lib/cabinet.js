// API du tableau de bord /admin/ : /api/admin/cabinet/*
// L'authentification Access et le contrôle d'origine sont faits en amont par functions/api/[[path]].js.
import {json,fail,permit,readBody,requireText,text,audit} from './security.js';
import {localParts,localDate,dayTimes,toInstant,validateDay,validateInstant,assertFree} from './agenda.js';
import {enqueue,processJobs} from './notifications.js';
import {provider,patientInput,calendarDate,bounded} from '../../shared/clinical-validation.js';
import {reasons} from '../../shared/appointment-fields.js';

const now=()=>new Date().toISOString();
const UUID=/^[a-f0-9-]{36}$/i;
const id=v=>{if(!UUID.test(v||''))fail('Identifiant invalide.');return v;};
const SUJETS=['general','dermoscopy','acne','hair','pigmentation','aesthetic','follow_up'];
const PERMS=['canEditMedicalNotes','canSubmitSheet'];
const cents=v=>{if(!Number.isSafeInteger(v)||v<0||v>100000000)fail('Montant invalide.');return v;};
const hex=buf=>Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');

async function access(db){
 const rows=(await db.prepare('SELECT key,value FROM cabinet_settings').all()).results;
 const out={canEditMedicalNotes:false,canSubmitSheet:true};
 for(const r of rows)if(PERMS.includes(r.key))out[r.key]=!!r.value;
 return out;
}

function lines(list,max,shape){
 if(!Array.isArray(list)||list.length>max)fail('Nombre de lignes invalide.');
 return list.map(shape);
}
const prescription=x=>({medId:bounded(x.medId,80,'Médicament',true),nom:bounded(x.nom||'',300,'Nom'),forme:bounded(x.forme||'',200,'Forme'),dosage:bounded(x.dosage||'',100,'Dosage'),posologie:bounded(x.posologie||'',500,'Posologie'),duree:Math.min(365,Math.max(1,x.duree|0)),qte:Math.min(99,Math.max(1,x.qte|0)),exec:!!x.exec,dateExec:calendarDate(x.dateExec)||'',prixCts:cents(x.prixCts)});
const analysis=x=>({ref:bounded(x.ref||'',40,'Référence'),code:bounded(x.code,40,'Code',true),domaine:bounded(x.domaine||'',40,'Domaine'),nomenclature:bounded(x.nomenclature||'',40,'Nomenclature'),cotation:bounded(x.cotation||'',40,'Cotation'),cim10:bounded(x.cim10||'',20,'CIM-10'),date:calendarDate(x.date)||'',cts:cents(x.cts)});

function view(c,user,rights){
 const full={id:c.id,bid:c.patient_id,date:c.care_date,sujet:c.sujet,motif:c.motif,notes:c.notes,cim10:c.cim10,cts:c.amount_centimes,version:c.version,prescriptions:JSON.parse(c.prescriptions_json),analyses:JSON.parse(c.analyses_json)};
 if(user.role==='doctor')return full;
 // Secrétariat : uniquement les lignes nécessaires à la facturation.
 return {...full,cim10:'',motif:'',notes:rights.canEditMedicalNotes?full.notes:'',
  prescriptions:full.prescriptions.filter(x=>x.exec).map(x=>({medId:x.medId,exec:true,dateExec:x.dateExec,prixCts:x.prixCts})),
  analyses:full.analyses.map(x=>({...x,cim10:''}))};
}

async function bootstrap(db,user){
 const rights=await access(db),doctor=user.role==='doctor';
 const patients=(await db.prepare('SELECT p.*,b.holder_id,b.lien,b.immat,b.allergies,b.antecedents FROM clinical_patients p LEFT JOIN cabinet_beneficiaries b ON b.patient_id=p.id ORDER BY p.full_name LIMIT 2000').all()).results;
 const appts=(await db.prepare("SELECT a.*,l.patient_id FROM appointments a LEFT JOIN clinical_appointment_links l ON l.appointment_id=a.id WHERE a.status IN ('pending','declined') OR (a.status='confirmed' AND unixepoch(a.confirmed_at)>unixepoch('now','-60 days')) ORDER BY a.created_at DESC LIMIT 500").all()).results;
 const consultations=(await db.prepare('SELECT * FROM cabinet_consultations ORDER BY care_date DESC,created_at DESC LIMIT 1000').all()).results;
 const dossiers=(await db.prepare('SELECT d.*,c.patient_id FROM cabinet_dossiers d JOIN cabinet_consultations c ON c.id=d.consultation_id ORDER BY d.number DESC LIMIT 1000').all()).results;
 const meds=(await db.prepare('SELECT data_json FROM cabinet_medications ORDER BY created_at').all()).results;
 await audit(db,user,'read','cabinet','bootstrap');
 const label=r=>reasons.find(x=>x[0]===r)?.[1]||r||'general';
 return json({
  ok:true,user,praticien:{nom:provider.name,email:user.email,inpe:provider.inpe,etablissement:'Cabinet de Dermatologie — Tanger',adresse:provider.address},
  access:rights,
  assures:patients.filter(p=>!p.lien||p.lien==='SOI').map(p=>({id:p.id,nom:p.full_name,cin:p.cin,immat:p.immat||'',tel:p.phone,adresse:p.address})),
  beneficiaires:patients.map(p=>({id:p.id,assureId:p.holder_id||p.id,lien:p.lien||'SOI',nom:p.full_name,naissance:p.birth_date||'',sexe:p.sex,cin:p.cin,allergies:doctor?p.allergies||'':'',antecedents:doctor?p.antecedents||'':''})),
  appointments:appts.map(a=>{const at=a.confirmed_at?localParts(a.confirmed_at):{date:a.preferred_date,time:a.preferred_time};
   return {id:a.id,bid:a.patient_id,name:a.name,phone:a.phone,message:a.patient_message,motif:label(a.consultation_reason),status:a.status,date:at.date,heure:at.time,version:a.version};}),
  consultations:consultations.map(c=>view(c,user,rights)),
  dossiers:dossiers.map(d=>({id:d.id,num:d.number,cid:d.consultation_id,bid:d.patient_id,statut:d.status,r2Key:d.r2_key,r2Hash:d.r2_sha256})),
  medicaments:meds.map(m=>JSON.parse(m.data_json))
 });
}

async function createPatient(db,user,d){
 const holderMode=d.mode==='NOUVEL_ASSURE';
 const lien=holderMode?'SOI':d.lien;
 if(!holderMode&&!['CONJOINT','ENFANT'].includes(lien))fail('Lien invalide.');
 const holder=holderMode?null:await db.prepare('SELECT * FROM clinical_patients WHERE id=?').bind(id(d.assureId)).first();
 if(!holderMode&&!holder)fail('Assuré principal introuvable.',404);
 if(holder){const h=await db.prepare('SELECT lien FROM cabinet_beneficiaries WHERE patient_id=?').bind(holder.id).first();if(h&&h.lien!=='SOI')fail('Le rattachement doit viser un assuré principal.');}
 const p=patientInput({full_name:d.nom,birth_date:d.naissance,sex:d.sexe,cin:d.cin,phone:holderMode?d.tel:'',address:holderMode?d.adresse:''});
 if(lien!=='ENFANT'&&!p.cin)fail('CIN obligatoire pour l’assuré(e) et le conjoint(e).');
 if(p.cin&&await db.prepare('SELECT id FROM clinical_patients WHERE cin=?').bind(p.cin).first())fail('Un dossier avec ce CIN existe déjà.',409);
 const immat=holderMode?bounded(d.immat||'',9,'Immatriculation'):'';
 if(immat&&!/^\d{9}$/.test(immat))fail('Immatriculation CNSS : 9 chiffres.');
 const pid=crypto.randomUUID(),t=now(),doctor=user.role==='doctor';
 const stmts=[db.prepare('INSERT INTO clinical_patients(id,full_name,birth_date,sex,cin,phone,email,address,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(pid,...Object.values(p),t,t)];
 // Un assuré créé depuis /admin/avance/ n'a pas encore de ligne : on la crée au premier rattachement.
 if(holder)stmts.push(db.prepare("INSERT OR IGNORE INTO cabinet_beneficiaries(patient_id,holder_id,lien) VALUES(?,?,'SOI')").bind(holder.id,holder.id));
 stmts.push(db.prepare('INSERT INTO cabinet_beneficiaries(patient_id,holder_id,lien,immat,allergies,antecedents) VALUES(?,?,?,?,?,?)').bind(pid,holder?.id||pid,lien,immat,doctor?text(d.allergies,1000):'',doctor?text(d.antecedents,2000):''));
 await db.batch(stmts);await audit(db,user,'create','patient',pid);
 return json({ok:true,id:pid},201);
}

async function createAppointment({env,waitUntil},user,d){
 const db=env.DB,pid=id(d.patientId);
 const p=await db.prepare('SELECT p.full_name,p.phone,h.phone AS holder_phone FROM clinical_patients p LEFT JOIN cabinet_beneficiaries b ON b.patient_id=p.id LEFT JOIN clinical_patients h ON h.id=b.holder_id WHERE p.id=?').bind(pid).first();
 if(!p)fail('Patient introuvable.',404);
 const phone=p.phone||p.holder_phone;if(!phone)fail('Aucun téléphone pour ce patient ou son assuré.');
 const date=validateDay(d.date),time=requireText(d.time,5);
 if(!dayTimes(date).includes(time))fail('Créneau hors horaires du cabinet (créneaux de 20 minutes).');
 const reason=d.motif==='follow_up'||reasons.some(r=>r[0]===d.motif)?d.motif:'';
 let start=null;
 if(d.confirmed){start=validateInstant(toInstant(date,time));await assertFree(db,start);}
 const aid=crypto.randomUUID(),t=now();
 await db.batch([
  db.prepare('INSERT INTO appointments(id,name,phone,preferred_date,preferred_period,language,status,confirmed_at,created_at,updated_at,preferred_time,consultation_reason) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(aid,p.full_name,phone,date,Number(time.slice(0,2))<12?'morning':'afternoon','fr',start?'confirmed':'pending',start,t,t,time,reason),
  db.prepare('INSERT INTO clinical_appointment_links(appointment_id,patient_id,linked_by,created_at) VALUES(?,?,?,?)').bind(aid,pid,user.email,t)
 ]);
 await audit(db,user,'manual-booking','appointment',aid);
 return json({ok:true,id:aid},201);
}

async function updateAppointment({env,waitUntil},user,aid,d){
 const db=env.DB;
 const a=await db.prepare('SELECT * FROM appointments WHERE id=?').bind(aid).first();if(!a)fail('Demande introuvable.',404);
 const target={accept:'confirmed',refuse:'declined',cancel:'cancelled'}[d.action];if(!target)fail('Action invalide.');
 if(a.version!==d.version||a.status!==(d.action==='cancel'?'confirmed':'pending'))fail('Demande modifiée par un autre utilisateur. Actualisez.',409);
 let confirmedAt=null;
 if(d.action==='accept'){
  confirmedAt=validateInstant(toInstant(validateDay(d.date),requireText(d.time,5)));
  await assertFree(db,confirmedAt,aid);
  if(d.patientId){
   const pid=id(d.patientId);
   const link=await db.prepare('SELECT patient_id FROM clinical_appointment_links WHERE appointment_id=?').bind(aid).first();
   if(link&&link.patient_id!==pid)fail('Rendez-vous déjà rattaché à un autre patient.',409);
   if(!link)await db.prepare('INSERT INTO clinical_appointment_links(appointment_id,patient_id,linked_by,created_at) VALUES(?,?,?,?)').bind(aid,pid,user.email,now()).run();
  }
 }
 const r=await db.prepare('UPDATE appointments SET status=?,confirmed_at=COALESCE(?,confirmed_at),updated_at=?,version=version+1 WHERE id=? AND version=?').bind(target,confirmedAt,now(),aid,a.version).run();
 if(!r.meta.changes)fail('Demande modifiée. Actualisez.',409);
 await audit(db,user,'status:'+target,'appointment',aid);await enqueue(db,aid,target);waitUntil(processJobs(env));
 return json({ok:true});
}

const insertDossier=(db,did,cid,t)=>db.prepare('INSERT INTO cabinet_dossiers(id,number,consultation_id,created_at,updated_at) SELECT ?,COALESCE(MAX(number),0)+1,?,?,? FROM cabinet_dossiers').bind(did,cid,t,t);

async function updateConsultation(db,user,cid,d){
 const c=await db.prepare('SELECT * FROM cabinet_consultations WHERE id=?').bind(cid).first();if(!c)fail('Consultation introuvable.',404);
 if(d.version!==c.version)fail('Consultation modifiée par un autre utilisateur. Actualisez.',409);
 if(user.role!=='doctor'){
  const rights=await access(db);
  if(!rights.canEditMedicalNotes||Object.keys(d).some(k=>!['version','notes'].includes(k)))fail('Réservé au médecin.',403);
 }
 const billing=['cts','prescriptions','analyses'].some(k=>k in d);
 if(billing){
  const locked=await db.prepare("SELECT id FROM cabinet_dossiers WHERE consultation_id=? AND status<>'BROUILLON'").bind(cid).first();
  if(locked)fail('Feuille déjà déposée : les lignes facturées ne sont plus modifiables.',409);
 }
 const next={
  notes:'notes' in d?bounded(d.notes,4000,'Notes'):c.notes,
  motif:'motif' in d?bounded(d.motif,300,'Motif'):c.motif,
  cim10:'cim10' in d?bounded(d.cim10,20,'CIM-10'):c.cim10,
  cts:'cts' in d?cents(d.cts):c.amount_centimes,
  rx:'prescriptions' in d?JSON.stringify(lines(d.prescriptions,40,prescription)):c.prescriptions_json,
  an:'analyses' in d?JSON.stringify(lines(d.analyses,80,analysis)):c.analyses_json
 };
 const r=await db.prepare('UPDATE cabinet_consultations SET notes=?,motif=?,cim10=?,amount_centimes=?,prescriptions_json=?,analyses_json=?,version=version+1,updated_at=? WHERE id=? AND version=?').bind(next.notes,next.motif,next.cim10,next.cts,next.rx,next.an,now(),cid,c.version).run();
 if(!r.meta.changes)fail('Consultation modifiée. Actualisez.',409);
 await audit(db,user,'update','consultation',cid);return json({ok:true});
}

async function archive(env,user,did,body){
 const db=env.DB;
 if(!env.DOSSIERS)fail('Stockage R2 non configuré (binding DOSSIERS).',503);
 const d=await db.prepare('SELECT * FROM cabinet_dossiers WHERE id=?').bind(did).first();if(!d)fail('Feuille introuvable.',404);
 if(typeof body.html!=='string'||!body.html.startsWith('<!DOCTYPE html>'))fail('Document invalide.');
 const c=await db.prepare('SELECT * FROM cabinet_consultations WHERE id=?').bind(d.consultation_id).first();
 const patient=await db.prepare('SELECT p.full_name,p.birth_date,p.cin,h.full_name AS insured_name,h.cin AS insured_cin,hb.immat FROM clinical_patients p LEFT JOIN cabinet_beneficiaries b ON b.patient_id=p.id LEFT JOIN clinical_patients h ON h.id=b.holder_id LEFT JOIN cabinet_beneficiaries hb ON hb.patient_id=b.holder_id WHERE p.id=?').bind(c.patient_id).first();
 const bytes=new TextEncoder().encode(body.html);
 const sha256=hex(await crypto.subtle.digest('SHA-256',bytes));
 const t=now(),base=`dossiers/${did}/${t.replace(/[:.]/g,'-')}`,key=base+'/feuille-cnss.html';
 // Instantané construit côté serveur, sans notes ni diagnostic.
 const snapshot={dossier:{id:did,numero:d.number,statut:d.status},patient,consultation:{date:c.care_date,cts:c.amount_centimes,actes:JSON.parse(c.analyses_json).map(x=>({code:x.code,cotation:x.cotation,date:x.date,cts:x.cts})),medicaments:JSON.parse(c.prescriptions_json).filter(x=>x.exec).map(x=>({nom:x.nom,date:x.dateExec,cts:x.prixCts}))},htmlSha256:sha256,archivedBy:user.email,archivedAt:t};
 await env.DOSSIERS.put(key,bytes,{httpMetadata:{contentType:'text/html; charset=utf-8'},customMetadata:{sha256}});
 await env.DOSSIERS.put(base+'/snapshot.json',JSON.stringify(snapshot),{httpMetadata:{contentType:'application/json'}});
 await db.prepare('UPDATE cabinet_dossiers SET r2_key=?,r2_sha256=?,archived_at=?,updated_at=? WHERE id=?').bind(key,sha256,t,t,did).run();
 await audit(db,user,'archive-r2','dossier',did);
 return json({ok:true,key,sha256},201);
}

export async function cabinetRoute(context,user,path){
 const {request,env}=context,db=env.DB,method=request.method;
 permit(user,['doctor','secretary']);
 if(env.CLINICAL_ENABLED!=='true')fail('Module clinique non activé.',503);
 const [resource,rid,action]=path.split('/');
 const post=method==='POST',patch=method==='PATCH';

 if(path==='bootstrap'&&method==='GET')return bootstrap(db,user);
 if(path==='patients'&&post)return createPatient(db,user,await readBody(request));
 if(resource==='patients'&&rid&&!action&&patch){
  permit(user,['doctor']);const pid=id(rid),d=await readBody(request);
  if(!await db.prepare('SELECT id FROM clinical_patients WHERE id=?').bind(pid).first())fail('Patient introuvable.',404);
  await db.prepare("INSERT INTO cabinet_beneficiaries(patient_id,holder_id,lien,allergies,antecedents) VALUES(?,?,'SOI',?,?) ON CONFLICT(patient_id) DO UPDATE SET allergies=excluded.allergies,antecedents=excluded.antecedents").bind(pid,pid,text(d.allergies,1000),text(d.antecedents,2000)).run();
  await audit(db,user,'update','patient',pid);return json({ok:true});
 }
 if(path==='appointments'&&post)return createAppointment(context,user,await readBody(request));
 if(resource==='appointments'&&rid&&!action&&patch)return updateAppointment(context,user,id(rid),await readBody(request));

 if(path==='consultations'&&post){
  permit(user,['doctor']);const d=await readBody(request),pid=id(d.patientId);
  if(!await db.prepare('SELECT id FROM clinical_patients WHERE id=?').bind(pid).first())fail('Patient introuvable.',404);
  if(!SUJETS.includes(d.sujet))fail('Sujet invalide.');
  const cid=crypto.randomUUID(),t=now();
  await db.batch([
   db.prepare('INSERT INTO cabinet_consultations(id,patient_id,care_date,sujet,motif,amount_centimes,created_by,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)').bind(cid,pid,localDate(),d.sujet,text(d.motif,300),cents(d.cts),user.email,t,t),
   insertDossier(db,crypto.randomUUID(),cid,t)
  ]);
  await audit(db,user,'create','consultation',cid);return json({ok:true,id:cid},201);
 }
 if(resource==='consultations'&&rid&&!action&&patch)return updateConsultation(db,user,id(rid),await readBody(request));

 if(path==='dossiers'&&post){
  const d=await readBody(request),cid=id(d.consultationId),did=crypto.randomUUID();
  if(!await db.prepare('SELECT id FROM cabinet_consultations WHERE id=?').bind(cid).first())fail('Consultation introuvable.',404);
  await insertDossier(db,did,cid,now()).run();await audit(db,user,'create','dossier',did);return json({ok:true,id:did},201);
 }
 if(resource==='dossiers'&&rid&&!action&&patch){
  const did=id(rid),{statut}=await readBody(request);
  const from={DEPOSE:'BROUILLON',EN_CONTROLE:'DEPOSE',REMBOURSE:'EN_CONTROLE',REJETE:'EN_CONTROLE'}[statut];if(!from)fail('Statut invalide.');
  if(user.role!=='doctor'&&(statut!=='DEPOSE'||!(await access(db)).canSubmitSheet))fail('Réservé au médecin.',403);
  const r=await db.prepare('UPDATE cabinet_dossiers SET status=?,updated_at=? WHERE id=? AND status=?').bind(statut,now(),did,from).run();
  if(!r.meta.changes)fail('Statut déjà modifié. Actualisez.',409);
  await audit(db,user,'status:'+statut,'dossier',did);return json({ok:true});
 }
 if(resource==='dossiers'&&action==='archive'&&post)return archive(env,user,id(rid),await readBody(request,524288));
 if(resource==='dossiers'&&action==='archive'&&method==='GET'){
  if(!env.DOSSIERS)fail('Stockage R2 non configuré (binding DOSSIERS).',503);
  const did=id(rid),d=await db.prepare('SELECT number,r2_key FROM cabinet_dossiers WHERE id=?').bind(did).first();
  const object=d?.r2_key&&await env.DOSSIERS.get(d.r2_key);if(!object)fail('Archive introuvable.',404);
  await audit(db,user,'read-archive','dossier',did);
  // Téléchargement forcé : un document stocké n'est jamais exécuté sur le domaine.
  return new Response(object.body,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename="feuille-FS-${String(d.number).padStart(4,'0')}.html"`,'Cache-Control':'no-store'}});
 }
 if(path==='medications'&&post){
  const d=await readBody(request),med={id:'med-'+crypto.randomUUID(),nom:requireText(d.nom,200),dci:text(d.dci,200),forme:text(d.forme,100),dosage:text(d.dosage,100),barcode:text(d.barcode,40),prixCts:cents(d.prixCts)};
  await db.prepare('INSERT INTO cabinet_medications VALUES(?,?,?)').bind(med.id,JSON.stringify(med),now()).run();await audit(db,user,'create','medication',med.id);return json({ok:true,id:med.id},201);
 }
 if(path==='access'&&patch){
  permit(user,['doctor']);const d=await readBody(request);if(!PERMS.includes(d.key)||typeof d.value!=='boolean')fail('Droit invalide.');
  await db.prepare('INSERT INTO cabinet_settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(d.key,d.value?1:0).run();await audit(db,user,'set:'+d.key+'='+d.value,'access','secretary');return json({ok:true});
 }
 fail('Route cabinet introuvable.',404);
}
