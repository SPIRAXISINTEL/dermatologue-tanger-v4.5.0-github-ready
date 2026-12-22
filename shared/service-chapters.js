// Stable, bilingual reading routes. All medical prose comes from the existing approved page HTML.
import * as images from '../src/image-assets.js';
const item=(id,fr,ar,frMarker,arMarker,image)=>({id,fr,ar,frMarker,arMarker,image});
export const serviceChapters={
 'dermatologie-pediatrique-tanger':[
  item('nourrisson-eczema','Nourrisson : eczéma et soins de la peau','الرضيع: الأكزيما والعناية بالجلد','Nourrisson :','الرضيع:','illustrationChild0'),
  item('enfant-peau','Enfant : eczéma, verrues et infections','الطفل: الأكزيما والثآليل والعدوى','Enfant :','الطفل:','illustrationChild1'),
  item('adolescent-acne','Adolescent : acné, peau et cheveux','المراهق: حب الشباب والجلد والشعر','Adolescent :','المراهق:','illustrationChild2'),
  item('consultation-enfant','La consultation de votre enfant','استشارة الطفل','Comment se déroule','كيف تمر استشارة','photoConsultationEnfant'),
  item('preparer-consultation','Préparer la consultation','التحضير للاستشارة','Préparer la consultation','التحضير للاستشارة','illustrationChild3'),
  item('questions-parents','Questions des parents et rendez-vous','أسئلة الوالدين والموعد','Questions fréquentes des parents','أسئلة الوالدين','photoQuestionsParents')],
 'lasers-medicaux-tanger':[
  item('evaluation-laser','Évaluation avant un laser','التقييم قبل الليزر','Principaux motifs','أهم دواعي','illustrationLaser0'),
  item('epilation-diode','Épilation laser diode','إزالة الشعر بليزر الدايود','Épilation laser diode','إزالة الشعر بليزر','illustrationLaser1'),
  item('laser-co2-fractionne','Laser CO₂ fractionné','ليزر CO₂ الجزئي','Resurfacer de façon','ليزر CO₂','illustrationLaser2'),
  item('led-medicale','LED médicale','العلاج الضوئي LED','LED médicale','العلاج الضوئي LED','illustrationLaser3'),
  item('parcours-laser','Votre parcours laser','مسار العلاج بالليزر','Votre parcours laser','مسار العلاج بالليزر','photoParcoursLaser'),
  item('questions-laser','Questions sur les lasers','أسئلة حول الليزر','Questions fréquentes','أسئلة متكررة','photoQuestionsLaser')],
 'chirurgie-dermatologique-tanger':[
  item('evaluation-lesion','Évaluer une lésion cutanée','تقييم آفة جلدية','Principaux motifs','أهم أسباب','illustrationSurgery0'),
  item('biopsies-exereses','Biopsies et exérèses','الخزعات والاستئصال','Des actes adaptés','تدخلات تناسب','illustrationSurgery1'),
  item('gestes-cibles','Ongles, verrues et gestes ciblés','الأظافر والثآليل والتدخلات الموجهة','Gestes ciblés','تدخلات موجهة','illustrationSurgery2'),
  item('deroulement-suivi','Déroulement et suivi','مراحل التدخل والمتابعة','Comment se déroule','كيف تمر الرعاية','illustrationSurgery3'),
  item('preparer-intervention','Préparer votre intervention','الاستعداد للتدخل','Préparer l','الاستعداد للتدخل','illustrationFaq2'),
  item('questions-chirurgie','Questions sur la chirurgie','أسئلة حول الجراحة','Questions fréquentes','أسئلة متكررة','photoQuestionsChirurgie')],
 'medecine-esthetique-tanger':[
  item('evaluation-esthetique','Votre évaluation esthétique','التقييم التجميلي','Principaux motifs','أهم دواعي','illustrationAesthetic0'),
  item('soins-peelings-microneedling','Soins, peelings et microneedling','العناية والتقشير والوخز الدقيق','Des techniques différentes','تقنيات مختلفة','illustrationAesthetic1'),
  item('cheveux-cuir-chevelu','Cheveux et cuir chevelu','الشعر وفروة الرأس','Cheveux et cuir chevelu','الشعر وفروة الرأس','guide1'),
  item('injections-esthetiques','Les injections esthétiques','الحقن التجميلي','Corriger avec mesure','تصحيح معتدل','illustrationAesthetic3'),
  item('parcours-precautions','Votre parcours et les précautions','مسار العلاج والاحتياطات','Votre plan esthétique','خطة تجميلية','illustrationAesthetic2'),
  item('questions-esthetique','Questions sur la médecine esthétique','أسئلة حول الطب التجميلي','Questions fréquentes','أسئلة متكررة','photoQuestionsEsthetique')]
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const chapterPath=(slug,id,lang)=>(lang==='ar'?'/ar':'')+'/'+slug+'/'+id+'/';
export function splitServiceHtml(html,slug,lang){
 const definitions=serviceChapters[slug];if(!definitions)return null;
 // Related pages remain outside the reader, once, on the hub.
 const tail=html.match(/\n?<nav class="related-services"[\s\S]*$/)?.[0]||'';
 const prose=tail?html.slice(0,html.length-tail.length):html;
 const headings=[...prose.matchAll(/<(h2|h3)>([\s\S]*?)<\/\1>/g)];
 const found=definitions.map(d=>{const m=headings.find(m=>m[2].startsWith(lang==='ar'?d.arMarker:d.frMarker));if(!m)throw Error('Missing source section '+slug+'/'+d.id+' '+lang);return {...d,start:m.index,headingHtml:m[0],heading:m[2],headingText:m[2].replaceAll('&#x27;',"'").replaceAll('&#39;',"'").replaceAll('&amp;','&'),src:images[d.image]};});
 for(let i=1;i<found.length;i++)if(found[i].start<=found[i-1].start)throw Error('Unordered source sections '+slug);
 const chapters=found.map((d,i)=>({...d,html:prose.slice(d.start,i+1<found.length?found[i+1].start:prose.length),body:prose.slice(d.start+d.headingHtml.length,i+1<found.length?found[i+1].start:prose.length)}));
 return {intro:prose.slice(0,found[0].start),tail,chapters};
}
export function renderServiceHub({service,slug,lang,title,selected=''}){
 const ar=lang==='ar',base=(ar?'/ar':'')+'/'+slug+'/',read=ar?'اقرأوا المزيد':'Lire la rubrique',close=ar?'إغلاق والعودة':'Fermer et revenir',info=ar?'معلومات للمرضى':'INFORMATION PATIENT';
 const cards=service.chapters.map(c=>`<li class="guide"><a class="chapter-card" data-chapter-open="${c.id}" href="${chapterPath(slug,c.id,lang)}" aria-haspopup="dialog" aria-controls="chapter-${c.id}"><span class="guide-image-link service-image"><img src="${c.src}" width="381" height="172" alt="${esc(c[lang])}" loading="lazy" decoding="async"><span class="guide-arrow" aria-hidden="true">↗</span></span><small aria-hidden="true">${info}</small><h2>${esc(c[lang])}</h2><span class="guide-read" aria-hidden="true">${read}<span aria-hidden="true">→</span></span></a></li>`).join('');
 const visible=selected?service.chapters.filter(c=>c.id===selected):service.chapters;
 const dialogs=visible.map(c=>`<dialog id="chapter-${c.id}" class="service-popup" data-ready="${selected===c.id?'true':'false'}" data-chapter="${c.id}" data-url="${chapterPath(slug,c.id,lang)}" data-title="${esc(c[lang]+' | '+(ar?'د. ياسر شعيبي':'Dr Yassir Chaibi'))}" aria-labelledby="chapter-title-${c.id}"${selected===c.id?' open':''}><a href="${base}" class="service-popup-close" data-popup-close aria-label="${close}">×</a><p class="eyebrow">${info}</p><p class="service-popup-title" id="chapter-title-${c.id}" tabindex="-1">${selected===c.id?c.heading:''}</p><div class="service-popup-copy">${selected===c.id?`<img src="${c.src}" alt="${esc(c[lang])}" width="1200" height="800" style="display:block;width:100%;height:auto;border-radius:12px;margin:0 0 24px" decoding="async">`+c.body:''}</div><p class="popup-return"><a href="${base}" data-popup-close>${close} ←</a></p></dialog>`).join('');
 return `<div class="service-hub" data-service-hub data-base="${base}" data-selected="${esc(selected)}" data-hub-title="${esc(title)}">${selected?'':service.intro+`<ul class="cards chapter-cards">${cards}</ul>`}${dialogs}${selected?'':service.tail}</div>`;
}
