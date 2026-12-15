import readers from '../content/readers-v074.json';
import '../shared/readers-v074.css';
// Progressive enhancement only: native links and prerendered articles are always retained.
export function initReaders(){
 if(document.getElementById('cabinet-reader-v074'))return;
 const d=document.createElement('dialog');d.id='cabinet-reader-v074';d.className='derma-reader';d.setAttribute('aria-labelledby','cabinet-reader-title');
 d.innerHTML='<div class="derma-reader-head"><div><p class="derma-reader-eyebrow"></p><h2 class="derma-reader-title" id="cabinet-reader-title" tabindex="-1"></h2></div><button type="button" class="derma-reader-close" data-close>×</button></div><div class="derma-reader-scroll"><img class="derma-reader-hero" alt="" width="185" height="105"><div class="derma-reader-copy"></div><div class="derma-reader-actions"><a data-rdv></a><button type="button" class="secondary" data-close></button></div></div>';
 document.body.append(d);let base='',oldTitle='',oldOverflow='',focus=null;
 const routeEvent=()=>window.dispatchEvent(new Event('cabinet-route'));
 function open(path,push=true,trigger=null){const e=readers[path];if(!e)return;const ar=e.lang==='ar';if(!d.open){base=location.pathname+location.search+location.hash;oldTitle=document.title;oldOverflow=document.body.style.overflow;focus=trigger||document.activeElement;}
 d.lang=e.lang;d.dir=ar?'rtl':'ltr';d.querySelector('h2').textContent=e.title;d.querySelector('.derma-reader-eyebrow').textContent=ar?'معلومات للمرضى':'INFORMATION PATIENT';d.querySelector('.derma-reader-copy').innerHTML=e.body;
 const im=d.querySelector('.derma-reader-hero');im.hidden=!e.image;if(e.image)im.src=e.image;
 d.querySelectorAll('[data-embedded-image]').forEach(im=>{im.src=im.dataset.embeddedImage;});
 d.querySelector('.derma-reader-close').setAttribute('aria-label',ar?'إغلاق':'Fermer');
 d.querySelector('button.secondary').textContent=ar?'إغلاق والعودة':'Fermer et revenir';const rdv=d.querySelector('[data-rdv]');rdv.href=(ar?'/ar/':'/')+'#rendez-vous';rdv.textContent=ar?'التواصل مع العيادة':'Contacter le cabinet';
 if(!d.open)d.showModal();document.body.style.overflow='hidden';d.querySelector('.derma-reader-scroll').scrollTop=0;d.querySelector('h2').focus({preventScroll:true});document.title=e.title+' | '+(ar?'د. ياسر شعيبي':'Dr Yassir Chaibi');
 if(push)history.pushState({cabinetReader:true,base},'',path);routeEvent();
 }
 function close(){if(!d.open)return;d.close();document.body.style.overflow=oldOverflow;document.title=oldTitle;if(focus?.isConnected)focus.focus({preventScroll:true});}
 function requestClose(){if(history.state?.cabinetReader)history.go(-(history.state.readerDepth||1));else{close();history.replaceState(null,'',base);routeEvent();}}
 // Track nested related links so closing always returns to the original page.
 document.addEventListener('click',ev=>{const a=ev.target.closest('a');if(!a||ev.defaultPrevented||ev.button!==0||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||a.target||a.hasAttribute('download'))return;
 if(a.closest('.floating-header,footer,.crumbs'))return;
 const url=new URL(a.href,location.href);if(url.origin!==location.origin||url.search||url.hash||!readers[url.pathname])return;
 // Keep existing service chapter dialogs independent; enhance article links and the home cards.
 ev.preventDefault();ev.stopPropagation();const depth=d.open?(history.state?.readerDepth||1)+1:1;open(url.pathname,true,a);history.replaceState({...history.state,readerDepth:depth},'',url.pathname);
 },true);
 d.addEventListener('cancel',e=>{e.preventDefault();requestClose();});d.addEventListener('click',ev=>{if(ev.target.closest('[data-close]'))requestClose();else if(ev.target===d){const r=d.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)requestClose();}});
 window.addEventListener('popstate',()=>{if(history.state?.cabinetReader&&readers[location.pathname])open(location.pathname,false);else{close();routeEvent();}});
}
if(typeof document!=='undefined'&&!window.__CABINET_MANUAL_MOUNT__){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initReaders,{once:true});else initReaders();}
