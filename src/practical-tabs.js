// WAI-ARIA tabs over real anchors: no script means every section remains readable.
export function initPracticalTabs(){
 const root=document.querySelector('[data-practical-page]');if(!root||root.dataset.tabsReady)return;
 const list=root.querySelector('.practical-tabs'),tabs=[...list.querySelectorAll('[data-tab]')],panels=[...root.querySelectorAll('[data-panel]')];
 if(!tabs.length||tabs.length!==panels.length)return;
 list.setAttribute('role','tablist');list.setAttribute('aria-orientation','horizontal');
 tabs.forEach(t=>{t.setAttribute('role','tab');t.setAttribute('aria-controls',t.dataset.tab);});
 panels.forEach(p=>{p.setAttribute('role','tabpanel');p.tabIndex=0;});
 const fromHash=()=>{let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{return tabs[0];}const p=panels.find(p=>p.id===hash)||document.getElementById(hash)?.closest('[data-panel]');return tabs.find(t=>t.dataset.tab===p?.id)||tabs[0];};
 function activate(tab,{focus=false,historyMode=null}={}){
  for(const t of tabs){const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;}
  for(const panel of panels)panel.hidden=panel.id!==tab.dataset.tab;
  if(focus){tab.focus({preventScroll:true});tab.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}
  if(historyMode)history[historyMode+'State'](null,'','#'+tab.dataset.tab);
  const target=document.getElementById(location.hash.slice(1));if(target?.closest('details'))target.closest('details').open=true;
 }
 list.addEventListener('click',event=>{const tab=event.target.closest('[data-tab]');if(!tab||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();activate(tab,{historyMode:location.hash==='#'+tab.dataset.tab?null:'push'});});
 list.addEventListener('keydown',event=>{
  const tab=event.target.closest('[data-tab]');if(!tab)return;const i=tabs.indexOf(tab),rtl=document.documentElement.dir==='rtl';let next;
  if(event.key==='ArrowRight')next=(i+(rtl?-1:1)+tabs.length)%tabs.length;
  if(event.key==='ArrowLeft')next=(i+(rtl?1:-1)+tabs.length)%tabs.length;
  if(event.key==='Home')next=0;if(event.key==='End')next=tabs.length-1;
  if(event.key===' '){event.preventDefault();activate(tab,{historyMode:'replace'});return;}
  if(next!==undefined){event.preventDefault();activate(tabs[next],{focus:true,historyMode:'replace'});}
 });
 const restore=()=>activate(fromHash());window.addEventListener('hashchange',restore);window.addEventListener('popstate',restore);
 root.dataset.tabsReady='true';activate(fromHash());
}
