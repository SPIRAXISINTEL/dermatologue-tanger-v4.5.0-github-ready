// FAQ/contact enhancement: approved source prose is partitioned, never rewritten.
import {illustrationFaq0,illustrationFaq1,illustrationFaq2,illustrationFaq3} from '../src/image-assets.js';
const paths={pin:'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',calendar:'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z M8 14h2m4 0h2m-8 4h2',check:'m8 12 3 3 5-6 M9 3H5v18h14V3h-4 M9 2h6v4H9Z',chat:'M21 11a8 8 0 0 1-8 8H8l-5 3 1-7a8 8 0 1 1 17-4Z M8 10h8m-8 4h5',help:'M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',clock:'M12 8v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',skin:'M4 4h6M4 4v6m16-6h-6m6 0v6M4 20h6m-6 0v-6m16 6h-6m6 0v-6 M9 11c0-4 6-4 6 0 3 4-3 7-3 7s-6-3-3-7Z',phone:'m5 3 4 1 1 5-3 2a17 17 0 0 0 6 6l2-3 5 1 1 4c0 5-18 0-18-13Z',shield:'m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z m-4 10 3 3 5-6',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'};
export const practicalIcon=(name='check')=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.check}"/></svg>`;
export const practicalSlugs=['faq-preparer-consultation','contact'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraphs=html=>[...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m=>m[1]);
const sectionHead=(title,icon='check')=>`<div class="practical-section-head"><span class="practical-icon">${practicalIcon(icon)}</span><h2>${title}</h2></div>`;
const illustration=(src)=>`<img class="practical-illustration" role="presentation" aria-hidden="true" src="${src}" alt="" width="112" height="106" loading="lazy" decoding="async">`;
const cardGrid=(ps,icons=['check','calendar','shield','skin'],numbered=false)=>`<div class="practical-grid ${ps.length>8?'grid-three':'grid-four'}">${Array.from({length:Math.floor(ps.length/2)},(_,i)=>{const m=numbered&&ps[i*2].match(/^(\d\d)\s+([\s\S]*)$/);return `<article class="practical-card">${m?`<span class="practical-number">${m[1]}</span>`:''}<span class="practical-card-icon">${practicalIcon(icons[i%icons.length])}</span><h3>${m?m[2]:ps[i*2]}</h3><p>${ps[i*2+1]}</p></article>`;}).join('')}</div>${ps.length%2?`<p>${ps.at(-1)}</p>`:''}`;
function cards(ps,icons,numbered=false){
 if(numbered){const pairs=Array.from({length:Math.floor(ps.length/2)},(_,i)=>ps.slice(i*2,i*2+2));pairs.sort((a,b)=>parseInt(a[0])-parseInt(b[0]));ps=pairs.flat().concat(ps.length%2?[ps.at(-1)]:[]);}
 return cardGrid(ps,icons,numbered);
}
const callout=(html)=>`<aside class="practical-callout"><span class="practical-card-icon">${practicalIcon('shield')}</span><div>${html}</div></aside>`;
const block=(html,marker)=>{const m=[...html.matchAll(/<(h2|h3)>([\s\S]*?)<\/\1>/g)].find(m=>m[2].startsWith(marker));if(!m)throw Error('Missing practical section '+marker);return m.index;};
const headingBody=html=>{const m=html.match(/^\s*<(h2|h3)>([\s\S]*?)<\/\1>/);if(!m)throw Error('Missing practical heading');return {heading:m[2],body:html.slice(m[0].length)};};
function accordions(html){
 const headings=[...html.matchAll(/<h3>([\s\S]*?)<\/h3>/g)];if(!headings.length)return html;
 return html.slice(0,headings[0].index)+`<div class="practical-accordion">`+headings.map((m,i)=>`<details><summary><span class="practical-qmark">?</span><span>${m[1]}</span><span class="practical-plus" aria-hidden="true">+</span></summary><div class="practical-answer">${html.slice(m.index+m[0].length,i+1<headings.length?headings[i+1].index:html.length)}</div></details>`).join('')+'</div>';
}
function fragment(html,start,end){return html.slice(start,end).trim();}
export function practicalPanels(source,slug,lang){
 if(!practicalSlugs.includes(slug))return null;
 const ar=lang==='ar',tail=source.match(/\n?<nav class="related-services"[\s\S]*$/)?.[0]||'',html=tail?source.slice(0,-tail.length):source;
 const panel=(id,label,icon,body)=>({id,label,icon,html:body});
 if(slug==='contact'){
  const markers=ar?['معلومات العيادة','لطلب موعد','الاستعمال الصحيح','أسئلة متكررة']:['Coordonnées du cabinet','Pour demander','Bien utiliser','Questions fréquentes'];
  const points=markers.map(m=>block(html,m));const pieces=points.map((p,i)=>headingBody(fragment(html,p,points[i+1])));
  const coord=paragraphs(pieces[0].body),pairs=coord.slice(0,8);
  const coordCards=`<div class="practical-grid grid-four practical-coordinates">${Array.from({length:4},(_,i)=>{const href=(ar?i===0:i===1)?'tel:+212539320407':(ar?i===3:i===2)?'https://wa.me/212661712484':(ar?i===1:i===0)?'https://maps.app.goo.gl/NuFWofurxiVVA5K78':null;const tag=href?'a':'div';return `<${tag} class="practical-card"${href?` href="${href}"${href.startsWith('http')?' target="_blank" rel="noopener noreferrer"':''}`:''}><span class="practical-card-icon">${practicalIcon((ar?['phone','pin','calendar','chat']:['pin','phone','chat','calendar'])[i])}</span><p class="practical-label">${pairs[i*2]}</p><p class="practical-value">${pairs[i*2+1]}</p>${href?'<span class="practical-card-arrow" aria-hidden="true">↗</span>':''}</${tag}>`;}).join('')}</div>`;
  const map=`<div class="practical-mapbar">${practicalIcon('pin')}<div>${coord.slice(8).map(p=>`<p>${p}</p>`).join('')}</div><a class="practical-button" href="https://maps.app.goo.gl/NuFWofurxiVVA5K78" target="_blank" rel="noopener noreferrer">${ar?'الاتجاهات':'Itinéraire'} ↗</a></div>`;
  const whatsapp=pieces[2].body;const yes=whatsapp.indexOf('<h3>'),no=whatsapp.indexOf('<h3>',yes+1);const wa=`${whatsapp.slice(0,yes)}<div class="practical-grid grid-two"><article class="practical-card practical-yes">${practicalIcon('check')}${whatsapp.slice(yes,no)}</article><article class="practical-card practical-no">${practicalIcon('shield')}${whatsapp.slice(no)}</article></div>`;
  const urgent=pieces[3].body.lastIndexOf(ar?'<p>الحالات المستعجلة':'<p>URGENCES');
  const faqHtml=urgent<0?pieces[3].body:pieces[3].body.slice(0,urgent);
  return {intro:fragment(html,0,points[0]),tail,warning:urgent<0?'':callout(pieces[3].body.slice(urgent)),panels:[
   panel('coordonnees',ar?'معلومات الاتصال':'Coordonnées','pin',illustration(illustrationFaq1)+sectionHead(pieces[0].heading,'pin')+coordCards+map),
   panel('rendez-vous',ar?'طلب موعد':'Rendez-vous','calendar',illustration(illustrationFaq2)+sectionHead(pieces[1].heading,'calendar')+cards(paragraphs(pieces[1].body),['phone','check','calendar','clock'],true)+contactActions(ar)),
   panel('whatsapp',ar?'واتساب':'WhatsApp','chat',illustration(illustrationFaq3)+sectionHead(pieces[2].heading,'chat')+wa),
   panel('questions',ar?'أسئلة متكررة':'Questions fréquentes','help',sectionHead(pieces[3].heading,'help')+accordions(faqHtml)),
   panel('horaires-acces',ar?'الأوقات والوصول':'Horaires & accès','clock',hours(ar))
  ]};
 }
 const markers=ar?['الأساسيات في','كيف تستعدون','أسئلة عملية','بعد الاستشارة']:['L&#x27;essentiel','Comment préparer','Questions pratiques','Après la consultation et'];
 const points=markers.map(m=>block(html,m));const prep=fragment(html,points[0],points[1]),motifs=fragment(html,points[1],points[2]);
 const prepFirst=headingBody(prep),prepNext=block(prep,ar?'ومن المفيد':'Pensez également');const steps=paragraphs(prep.slice(prepFirst.heading.length+9,prepNext)); // paragraph extraction ignores heading markup
 const preparation=illustration(illustrationFaq2)+sectionHead(prepFirst.heading,'check')+cards(steps.slice(0,8),['skin','calendar','check','shield'],true)+callout(steps.slice(8).map(p=>`<p>${p}</p>`).join(''))+`<div class="practical-card practical-wide">${prep.slice(prepNext)}</div>`;
 const motifHead=headingBody(motifs),photo=block(motifs,ar?'ما فائدة الصور':'Photos :');const motifPs=paragraphs(motifs.slice(motifs.indexOf('</h2>')+5,photo));
 const motifLayout=illustration(illustrationFaq0)+sectionHead(motifHead.heading,'skin')+cards(motifPs,['skin','sun','check','shield','help','calendar'])+`<div class="practical-card practical-wide">${motifs.slice(photo)}</div>`;
 const questions=headingBody(fragment(html,points[2],points[3])),follow=headingBody(fragment(html,points[3]));
 return {intro:fragment(html,0,points[0]),tail,panels:[
  panel('preparation',ar?'الاستعداد للموعد':'Bien se préparer','check',preparation),
  panel('selon-motif',ar?'حسب سبب الاستشارة':'Selon votre motif','skin',motifLayout),
  panel('questions',ar?'أسئلة عملية':'Questions pratiques','help',sectionHead(questions.heading,'help')+accordions(questions.body)),
  panel('suivi',ar?'بعد الاستشارة':'Après la consultation','chat',illustration(illustrationFaq3)+sectionHead(follow.heading,'chat')+accordions(follow.body))
 ]};
}
const contactActions=ar=>`<div class="practical-actions"><a class="practical-button" href="tel:+212539320407">${practicalIcon('phone')}<span dir="ltr">05 39 32 04 07</span></a><a class="practical-button secondary" href="https://wa.me/212661712484" target="_blank" rel="noopener noreferrer">${practicalIcon('chat')}${ar?'واتساب المهني':'WhatsApp professionnel'} ↗</a></div>`;
function hours(ar){return sectionHead(ar?'أوقات العيادة والوصول':'Horaires du cabinet et accès','clock')+`<div class="practical-grid grid-two"><div class="practical-card"><h3>${ar?'أوقات العمل':'Horaires du cabinet'}</h3><dl class="practical-hours"><div><dt>${ar?'الاثنين — الجمعة':'Lundi — Vendredi'}</dt><dd dir="ltr">9h–12h / 13h–17h</dd></div><div><dt>${ar?'السبت':'Samedi'}</dt><dd dir="ltr">10h–13h30</dd></div><div><dt>${ar?'الأحد':'Dimanche'}</dt><dd>${ar?'مغلق':'Fermé'}</dd></div></dl></div><div class="practical-card">${practicalIcon('pin')}<h3>${ar?'عنوان العيادة':'Adresse du cabinet'}</h3><p>${ar?'39، شارع الأمير مولاي عبد الله، 90000 طنجة، المغرب':'39, avenue Prince Moulay Abdellah<br>90000 Tanger, Maroc'}</p><a class="practical-button" href="https://maps.app.goo.gl/NuFWofurxiVVA5K78" target="_blank" rel="noopener noreferrer">${ar?'الاتجاهات عبر خرائط جوجل':'Itinéraire sur Google Maps'} ↗</a></div></div>`+contactActions(ar);}
export function renderPracticalPage(html,slug,lang){
 const seen=new Set();html=html.replace(/<p>[\s\S]*?<\/p>/g,p=>{if(seen.has(p))return '';seen.add(p);return p;});
 const model=practicalPanels(html,slug,lang);if(!model)return html;
 const intro=model.intro.replace(/^<h2>([\s\S]*?)<\/h2>/,'<p class="practical-intro-title">$1</p>');
 return `<div class="practical-page" data-practical-page>${intro}<nav class="practical-tabs" aria-label="${lang==='ar'?'أقسام الصفحة':'Rubriques de la page'}">${model.panels.map(p=>`<a class="practical-tab" id="tab-${p.id}" href="#${p.id}" data-tab="${p.id}">${practicalIcon(p.icon)}<span>${esc(p.label)}</span></a>`).join('')}</nav><div class="practical-panels">${model.panels.map(p=>`<section class="practical-panel" id="${p.id}" data-panel="${p.id}" aria-labelledby="tab-${p.id}">${p.html}</section>`).join('')}</div>${model.warning||''}${model.tail}</div>`;
}
