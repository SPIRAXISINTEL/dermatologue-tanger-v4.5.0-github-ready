import React from 'react';
import {socialProfiles,directoryProfiles,iconPaths,socialText} from '../shared/social-links.js';
function SocialIcon({name}){
 return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{iconPaths[name].map(d=><path key={d} d={d}/>)}</svg>;
}
export default function SocialBar({lang='fr'}){
 const t=socialText(lang);
 return <div className="social-media-bar" role="group" aria-label={t.label} onKeyDown={e=>{if(e.key==='Escape'){const details=e.currentTarget.querySelector('details');if(details?.open){details.open=false;details.querySelector('summary')?.focus();e.stopPropagation();}}}}>
  {socialProfiles.map(p=><a key={p.url} className={'social-link social-'+p.icon} href={p.url} target="_blank" rel="noopener noreferrer external" aria-label={`${p.name} — ${t.profile} — ${t.open}`}><SocialIcon name={p.icon}/></a>)}
  <details className="social-directories"><summary aria-label={t.directories}><SocialIcon name="directory"/><span className="sr-only">{t.directories}</span></summary><div className="social-directory-panel" dir={lang==='ar'?'rtl':'ltr'}><p>{t.directories}</p><ul>{directoryProfiles.map(p=><li key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer external" aria-label={`${p.name} — ${t.open}`} onClick={e=>{e.currentTarget.closest('details').open=false;}}>{p.name} <span aria-hidden="true">↗</span></a></li>)}</ul></div></details>
 </div>;
}
