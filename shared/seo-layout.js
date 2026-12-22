import {practicalSlugs,renderPracticalPage} from './practical-pages.js';
import {serviceChapters,splitServiceHtml,renderServiceHub} from './service-chapters.js';
import {illustratePage} from './section-illustrations.js';
import {activeForPage} from './navigation-state.js';
import {publicChrome} from './public-chrome.generated.js';
import {articleImages,imageForPath} from './article-images.js';
import {arabicHubMetadata} from '../content/service-release.mjs';
import {cabinetGeo,keepIdentityURL} from './identity-config.js';
import {renderSocialBar,socialBarCSS,identityLinks} from './social-links.js';
// Gabarit HTML + JSON-LD partagé entre le build (Node) et le Worker (D1). Aucune dépendance Node.
import {site} from './site-config.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const ldjson = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';

const T = {
  fr: {home: 'Accueil', advice: 'Conseils', doctor: 'Le docteur', book: 'Prendre rendez-vous', call: 'Appeler le cabinet', updated: 'Mis à jour le', reviewed: 'Relu et validé par le Dr Yassir Chaibi le', author: 'Cabinet du Dr Yassir Chaibi', sources: 'Sources', related: 'À lire aussi', crumbs: 'Fil d’Ariane', menu: 'Navigation principale', other: 'العربية', indexTitle: 'Conseils dermatologiques à Tanger', indexIntro: 'Ces conseils dermatologiques vous aident à comprendre les sujets abordés en consultation et à préparer vos questions. Retrouvez des repères sur la peau, les cheveux, le soleil et la préparation de votre visite au cabinet du Dr Yassir Chaibi.', indexDesc: 'Conseils du Dr Yassir Chaibi, dermatologue à Tanger : acné, cheveux, taches, soleil, grains de beauté. Informations générales avant consultation.', disclaimer: 'Informations générales, ne remplaçant pas une consultation médicale. Ce site ne traite pas les urgences.', address: 'Adresse', hours: 'Lundi–vendredi 9h–12h et 13h–17h · samedi 10h–13h30', legal: 'Mentions légales', privacy: 'Confidentialité', cookies: 'Politique et paramètres des cookies', read: 'Lire le guide', lang: 'fr-MA', dir: 'ltr', ogLocale: 'fr_MA', loc: 'fr-MA'},
  ar: {home: 'الرئيسية', advice: 'نصائح', doctor: 'الطبيب', book: 'طلب موعد', call: 'اتصلوا بالعيادة', updated: 'آخر تحديث:', reviewed: 'راجعه واعتمده د. ياسر شعيبي بتاريخ', author: 'عيادة د. ياسر شعيبي', sources: 'المصادر', related: 'اقرأوا أيضاً', crumbs: 'مسار التنقل', menu: 'التنقل الرئيسي', other: 'Français', indexTitle: 'نصائح لفهم البشرة والاستعداد للاستشارة', indexIntro: 'أدلة مبسطة لفهم البشرة والشعر والحماية من الشمس، وتحضير الأسئلة قبل زيارة الطبيب. اختاروا الموضوع المناسب لقراءة إرشادات عامة تساعد على الحوار خلال الاستشارة، وليست تشخيصاً أو وصفة علاجية.', indexDesc: 'أدلة د. ياسر شعيبي لفهم البشرة والشعر وحب الشباب والتصبغات والحماية من الشمس. معلومات عامة لتحضير أسئلتكم قبل الاستشارة، دون تشخيص عن بعد.', disclaimer: 'معلومات عامة لا تُغني عن الاستشارة الطبية. الموقع غير مخصص للطوارئ.', address: 'العنوان', hours: 'من الاثنين إلى الجمعة 9:00–12:00 و13:00–17:00 · السبت 10:00–13:30', legal: 'الإشعارات القانونية', privacy: 'سياسة الخصوصية', cookies: 'سياسة ملفات الارتباط وإعداداتها', read: 'اقرأوا الدليل', lang: 'ar-MA', dir: 'rtl', ogLocale: 'ar_MA', loc: 'ar-MA'}
};
export const strings = lang => T[lang === 'ar' ? 'ar' : 'fr'];

const prefix = lang => (lang === 'ar' ? '/ar' : '');
/** Chemin public d'une entrée : /conseils/<slug>/ pour un article, /<slug>/ pour une page. */
export const entryPath = (e, lang) => prefix(lang) + (e.kind === 'page' ? '/' + e.slug + '/' : '/conseils/' + e.slug + '/');
export const indexPath = lang => prefix(lang) + '/conseils/';
export const homePath = lang => (lang === 'ar' ? '/ar/' : '/');

const fmtDate = (iso, lang) => {
  const d = new Date(iso); if (isNaN(d)) return String(iso).slice(0, 10);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA-u-nu-latn' : 'fr-MA', {dateStyle: 'long', timeZone: 'UTC'}).format(d);
};

export function entityNodes(origin, lang) {
  const L = lang === 'ar' ? 'ar' : 'fr', img = origin + '/img/doctor.webp';
  const geo=cabinetGeo;
  const profiles=[...new Set([...(site.sameAs||[]),...identityLinks])].filter(keepIdentityURL);
  const cabinet = {
    '@type': 'Physician', '@id': origin + '/#cabinet', name: site.clinicName[L], alternateName: site.clinicName[L==='ar'?'fr':'ar'], url: origin + '/', image: img,
    telephone: site.phone, medicalSpecialty: 'https://schema.org/Dermatologic',
    address: {'@type': 'PostalAddress', streetAddress: L==='ar'?'39، شارع الأمير مولاي عبد الله':site.address.street, addressLocality: L==='ar'?'طنجة':site.address.city, postalCode: site.address.postalCode, addressCountry: site.address.country},
    ...(geo ? {geo: {'@type': 'GeoCoordinates', latitude: geo.latitude, longitude: geo.longitude}} : {}), hasMap: site.mapUrl,
    openingHoursSpecification: site.hours.map(h => ({'@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.opens, closes: h.closes})),
    contactPoint: {'@type': 'ContactPoint', telephone: site.phone, contactType: 'appointments', availableLanguage: ['French', 'Arabic']},
    employee: {'@id': origin + '/#docteur'}, logo: origin + '/img/logo.png',
    areaServed: site.areaServed.map(name => ({'@type': 'City', name: L==='ar'&&name==='Tanger'?'طنجة':name})),
    knowsLanguage: ['fr', 'ar'],
    availableService: [
      {'@type': 'MedicalProcedure', name: L === 'ar' ? 'فحص الشامات بالمنظار الجلدي' : 'Dermoscopie des grains de beauté'},
      {'@type': 'MedicalTherapy', name: L === 'ar' ? 'استشارة في طب الجلد' : 'Consultation de dermatologie médicale'},
      {'@type': 'MedicalProcedure', name: L === 'ar' ? 'الجراحة الجلدية' : 'Chirurgie dermatologique'}
    ]
  };
  cabinet.sameAs=[...new Set([site.mapUrl,...profiles].filter(Boolean))];
  const person = {
    '@type': 'Person', '@id': origin + '/#docteur', name: site.name[L], alternateName: site.name[L==='ar'?'fr':'ar'], jobTitle: site.doctor.jobTitle[L], image: img, url: origin + '/',
    knowsLanguage: site.doctor.languages, knowsAbout: ['Dermatology', 'Dermoscopy', 'Dermatologic surgery'], worksFor: {'@id': origin + '/#cabinet'}
  };
  if (site.doctor.alumniOf.length) person.alumniOf = site.doctor.alumniOf.map(name => ({'@type': 'EducationalOrganization', name}));
  person.sameAs = profiles;
  const website = {'@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: site.name.fr, inLanguage: ['fr-MA', 'ar-MA'], publisher: {'@id': origin + '/#cabinet'}};
  return [website, cabinet, person];
}

/** JSON-LD de l'accueil (remplace celui de seo/head-*.html au build). */
export function homeJsonLd(origin, lang, {title, description}) {
  const L = lang === 'ar' ? 'ar' : 'fr', url = origin + homePath(L);
  return ldjson({'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebPage', '@id': url + '#webpage', url, name: title, description, inLanguage: strings(L).loc, isPartOf: {'@id': origin + '/#website'}, about: {'@id': origin + '/#cabinet'}, primaryImageOfPage: origin + '/img/doctor.webp', dateModified: site.homeUpdated},
    ...entityNodes(origin, L)
  ]});
}

const CSS = `.link-context{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
*{box-sizing:border-box}body{margin:0;background:#F4F1EA;color:#14304F;font:17px/1.85 system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif}a{color:inherit}
.top{display:flex;flex-wrap:wrap;gap:14px 28px;align-items:center;justify-content:space-between;padding:16px 4%;border-bottom:1px solid #D9D4C9;background:#fff}
.brand{text-decoration:none;display:flex;flex-direction:column;line-height:1.3}.brand small{font-size:12px;opacity:.75}
.top nav{display:flex;flex-wrap:wrap;gap:8px 22px;align-items:center;font-size:15px}.top nav a{text-decoration:none}.top nav a:hover{text-decoration:underline}
.btn{display:inline-block;background:#14304F;color:#fff!important;padding:9px 18px;border-radius:999px;text-decoration:none}
main{max-width:800px;margin:auto;padding:30px 24px 60px}.crumbs{font-size:13px;opacity:.85}.crumbs ol{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:6px}.crumbs li+li::before{content:"›";margin-inline-end:6px}
h1{font:400 clamp(30px,5vw,44px)/1.25 Georgia,"Times New Roman",serif;margin:.5em 0 .3em}html[dir=rtl] h1{font-family:Tahoma,Arial,sans-serif;line-height:1.55}
h2{font:400 26px/1.4 Georgia,serif;margin:1.6em 0 .4em}html[dir=rtl] h2{font-family:Tahoma,Arial,sans-serif}
.list-label{font-weight:600}.meta{font-size:13px;opacity:.85;margin:0 0 1.2em}.lead{font-size:20px;line-height:1.7}.note,aside.disc{padding:16px 20px;background:#E9E5DC;font-size:15px;border-radius:6px}
.seealso{font-size:15px;border-top:1px solid #D9D4C9;padding-top:14px}ul{padding-inline-start:1.3em}
.cta{margin:2.4em 0;padding:24px;background:#14304F;color:#fff;border-radius:10px}.cta a{color:#fff}.cta .btn{background:#fff;color:#14304F!important;margin-inline-end:10px}
.cards{display:grid;gap:22px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));list-style:none;padding:0}.cards li{background:#fff;border:1px solid #D9D4C9;border-radius:10px;padding:20px}.cards h2{font-size:21px;margin:.2em 0}.cards p{font-size:15px;margin:.4em 0}.cards small{letter-spacing:1px;text-transform:uppercase;font-size:11px;opacity:.8}
footer{border-top:1px solid #D9D4C9;padding:26px 4%;font-size:14px;background:#fff}footer p{margin:.3em 0}footer nav{display:flex;gap:18px;flex-wrap:wrap}
@media(max-width:600px){body{font-size:16px}.lead{font-size:18px}}
${socialBarCSS}`;

function chrome({origin, lang, e, path, alt, title, description, jsonld, body, type = 'article', modified, noindex=false, serviceHub=false,practical=false}) {
  const t = strings(lang), canonical = origin + path;
  const hreflang = alt && !noindex ? `<link rel="alternate" hreflang="fr-MA" href="${esc(origin + alt.fr)}"><link rel="alternate" hreflang="ar-MA" href="${esc(origin + alt.ar)}"><link rel="alternate" hreflang="x-default" href="${esc(origin + alt.fr)}">` : '';
  const switchHref = alt ? (lang === 'ar' ? alt.fr : alt.ar) : (lang === 'ar' ? '/' : '/ar/');
  const alternateTitle=e?.alternateTitle || strings(lang==='ar'?'fr':'ar').indexTitle;
  const switchLabel = `${t.other} — ${alternateTitle}`;
  const og = origin + '/img/social-logo.png';
  const shell=publicChrome[lang];
  const pageKey=path.replace(/^\/ar\//,'/').replace(/^\//,'');
  let shellHeader=shell?.header.replaceAll('__PAGE__',esc(pageKey)).replaceAll('__ALTERNATE_TITLE__',esc(alternateTitle));
  const activeKey=activeForPage(path),activeDestination={docteur:homePath(lang)+'#docteur',dermatologie:homePath(lang)+'#dermatologie',pediatrie:prefix(lang)+'/dermatologie-pediatrique-tanger/',lasers:prefix(lang)+'/lasers-medicaux-tanger/',chirurgie:prefix(lang)+'/chirurgie-dermatologique-tanger/',esthetique:prefix(lang)+'/medecine-esthetique-tanger/',conseils:indexPath(lang),faq:prefix(lang)+'/faq-preparer-consultation/'}[activeKey];
  if(shellHeader&&activeDestination)shellHeader=shellHeader.replace('href="'+activeDestination+'" class=""','href="'+activeDestination+'" class="nav-active" aria-current="location"');
  const tel = site.phone;
  return `<!doctype html><html lang="${t.lang}" dir="${t.dir}"><head><meta name="color-scheme" content="light"><meta charset="utf-8"><link rel="icon" type="image/png" href="/img/favicon.png"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${noindex?'noindex, follow':'index, follow, max-image-preview:large'}"><meta name="theme-color" content="#14304F">${noindex?'':`<link rel="canonical" href="${esc(canonical)}">`}${hreflang}<meta property="og:type" content="${type}"><meta property="og:site_name" content="${esc(site.name.fr)}"><meta property="og:locale" content="${t.ogLocale}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(og)}"><meta property="og:image:alt" content="${esc(site.name[lang === 'ar' ? 'ar' : 'fr'])}">${modified ? `<meta property="article:modified_time" content="${esc(modified)}">` : ''}<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${esc(og)}">${jsonld}${shell?.assets||''}<style>${CSS}\n${shell?.css||''}</style></head><body class="content-page${practical?' practical-layout':''}${path===indexPath(lang)||serviceHub?' advice-index':''}"><div id="top"></div>
${shellHeader?`<div id="legal-menu" data-alternate-title="${esc(alternateTitle)}">${shellHeader}</div>`:`<header class="top"><a class="brand" href="${homePath(lang)}"><strong>${esc(site.name[lang === 'ar' ? 'ar' : 'fr'])}</strong><small>${esc(site.tagline[lang === 'ar' ? 'ar' : 'fr'])}</small></a><nav aria-label="${esc(t.menu)}"><a href="${homePath(lang)}">${t.home}</a><a href="${indexPath(lang)}">${t.advice}</a><a href="${esc(switchHref)}" aria-label="${esc(switchLabel)}" hreflang="${lang === 'ar' ? 'fr-MA' : 'ar-MA'}" lang="${lang === 'ar' ? 'fr' : 'ar'}">${t.other}<span class="link-context"> — ${esc(alternateTitle)}</span></a>${renderSocialBar(lang)}<a class="btn" href="tel:${tel}">${t.call}</a></nav></header>`}
<main>${body}</main>
${shell?.footer||`<footer><p><strong>${esc(site.clinicName[lang === 'ar' ? 'ar' : 'fr'])}</strong> — ${esc(site.address.street)}, ${esc(site.address.city)} · <a href="tel:${tel}">${esc(site.phoneDisplay)}</a></p><p>${t.hours}</p><nav><a href="${prefix(lang)}/mentions-legales">${t.legal}</a><a href="${prefix(lang)}/confidentialite">${t.privacy}</a><a href="${prefix(lang)}/cookies">${t.cookies}</a></nav></footer>`}</body></html>`;
}

const crumbList = (items, origin) => ({'@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({'@type': 'ListItem', position: i + 1, name, item: origin + path}))});
const crumbHtml = (items, t) => `<nav class="crumbs" aria-label="${esc(t.crumbs)}"><ol>${items.map(([n, p], i) => `<li>${i < items.length - 1 ? `<a href="${p}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>`;

/**
 * e : {kind, slug, title, seoTitle?, description, html, published, updated, reviewedAt?, sources[], related[{title,description,path}], schemaType?}
 * altPaths : {fr, ar} si les deux versions existent, sinon null (pas de hreflang erroné).
 */
export function renderEntry({origin, lang, e, altPaths, popupChapter=null}) {
  const L = lang === 'ar' ? 'ar' : 'fr', t = strings(L), basePath=entryPath(e,L), path=popupChapter?basePath+popupChapter.id+'/':basePath, url = origin + path;
  const title = popupChapter?popupChapter[L]+' | '+site.name[L]:e.seoTitle || `${e.title} | ${site.name[L]}, ${L === 'ar' ? 'طنجة' : 'Tanger'}`;
  if(popupChapter)e={...e,title:popupChapter[L].length<24?popupChapter[L]+(L==='ar'?' — معلومات للمرضى':' — informations aux patients'):popupChapter[L],description:popupChapter.body.replace(/<[^>]*>/g,' ').replace(/&#(?:x([0-9a-f]+)|(\d+));/gi,(_,h,d)=>String.fromCodePoint(parseInt(h||d,h?16:10))).replace(/&(?:amp|quot|apos|lt|gt);/g,' ').replace(/\s+/g,' ').trim().slice(0,125)};
  const crumbs = [[t.home, homePath(L)], ...(e.kind === 'article' ? [[t.advice, indexPath(L)]] : []), [e.title, path]];
  const page = {
    '@type': e.schemaType ? e.schemaType : ['Article', 'MedicalWebPage'], '@id': url + '#webpage', url, name: e.title, headline: e.title, description: e.description,
    inLanguage: t.loc, isPartOf: {'@id': origin + '/#website'}, about: {'@id': origin + '/#cabinet'}, author: {'@id': origin + '/#docteur'}, publisher: {'@id': origin + '/#cabinet'},
    datePublished: e.published, dateModified: e.updated, image: origin + (articleImages[e.slug] || '/img/doctor.webp'), breadcrumb: {'@id': url + '#breadcrumb'}
  };
  if(e.kind==='article')page.mainEntityOfPage={'@id':url+'#webpage'};
  if (e.schemaType === 'ProfilePage') page.mainEntity = {'@id': origin + '/#docteur'};
  if (e.reviewedAt) { page.reviewedBy = {'@id': origin + '/#docteur'}; page.lastReviewed = e.reviewedAt; }
  if (e.sources?.length) page.citation = e.sources.map(s => ({'@type': 'CreativeWork', name: s.name, ...(s.url ? {url: s.url} : {})}));
  const graph = {'@context': 'https://schema.org', '@graph': [page, {...crumbList(crumbs, origin), '@id': url + '#breadcrumb'}, ...entityNodes(origin, L)]};
  const meta = e.kind === 'article'
    ? `<p class="meta">${esc(t.author)}${e.updated ? ` · <time datetime="${esc(e.updated)}">${t.updated} ${esc(fmtDate(e.updated, L))}</time>` : ''}${e.reviewedAt ? ` · ${t.reviewed} ${esc(fmtDate(e.reviewedAt, L))}` : ''}</p>` : '';
  const sources = e.sources?.length ? `<section><h2>${t.sources}</h2><ul>${e.sources.map(s => `<li>${s.url ? `<a href="${esc(s.url)}" rel="noopener">${esc(s.name)}</a>` : esc(s.name)}</li>`).join('')}</ul></section>` : '';
  const related = e.related?.length ? `<section><h2>${t.related}</h2><ul>${e.related.map(r => `<li><a href="${esc(r.path)}">${esc(r.title)}</a></li>`).join('')}</ul></section>` : '';
  const practical=e.kind==='page'&&practicalSlugs.includes(e.slug);
  const illustrated=practical?renderPracticalPage(e.html,e.slug,L):e.kind==='page'?illustratePage(e.html,e.slug,L):e.html;
  const service=e.kind==='page'&&serviceChapters[e.slug]?splitServiceHtml(illustrated,e.slug,L):null;
  const body = `${crumbHtml(crumbs, t)}<article><h1>${esc(e.title)}</h1>${meta}${!popupChapter&&articleImages[e.slug]?`<figure class="article-hero"><img src="${articleImages[e.slug]}" alt="${esc(e.title)}" width="1143" height="516" fetchpriority="high" decoding="async"></figure>`:''}<div class="body">${service?renderServiceHub({service:popupChapter?{...service,intro:'',tail:''}:service,slug:e.slug,lang:L,title:e.seoTitle||`${e.title} | ${site.name[L]}`,selected:popupChapter?.id||''}):illustrated}</div></article>${sources}${related}<div class="cta"><p><strong>${t.book}</strong></p><p><a class="btn" href="tel:${site.phone}">${esc(site.phoneDisplay)}</a> <a href="${homePath(L)}#rendez-vous">${t.book} →</a></p></div><aside class="disc">${t.disclaimer}</aside>`;
  return chrome({origin, lang: L, e, path, alt: altPaths, title, description: e.description, jsonld: ldjson(graph), body, noindex:false, serviceHub:!!service, practical, type: e.kind === 'article' ? 'article' : 'website', modified: e.updated});
}

/** Page /conseils/ (et /ar/conseils/) : liste des articles publiés. */
export function renderIndex({origin, lang, items, altPaths}) {
  const L = lang === 'ar' ? 'ar' : 'fr', t = L==='ar'?{...strings(L),indexTitle:arabicHubMetadata.title,indexDesc:arabicHubMetadata.description}:strings(L), path = indexPath(L), url = origin + path;
  const crumbs = [[t.home, homePath(L)], [t.advice, path]];
  const graph = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'CollectionPage', '@id': url + '#webpage', url, name: t.indexTitle, description: t.indexDesc, inLanguage: t.loc, isPartOf: {'@id': origin + '/#website'}, about: {'@id': origin + '/#cabinet'}, breadcrumb: {'@id': url + '#breadcrumb'}, dateModified: items.map(i => i.updated).filter(Boolean).sort().pop(),
     mainEntity: {'@type': 'ItemList', itemListElement: items.map((i, n) => ({'@type': 'ListItem', position: n + 1, url: origin + i.path, name: i.title}))}},
    {...crumbList(crumbs, origin), '@id': url + '#breadcrumb'}, ...entityNodes(origin, L)]};
  const cards = items.map(i => {const image=imageForPath(i.path);return `<li class="guide"><a class="guide-image-link" href="${esc(i.path)}" aria-label="${esc(i.title)}">${image?`<img src="${image}" alt="${esc(i.title)}" width="381" height="172" loading="lazy" decoding="async">`:''}<span class="guide-arrow" aria-hidden="true">↗</span></a><small>${esc(i.category || '')}</small><h2><a href="${esc(i.path)}">${esc(i.title)}</a></h2><a class="guide-read" href="${esc(i.path)}">${t.read}<span aria-hidden="true">→</span><span class="link-context"> — ${esc(i.title)}</span></a></li>`;}).join('');
  const body = `${crumbHtml(crumbs, t)}<h1>${t.indexTitle}</h1><p class="lead">${t.indexIntro}</p><ul class="cards">${cards}</ul><aside class="disc">${t.disclaimer}</aside>`;
  return chrome({origin, lang: L, path, alt: altPaths, title: L==='ar'?arabicHubMetadata.seoTitle:`${t.indexTitle} | ${site.name[L]}`, description: t.indexDesc, jsonld: ldjson(graph), body, type: 'website'});
}
