import './readers-v074.js';

import {initFlowBackground} from './deferred-flow.js';
import {responsiveImageProps} from './responsive-images.js';
import {initAnalyticsConsent} from './analytics-consent.js';
import {cabinetHome} from '../content/cabinet-release.mjs';
const homeContent=cabinetHome.fr;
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
  { title: 'Grains de beauté & dermoscopie', category: 'EXAMEN DERMATOLOGIQUE', icon: ScanLine, text: 'Un examen permet d’évaluer les lésions cutanées et de discuter de leur surveillance.' },
  { title: 'Acné & cicatrices', category: 'PEAU', icon: Sparkles, text: 'Comprendre les questions à aborder lors d’une consultation.' },
  { title: 'Dermatologie générale', category: 'CONSULTATION', icon: Plus, text: 'Des repères pour parler des changements de votre peau.' },
  { title: 'Pigmentation & taches', category: 'PIGMENTATION', icon: Sun, text: 'Notez les changements observés pour en discuter avec votre dermatologue.' },
  { title: 'Cheveux & cuir chevelu', category: 'CHEVEUX', icon: Leaf, text: 'Préparez les informations utiles à l’évaluation d’un changement capillaire.' },
  { title: 'Chirurgie dermatologique', category: 'PRISE EN CHARGE', icon: ShieldCheck, text: 'Les questions à poser lorsqu’un geste dermatologique est envisagé.' },
];
const guides = [
  ['Acné : mieux comprendre sa peau', 'CONSEIL DERMATOLOGIQUE', 'Découvrez les questions à poser et les informations utiles à partager en consultation.'],
  ['Chute de cheveux : quand consulter ?', 'CHEVEUX', 'Faites le point sur les changements observés et préparez votre rendez-vous.'],
  ['Taches pigmentaires', 'PIGMENTATION', 'Quelques repères pour décrire les changements de votre peau.'],
  ['Le soleil et votre peau', 'PRÉVENTION', 'Les principaux sujets à aborder pour adapter votre protection solaire.'],
  ['Comprendre les cicatrices', 'PEAU', 'Notez leur ancienneté et leur évolution avant d’en discuter avec votre dermatologue.'],
  ['Préparer votre rendez-vous', 'CONSULTATION', 'Rassemblez vos ordonnances, les produits utilisés et les questions que vous souhaitez poser.'],
];
function SectionHeading({ label, title, children }) { return <div className="section-heading"><div><p className="eyebrow"><span/> {label}</p><h2>{title}</h2></div>{children && <p className="section-intro">{children}</p>}</div>; }
function Dialog({ item, close, change }) {
  const ref = useRef(null);
  useEffect(() => { const previous = document.activeElement; ref.current.showModal(); const onClose = () => close(); const dialog = ref.current; dialog.addEventListener('close', onClose); const old = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { dialog.removeEventListener('close', onClose); document.body.style.overflow = old; previous?.focus(); }; }, []);
  return <dialog ref={ref} className="reader" onClick={e => { if (e.target === e.currentTarget) close(); }}><button className="close" onClick={close} aria-label="Fermer"><X/></button><p className="eyebrow">INFORMATION PATIENT</p><h2>{item.title}</h2><div className="patient-article" onClick={e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.guide){e.preventDefault();change(a.dataset.guide);ref.current.scrollTop=0;}else if(a.dataset.section){close();}}} dangerouslySetInnerHTML={{__html:item.html}}/><aside>Ces informations générales ne remplacent pas une consultation médicale.</aside><a href="#rendez-vous" className="button" onClick={close}>Prendre rendez-vous <ArrowUpRight size={17}/></a></dialog>;
}
const videoLibrary = [
 {title:'Soin anti-âge', src:'assets/soin-anti-age.mp4', category:'Traitements', icon:Sparkles},
 {title:'Acné & solutions', src:'assets/acne-solutions.mp4', category:'Traitements', icon:ScanLine},
 {title:'Précautions post-traitement', src:'assets/precautions.mp4', category:'FAQ vidéos', icon:ShieldCheck},
];
function VideoPlayer({video, close}) {
 const ref=useRef(null); const [failed,setFailed]=useState(false);
 useEffect(()=>{const prior=document.activeElement, dialog=ref.current;const old=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();dialog.addEventListener('close',close);return()=>{dialog.querySelector('video')?.pause();dialog.removeEventListener('close',close);document.body.style.overflow=old;prior?.focus();};},[]);
 return <dialog className="reader video-dialog" ref={ref} onClick={e=>{if(e.target===e.currentTarget)close();}}><button className="close" onClick={close} aria-label="Fermer le lecteur"><X/></button><p className="eyebrow">ESPACE VIDÉO · DR YASSIR CHAIBI</p><h2>{video.title}</h2>{failed?<div className="video-unavailable" role="status"><Play size={30}/><h3>Cette vidéo n’est pas encore disponible.</h3><p>Le fichier vidéo n’a pas été fourni. Vous pourrez le consulter ici une fois ajouté par le cabinet.</p></div>:<video key={video.src} controls playsInline preload="metadata" onError={()=>setFailed(true)} aria-label={video.title}><source src={video.src} type="video/mp4"/>Votre navigateur ne prend pas en charge la lecture vidéo.</video>}<p className="video-medical-note">Ces informations sont générales et ne remplacent pas une consultation médicale.</p><a href="#rendez-vous" onClick={close} className="underlink">Prendre rendez-vous <ArrowUpRight size={16}/></a></dialog>;
}

export function App() {
 const [menu,setMenu]=useState(false), [reader,setReader]=useState(null);
 const articleMap = {"Acné : mieux comprendre sa peau": "acne", "Chute de cheveux : quand consulter ?": "cheveux", "Taches pigmentaires": "taches", "Le soleil et votre peau": "soleil", "Comprendre les cicatrices": "cicatrices", "Préparer votre rendez-vous": "rendez-vous", "Grains de beauté & dermoscopie": "taches", "Acné & cicatrices": "acne", "Dermatologie générale": "rendez-vous", "Pigmentation & taches": "taches", "Cheveux & cuir chevelu": "cheveux", "Chirurgie dermatologique": "cicatrices"};
 const openGuide = key => {const a=patientArticles.fr[key];setReader({title:a.title,html:a.html});};
 const open = (title,text) => openGuide(articleMap[title]||'rendez-vous');
 const guideHref = title => '/conseils/'+guideSlugs[articleMap[title]||'rendez-vous']+'/';
 const links=[['Docteur','docteur'],['Dermatologie','dermatologie'],['Esthétique','esthetique'],['Conseils','conseils'],['Vidéos','videos'],['FAQ','faq']];
 return <><div id="top" className="page-top" tabIndex={-1}/><a className="skip-link" href="#contenu">Aller au contenu</a><SiteHeader lang="fr"/><main id="contenu">
 <section className="hero section" id="docteur"><div className="hero-copy"><p className="eyebrow"><span/> CABINET DE DERMATOLOGIE · TANGER</p><h1>{homeContent.title}</h1><p className="hero-subtitle">{homeContent.subtitle}</p><p className="hero-description">{homeContent.heroDescription}</p><div className="hero-actions"><a className="button" href="#rendez-vous">Prendre rendez-vous <ArrowUpRight size={18}/></a><a className="underlink" href="#dermatologie">Découvrir la dermatologie <ArrowRight size={16}/></a></div><div className="hero-note"><span className="status-dot"/> Consultations sur rendez-vous <span className="divider"/> Français & arabe</div></div><div className="hero-art doctor-portrait"><img src={doctor768} srcSet={`${doctor480} 480w, ${doctor768} 768w, ${doctor} 1000w`} sizes="(max-width: 560px) 88vw, (max-width: 800px) 76vw, 42vw" loading="eager" alt="Dr Yassir Chaibi dans son cabinet de dermatologie" className="doctor-photo" width="1000" height="750" decoding="async" fetchPriority="high"/><div className="art-card"><div className="art-card-icon"><Plus size={22}/></div><div><strong>Une dermatologie<br/>à votre écoute.</strong><span>Dr Yassir Chaibi · Tanger</span></div><ArrowUpRight size={20}/></div></div></section>
 <div className="trust-strip section">{[[ScanLine,'Dermoscopie','Dépistage et surveillance'],[Languages,'Français · Arabe','Pour mieux vous accompagner'],[MapPin,'Au cœur de Tanger','39, av. Prince Moulay Abdellah']].map(([Icon,title,text])=><div key={title}><Icon size={25} strokeWidth={1.3}/><span><strong>{title}</strong><small>{text}</small></span></div>)}</div>
 <section id="dermatologie" className="section expertise"><SectionHeading label="DERMATOLOGIE" title={<>Au cabinet, une dermatologie attentive <br/>pour chaque peau.</>}>Nourrissons, enfants, adolescents et adultes : le cabinet vous accompagne dans les principaux domaines de la dermatologie.</SectionHeading><div className="treatment-grid">{treatments.map(({category,icon:Icon},i)=>{const {title,text}=homeContent.cards[i];return <a className="treatment" key={title} href={["/dermatologie-medicale-tanger/", "/dermatologie-pediatrique-tanger/", "/chirurgie-dermatologique-tanger/", "/dermatologie-medicale-tanger/surveillance-grains-de-beaute/", "/medecine-esthetique-tanger/", "/lasers-medicaux-tanger/"][i]}><div className="expertise-picture"><img src={expertiseImages[i]} alt={`Illustration : ${title}`} {...responsiveImageProps(expertiseImages[i],"(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 403px")} decoding="async" loading="lazy"/></div><div className="expertise-caption"><p className="eyebrow">{["DERMATOLOGIE MÉDICALE", "ENFANT & ADOLESCENT", "CHIRURGIE CUTANÉE", "DERMOSCOPIE & SURVEILLANCE", "MÉDECINE ESTHÉTIQUE", "LASERS MÉDICAUX"][i]}</p><span>0{i+1}</span></div><h3>{title}</h3><p>{text}</p><span className="card-link">En savoir plus <ArrowUpRight size={18}/></span></a>})}</div><div className="other-topics"><span>Également au cabinet</span>{['Infections cutanées','Zona et herpès','Mycoses'].map(t=><button key={t} onClick={()=>open(t,'Notez les symptômes et leur évolution pour les décrire lors de votre consultation.')}>{t} <Plus size={14}/></button>)}</div><p className="all-guides"><a className="underlink" href="/dermatologie-medicale-tanger/">Dermatologie médicale</a> · <a className="underlink" href="/chirurgie-dermatologique-tanger/">Chirurgie dermatologique</a> · <a className="underlink" href="/medecine-esthetique-tanger/">Médecine esthétique</a> · <a className="underlink" href="/docteur/">Le docteur</a> · <a className="underlink" href="/lasers-medicaux-tanger/">Lasers médicaux</a> · <a className="underlink" href="/dermatologie-pediatrique-tanger/">Dermatologie de l’enfant</a> · <a className="underlink" href="/faq-preparer-consultation/">FAQ et préparation</a> · <a className="underlink" href="/contact/">Contact</a></p></section>
 <section className="approach section" id="esthetique"><div><p className="eyebrow"><span/> ÉCOUTER. COMPRENDRE. ACCOMPAGNER.</p><h2>{homeContent.approachTitle}</h2><p>{homeContent.approachText}</p><a href="#rendez-vous" className="underlink">Rencontrer le docteur <ArrowUpRight size={17}/></a></div><div className="timeline">{homeContent.steps.map(([t,p],i)=><div key={t}><span>0{i+1}</span><div><h3>{t}</h3><p>{p}</p></div></div>)}</div></section>
 <section className="section advice" id="conseils"><SectionHeading label="LE JOURNAL DU CABINET" title="Mieux comprendre votre peau.">Des repères simples pour vous informer et préparer les questions de votre prochaine consultation.</SectionHeading><div className="guide-grid">{guides.map(([title,category,text],i)=><a key={title} className="guide" href={guideHref(title)}><div className={`guide-art guide-art-${i}`}><img src={guideImages[i]} alt={`Illustration : ${title}`} className="guide-illustration" {...responsiveImageProps(guideImages[i],"(max-width: 600px) 44vw, (max-width: 1000px) 45vw, 403px")} decoding="async" loading="lazy"/><ArrowUpRight size={20}/></div><p className="eyebrow">{category}</p><h3>{title}</h3><span className="card-link">Lire le guide <ArrowRight size={16}/></span></a>)}</div><p className="all-guides"><a className="underlink" href="/conseils/">Tous les conseils →</a></p><p className="disclaimer">Ces informations ne remplacent pas un diagnostic ni une consultation médicale.</p></section>

 <AppointmentRequest lang="fr"/>
 <section className="section faq" id="faq"><SectionHeading label="QUESTIONS FRÉQUENTES" title="Avant votre visite."/><div>{homeContent.faq.map(([q,a])=><details key={q}><summary>{q}<Plus size={18}/></summary><p>{a}</p></details>)}</div></section>
 <section id="contact" className="section contact"><div><p className="eyebrow"><span/> COORDONNÉES & HORAIRES</p><h2>Au plaisir de <br/>vous accueillir.</h2><p>39, avenue Prince Moulay Abdellah<br/>90000 Tanger, Maroc</p><a className="underlink" href={MAP} target="_blank" rel="noopener noreferrer">Itinéraire sur Google Maps <ArrowUpRight size={17}/></a></div><div className="contact-details"><h3>Parlons de votre rendez-vous.</h3><a href={`tel:${PHONE}`} className="contact-phone">05 39 32 04 07 <ArrowUpRight/></a><a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="underlink">Écrire sur WhatsApp <ArrowUpRight size={16}/></a><div className="hours"><h4><Clock size={16}/> Horaires du cabinet</h4><div><span>Lundi — Vendredi</span><span>9h–12h / 13h–17h</span></div><div><span>Samedi</span><span>10h–13h30</span></div><div><span>Dimanche</span><span>Fermé</span></div></div></div></section>
 </main><footer className="section"><div className="footer-top"><a href="#top" className="back-top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});history.replaceState(null,'','#top');}}>Retour en haut <MoveUpRight size={17}/></a></div><nav className="legal-links" aria-label="Informations légales"><a href="mentions-legales"><Scale size={15} strokeWidth={1.5} aria-hidden="true"/>Mentions légales</a><a href="confidentialite"><LockKeyhole size={15} strokeWidth={1.5} aria-hidden="true"/>Confidentialité</a><a href="cookies"><Cookie size={15} strokeWidth={1.5} aria-hidden="true"/>Politique et paramètres des cookies</a></nav><div className="footer-bottom"><span>© {new Date().getFullYear()} Dr Yassir Chaibi · Tanger</span></div></footer>{reader&&<Dialog item={reader} close={()=>setReader(null)} change={openGuide}/>}</>;
}
if (typeof document !== 'undefined' && !window.__CABINET_MANUAL_MOUNT__) { const root = document.getElementById('root'); const app = <React.StrictMode><App/></React.StrictMode>; if (root.hasChildNodes()) hydrateRoot(root, app); else createRoot(root).render(app); }

export {SiteHeader};

if(typeof document!=='undefined'&&!window.__CABINET_MANUAL_MOUNT__)initFlowBackground();

if(typeof document!=='undefined'&&!window.__CABINET_MANUAL_MOUNT__)initAnalyticsConsent();
