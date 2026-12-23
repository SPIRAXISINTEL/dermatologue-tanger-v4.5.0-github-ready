import './readers-v074.js';

import {initFlowBackground} from './deferred-flow.js';
import {responsiveImageProps} from './responsive-images.js';
import {initAnalyticsConsent} from './analytics-consent.js';
import {cabinetHome} from '../content/cabinet-release.mjs';
const homeContent=cabinetHome.ar;
import {doctor480,doctor768,doctor,guide0,guide1,guide2,guide3,guide4,guide5,expertise0,expertise1,expertise2,expertise3,expertise4,expertise5} from './image-assets.js';
import {patientArticles} from './patient-articles.js';
import {guideSlugs} from '../content/guide-slugs.mjs';
import React, { useEffect, useRef, useState } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { ArrowUpRight, ArrowRight, Plus, Menu, X, MapPin, Phone, Clock, ShieldCheck, Languages, ScanLine, Sparkles, Sun, Leaf, MoveUpRight, Play, Scale, LockKeyhole, Cookie } from 'lucide-react';
import './styles.css';
import '../shared/brand-v073.css';
import SiteHeader from './SiteHeader.jsx';
import AppointmentRequest from './AppointmentRequest.jsx';
const expertiseImages = [expertise0,expertise1,expertise2,expertise3,expertise4,expertise5];
const guideImages = [guide0,guide1,guide2,guide3,guide4,guide5];


const PHONE = '+212539320407';
const MAP = 'https://maps.app.goo.gl/NuFWofurxiVVA5K78';
const WHATSAPP = 'https://wa.me/212661712484';
const treatments = [
  { title: 'الشامات وفحصها بالمنظار الجلدي', category: 'فحص الجلد', icon: ScanLine, text: 'يسمح الفحص بتقييم التغيرات الجلدية ومناقشة كيفية متابعتها.' },
  { title: 'حب الشباب والندبات', category: 'البشرة', icon: Sparkles, text: 'تعرّف على الأسئلة التي يمكن مناقشتها خلال الاستشارة.' },
  { title: 'طب الأمراض الجلدية العام', category: 'الاستشارة', icon: Plus, text: 'إرشادات تساعدك على وصف التغيرات التي تلاحظها على بشرتك.' },
  { title: 'التصبغات والبقع', category: 'التصبغات', icon: Sun, text: 'دوّن التغيرات التي تلاحظها لمناقشتها مع طبيب الجلد.' },
  { title: 'الشعر وفروة الرأس', category: 'الشعر', icon: Leaf, text: 'حضّر المعلومات المفيدة لتقييم التغيرات التي تطرأ على الشعر.' },
  { title: 'الجراحة الجلدية', category: 'الرعاية الطبية', icon: ShieldCheck, text: 'أسئلة يمكنك طرحها عند التفكير في إجراء جراحي جلدي.' },
];
const guides = [
  ['حب الشباب: فهم بشرتك بشكل أفضل', 'نصيحة جلدية', 'تعرّف على الأسئلة والمعلومات المفيدة التي يمكنك مشاركتها خلال الاستشارة.'],
  ['تساقط الشعر: متى تستشير الطبيب؟', 'الشعر', 'راجع التغيرات التي لاحظتها واستعد لموعدك.'],
  ['البقع الصبغية', 'التصبغات', 'بعض الإرشادات لوصف التغيرات التي تطرأ على بشرتك.'],
  ['الشمس وبشرتك', 'الوقاية', 'أهم المواضيع التي يمكنك مناقشتها لاختيار الحماية المناسبة من الشمس.'],
  ['فهم الندبات', 'البشرة', 'دوّن تاريخ ظهورها وتطورها قبل مناقشتها مع طبيب الجلد.'],
  ['الاستعداد لموعدك', 'الاستشارة', 'اجمع وصفاتك الطبية وأسماء المنتجات التي تستعملها والأسئلة التي ترغب في طرحها.'],
];
function SectionHeading({ label, title, children }) { return <div className="section-heading"><div><p className="eyebrow"><span/> {label}</p><h2>{title}</h2></div>{children && <p className="section-intro">{children}</p>}</div>; }
function Dialog({ item, close, change }) {
  const ref = useRef(null);
  useEffect(() => { const previous = document.activeElement; ref.current.showModal(); const onClose = () => close(); const dialog = ref.current; dialog.addEventListener('close', onClose); const old = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { dialog.removeEventListener('close', onClose); document.body.style.overflow = old; previous?.focus(); }; }, []);
  return <dialog ref={ref} className="reader" onClick={e => { if (e.target === e.currentTarget) close(); }}><button className="close" onClick={close} aria-label="إغلاق"><X/></button><p className="eyebrow">معلومات للمريض</p><h2>{item.title}</h2><div className="patient-article" onClick={e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.guide){e.preventDefault();change(a.dataset.guide);ref.current.scrollTop=0;}else if(a.dataset.section){close();}}} dangerouslySetInnerHTML={{__html:item.html}}/><aside>هذه المعلومات العامة لا تُغني عن الاستشارة الطبية.</aside><a href="#rendez-vous" className="button" onClick={close}>طلب موعد <ArrowUpRight size={17}/></a></dialog>;
}
const videoLibrary = [
 {title:'العناية بعلامات تقدم السن', src:'../assets/soin-anti-age.mp4', category:'العلاجات', icon:Sparkles},
 {title:'حب الشباب والحلول المتاحة', src:'../assets/acne-solutions.mp4', category:'العلاجات', icon:ScanLine},
 {title:'احتياطات ما بعد العلاج', src:'../assets/precautions.mp4', category:'أسئلة شائعة بالفيديو', icon:ShieldCheck},
];
function VideoPlayer({video, close}) {
 const ref=useRef(null); const [failed,setFailed]=useState(false);
 useEffect(()=>{const prior=document.activeElement, dialog=ref.current;const old=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();dialog.addEventListener('close',close);return()=>{dialog.querySelector('video')?.pause();dialog.removeEventListener('close',close);document.body.style.overflow=old;prior?.focus();};},[]);
 return <dialog className="reader video-dialog" ref={ref} onClick={e=>{if(e.target===e.currentTarget)close();}}><button className="close" onClick={close} aria-label="إغلاق المشغّل"><X/></button><p className="eyebrow">فضاء الفيديو · د. ياسر شعيبي</p><h2>{video.title}</h2>{failed?<div className="video-unavailable" role="status"><Play size={30}/><h3>هذا الفيديو غير متاح حالياً.</h3><p>لم تتم إضافة ملف الفيديو بعد. يمكنك مشاهدته هنا بمجرد إضافته من طرف العيادة.</p></div>:<video key={video.src} controls playsInline preload="metadata" onError={()=>setFailed(true)} aria-label={video.title}><source src={video.src} type="video/mp4"/>متصفحك لا يدعم تشغيل الفيديو.</video>}<p className="video-medical-note">هذه معلومات عامة لا تُغني عن الاستشارة الطبية.</p><a href="#rendez-vous" onClick={close} className="underlink">طلب موعد <ArrowUpRight size={16}/></a></dialog>;
}

export function App() {
 const [menu,setMenu]=useState(false), [reader,setReader]=useState(null);
 const articleMap = {"حب الشباب: فهم بشرتك بشكل أفضل": "acne", "تساقط الشعر: متى تستشير الطبيب؟": "cheveux", "البقع الصبغية": "taches", "الشمس وبشرتك": "soleil", "فهم الندبات": "cicatrices", "الاستعداد لموعدك": "rendez-vous", "الشامات وفحصها بالمنظار الجلدي": "taches", "حب الشباب والندبات": "acne", "طب الأمراض الجلدية العام": "rendez-vous", "التصبغات والبقع": "taches", "الشعر وفروة الرأس": "cheveux", "الجراحة الجلدية": "cicatrices"};
 const openGuide = key => {const a=patientArticles.ar[key];setReader({title:a.title,html:a.html});};
 const open = (title,text) => openGuide(articleMap[title]||'rendez-vous');
 const guideHref = title => '/ar/conseils/'+guideSlugs[articleMap[title]||'rendez-vous']+'/';
 const links=[['الطبيب','docteur'],['طب الجلد','dermatologie'],['التجميل','esthetique'],['نصائح','conseils'],['الفيديوهات','videos'],['أسئلة شائعة','faq']];
 return <><div id="top" className="page-top" tabIndex={-1}/><a className="skip-link" href="#contenu">الانتقال إلى المحتوى</a><SiteHeader lang="ar"/><main id="contenu">
 <section className="hero section" id="docteur"><div className="hero-copy"><p className="eyebrow"><span/> عيادة الأمراض الجلدية · طنجة</p><h1>{homeContent.title}</h1><p className="hero-subtitle">{homeContent.subtitle}</p><p className="hero-description">{homeContent.heroDescription}</p><div className="hero-actions"><a className="button" href="#rendez-vous">طلب موعد <ArrowUpRight size={18}/></a><a className="underlink" href="#dermatologie">اكتشف مجالات العناية <ArrowRight size={16}/></a></div><div className="hero-note"><span className="status-dot"/> الاستشارات بموعد مسبق <span className="divider"/> الفرنسية والعربية</div></div><div className="hero-art doctor-portrait"><img src={doctor768} srcSet={`${doctor480} 480w, ${doctor768} 768w, ${doctor} 1000w`} sizes="(max-width: 560px) 88vw, (max-width: 800px) 76vw, 42vw" loading="eager" alt="د. ياسر شعيبي في عيادته للأمراض الجلدية" className="doctor-photo" width="1000" height="750" decoding="async" fetchPriority="high"/><div className="art-card"><div className="art-card-icon"><Plus size={22}/></div><div><strong>رعاية جلدية<br/>تُنصت إليك.</strong><span>د. ياسر شعيبي · طنجة</span></div><ArrowUpRight size={20}/></div></div></section>
 <div className="trust-strip section">{[[ScanLine,'المنظار الجلدي','الكشف والمتابعة'],[Languages,'الفرنسية · العربية','لمرافقتك بشكل أفضل'],[MapPin,'في قلب طنجة','39، شارع الأمير مولاي عبد الله']].map(([Icon,title,text])=><div key={title}><Icon size={25} strokeWidth={1.3}/><span><strong>{title}</strong><small>{text}</small></span></div>)}</div>
 <section id="dermatologie" className="section expertise"><SectionHeading label="مجالات العناية" title={<>عناية خاصة.<br/>لكل بشرة.</>}>الرضّع والأطفال والمراهقون والبالغون: ترافقكم العيادة في أبرز مجالات طب الجلد.</SectionHeading><div className="treatment-grid">{treatments.map(({category,icon:Icon},i)=>{const {title,text}=homeContent.cards[i];return <a className="treatment" key={title} href={["/ar/dermatologie-medicale-tanger/", "/ar/dermatologie-pediatrique-tanger/", "/ar/chirurgie-dermatologique-tanger/", "/ar/dermatologie-medicale-tanger/surveillance-grains-de-beaute/", "/ar/medecine-esthetique-tanger/", "/ar/lasers-medicaux-tanger/"][i]}><div className="expertise-picture"><img src={expertiseImages[i]} alt={`رسم توضيحي: ${title}`} {...responsiveImageProps(expertiseImages[i],"(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 403px")} decoding="async" loading="lazy"/></div><div className="expertise-caption"><p className="eyebrow">{["طب الجلد", "الطفل والمراهق", "جراحة الجلد", "منظار الجلد والمتابعة", "الطب التجميلي", "الليزر الطبي"][i]}</p><span>0{i+1}</span></div><h3>{title}</h3><p>{text}</p><span className="card-link">اعرف المزيد <ArrowUpRight size={18}/></span></a>})}</div><div className="other-topics"><span>أيضاً في العيادة</span>{['الالتهابات الجلدية','الحزام الناري والهربس','الفطريات'].map(t=><button key={t} onClick={()=>open(t,'دوّن الأعراض وتطورها لوصفها خلال الاستشارة.')}>{t} <Plus size={14}/></button>)}</div><p className="all-guides"><a className="underlink" href="/ar/dermatologie-medicale-tanger/">طب الجلد</a> · <a className="underlink" href="/ar/chirurgie-dermatologique-tanger/">الجراحة الجلدية</a> · <a className="underlink" href="/ar/medecine-esthetique-tanger/">الطب التجميلي</a> · <a className="underlink" href="/ar/docteur/">الطبيب</a> · <a className="underlink" href="/ar/lasers-medicaux-tanger/">الليزر الطبي</a> · <a className="underlink" href="/ar/dermatologie-pediatrique-tanger/">الأمراض الجلدية عند الأطفال</a> · <a className="underlink" href="/ar/faq-preparer-consultation/">الأسئلة والاستعداد</a> · <a className="underlink" href="/ar/contact/">الاتصال</a></p></section>
 <section className="approach section" id="esthetique"><div><p className="eyebrow"><span/> الإنصات. الفهم. المرافقة.</p><h2>{homeContent.approachTitle}</h2><p>{homeContent.approachText}</p><a href="#rendez-vous" className="underlink">احجز استشارة مع الطبيب <ArrowUpRight size={17}/></a></div><div className="timeline">{homeContent.steps.map(([t,p],i)=><div key={t}><span>0{i+1}</span><div><h3>{t}</h3><p>{p}</p></div></div>)}</div></section>
 <section className="section advice" id="conseils"><SectionHeading label="دليل العيادة" title="افهم بشرتك بشكل أفضل.">إرشادات بسيطة للاطلاع وتحضير أسئلتك للاستشارة المقبلة.</SectionHeading><div className="guide-grid">{guides.map(([title,category,text],i)=><a key={title} className="guide" href={guideHref(title)}><div className={`guide-art guide-art-${i}`}><img src={guideImages[i]} alt={`رسم توضيحي: ${title}`} className="guide-illustration" {...responsiveImageProps(guideImages[i],"(max-width: 600px) 44vw, (max-width: 1000px) 45vw, 403px")} decoding="async" loading="lazy"/><ArrowUpRight size={20}/></div><p className="eyebrow">{category}</p><h3>{title}</h3><span className="card-link">اقرأ الدليل <ArrowRight size={16}/></span></a>)}</div><p className="all-guides"><a className="underlink" href="/ar/conseils/">كل النصائح →</a></p><p className="disclaimer">هذه المعلومات لا تُغني عن التشخيص أو الاستشارة الطبية.</p></section>

 <AppointmentRequest lang="ar"/>
 <section className="section faq" id="faq"><SectionHeading label="أسئلة شائعة" title="قبل زيارتك."/><div>{homeContent.faq.map(([q,a])=><details key={q}><summary>{q}<Plus size={18}/></summary><p>{a}</p></details>)}</div></section>
 <section id="contact" className="section contact"><div><p className="eyebrow"><span/> معلومات الاتصال والمواعيد</p><h2>يسعدنا<br/>استقبالكم.</h2><p>39، شارع الأمير مولاي عبد الله<br/>90000 طنجة، المغرب</p><a className="underlink" href={MAP} target="_blank" rel="noopener noreferrer">الاتجاهات عبر خرائط غوغل <ArrowUpRight size={17}/></a></div><div className="contact-details"><h3>لنتحدث عن موعدك.</h3><a href={`tel:${PHONE}`} className="contact-phone">05 39 32 04 07 <ArrowUpRight/></a><a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="underlink">راسلنا عبر واتساب <ArrowUpRight size={16}/></a><div className="hours"><h4><Clock size={16}/> أوقات عمل العيادة</h4><div><span>الاثنين — الجمعة</span><span>09:00–12:00 / 13:00–17:00</span></div><div><span>السبت</span><span>10:00–13:30</span></div><div><span>الأحد</span><span>مغلق</span></div></div></div></section>
 </main><footer className="section"><div className="footer-top"><a href="#top" className="back-top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});history.replaceState(null,'','#top');}}>العودة إلى الأعلى <MoveUpRight size={17}/></a></div><nav className="legal-links" aria-label="المعلومات القانونية"><a href="mentions-legales"><Scale size={15} strokeWidth={1.5} aria-hidden="true"/>الإشعارات القانونية</a><a href="confidentialite"><LockKeyhole size={15} strokeWidth={1.5} aria-hidden="true"/>سياسة الخصوصية</a><a href="cookies"><Cookie size={15} strokeWidth={1.5} aria-hidden="true"/>سياسة ملفات الارتباط وإعداداتها</a></nav><div className="footer-bottom"><span>© {new Date().getFullYear()} د. ياسر شعيبي · طنجة</span></div></footer>{reader&&<Dialog item={reader} close={()=>setReader(null)} change={openGuide}/>}</>;
}
if (typeof document !== 'undefined' && !window.__CABINET_MANUAL_MOUNT__) { const root = document.getElementById('root'); const app = <React.StrictMode><App/></React.StrictMode>; if (root.hasChildNodes()) hydrateRoot(root, app); else createRoot(root).render(app); }

export {SiteHeader};

if(typeof document!=='undefined'&&!window.__CABINET_MANUAL_MOUNT__)initFlowBackground();

if(typeof document!=='undefined'&&!window.__CABINET_MANUAL_MOUNT__)initAnalyticsConsent();
