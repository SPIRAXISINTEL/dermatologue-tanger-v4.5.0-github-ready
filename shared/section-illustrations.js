// Original user-supplied artwork, cropped into separate decorative illustrations.
// No changes to source medical text or heading structure.
import * as assets from '../src/image-assets.js';
const rule=(key,index,fr,ar,tag='h2')=>({key,index,fr,ar,tag});
export const sectionIllustrations={
 'medecine-esthetique-tanger':[
  rule('aesthetic',0,'Principaux motifs de consultation','أهم دواعي الاستشارة'),
  rule('aesthetic',1,'Microneedling','الوخز الدقيق بالإبر','p'),
  rule('aesthetic',2,'Mésothérapie','الميزوثيرابي','p'),
  rule('aesthetic',3,'Corriger avec mesure','تصحيح معتدل')],
 'lasers-medicaux-tanger':[
  rule('laser',0,'POURQUOI UNE ÉVALUATION','لماذا نحتاج','h3'),
  rule('laser',1,'Épilation laser diode','إزالة الشعر بليزر'),
  rule('laser',2,'Resurfacer de façon','ليزر CO₂'),
  rule('laser',3,'LED médicale','العلاج الضوئي LED','h3')],
 'dermatologie-pediatrique-tanger':[
  rule('child',0,'Nourrisson :','الرضيع:'),rule('child',1,'Enfant :','الطفل:'),
  rule('child',2,'Adolescent :','المراهق:'),rule('child',3,'Préparer la consultation','التحضير للاستشارة')],
 'chirurgie-dermatologique-tanger':[
  rule('surgery',0,'Principaux motifs de consultation','أهم أسباب الاستشارة'),
  rule('surgery',1,'Biopsies et exérèses','الخزعات والاستئصال','h3'),
  rule('surgery',2,'Préparer l','الاستعداد للتدخل'),
  rule('surgery',3,'Analyse anatomopathologique','التحليل النسيجي','p')],
 'faq-preparer-consultation':[
  rule('faq',0,'Questions pratiques avant','أسئلة عملية'),
  rule('faq',1,'Après la consultation et','بعد الاستشارة والحالات'),
  rule('faq',2,'Comment préparer votre rendez-vous','كيف تستعدون للموعد'),
  rule('faq',3,'Comment confirmer ou reporter','كيف أؤكد الموعد','h3')],
 'contact':[
  rule('faq',3,'Coordonnées du cabinet','معلومات العيادة'),
  rule('faq',2,'Pour demander un rendez-vous','لطلب موعد'),
  rule('faq',1,'Bien utiliser le WhatsApp','الاستعمال الصحيح لواتساب'),
  rule('faq',0,'Questions fréquentes','أسئلة متكررة')]
};
export function illustratePage(html,slug,lang){
 for(const r of sectionIllustrations[slug]||[]){
  const key='illustration'+r.key[0].toUpperCase()+r.key.slice(1)+r.index;
  const src=assets[key];if(!src)throw Error('Missing illustration asset '+key);
  let done=false;
  // Some source translations use H2 where French uses H3; no heading is rewritten.
  html=html.replace(/<(h2|h3|p)>([\s\S]*?)<\/\1>/g,(all,tag,text)=>{
   if(done||!text.startsWith(r[lang]))return all;done=true;
   return all+`<figure class="section-illustration" data-illustration="${r.key}-${r.index}"><img src="${src}" width="306" height="290" alt="${lang==='ar'?'رسم توضيحي: ':'Illustration : '}${r[lang]}" loading="lazy" decoding="async"></figure>`;
  });
 }
 return html;
}
