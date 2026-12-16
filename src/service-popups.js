// Progressive enhancement: real links and prerendered direct routes work without JavaScript.
export function initServicePopups(){
 const hub=document.querySelector('[data-service-hub]');if(!hub||hub.dataset.enhanced)return;hub.dataset.enhanced='true';
 const dialogs=[...hub.querySelectorAll('dialog[data-chapter]')],base=hub.dataset.base,hubTitle=hub.dataset.hubTitle;
 let active=null,returnFocus=null,originalOverflow='',timer=null;
 const dialogForPath=()=>dialogs.find(d=>new URL(d.dataset.url,location.origin).pathname===location.pathname);
 const routeChanged=()=>window.dispatchEvent(new Event('cabinet-route'));
 function closeNow(){
  clearTimeout(timer);if(!active)return;
  const previous=active;active=null;previous.classList.remove('is-closing');previous.close();
  document.body.style.overflow=originalOverflow;document.title=hubTitle;
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;
 }
 async function open(dialog,{push=false,opener=null}={}){
  if(dialog.dataset.ready!=='true'){
   try{
    const response=await fetch(dialog.dataset.url+'reader.json',{credentials:'same-origin'});
    if(!response.ok)throw Error('Reader unavailable');
    const data=await response.json();if(typeof data.heading!=='string'||typeof data.body!=='string')throw Error('Invalid reader');
    dialog.querySelector('.service-popup-title').textContent=data.heading;
    // Same-origin authored build fragment, not patient or remotely submitted HTML.
    dialog.querySelector('.service-popup-copy').innerHTML=data.body;dialog.dataset.ready='true';
   }catch{location.assign(dialog.dataset.url);return;}
  }
  clearTimeout(timer);if(active===dialog)return;
  if(active)closeNow();returnFocus=opener||document.activeElement;
  active=dialog;originalOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  if(dialog.open)dialog.removeAttribute('open');dialog.classList.remove('is-closing');dialog.showModal();dialog.scrollTop=0;
  dialog.querySelector('.service-popup-title').focus({preventScroll:true});
  document.title=dialog.dataset.title;
  if(push)history.pushState({cabinetPopup:true,base},'',dialog.dataset.url);
  routeChanged();
 }
 function requestClose(){
  if(!active||active.classList.contains('is-closing'))return;
  const finish=()=>{if(history.state?.cabinetPopup&&history.state.base===base){history.back();}else{closeNow();if(hub.dataset.selected){location.assign(base);return;}history.replaceState(null,'',base);routeChanged();}};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
  else{active.classList.add('is-closing');timer=setTimeout(finish,150);}
 }
 hub.addEventListener('click',event=>{
  const link=event.target.closest('a');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(link.hasAttribute('data-popup-close')){event.preventDefault();requestClose();return;}
  if(!link.hasAttribute('data-chapter-open'))return;
  const dialog=dialogs.find(d=>d.dataset.chapter===link.dataset.chapterOpen);if(!dialog)return;
  event.preventDefault();open(dialog,{push:true,opener:link});
 });
 for(const dialog of dialogs){
  dialog.addEventListener('cancel',event=>{event.preventDefault();requestClose();});
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)requestClose();});
 }
 window.addEventListener('popstate',()=>{const target=dialogForPath();if(target)open(target);else{closeNow();document.title=hubTitle;routeChanged();}});
 const initial=dialogForPath()||dialogs.find(d=>d.dataset.chapter===hub.dataset.selected);
 if(initial)open(initial);else for(const d of dialogs)if(d.open)d.close();
}
