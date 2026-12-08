// Public profile URLs explicitly supplied by the cabinet. No embedded social SDKs.
export const socialProfiles = [
 {name:'Instagram',url:'https://www.instagram.com/dr.yassir.chaibi/',icon:'instagram'},
 {name:'Facebook',url:'https://www.facebook.com/yassirchaibidermatologue/?locale=fr_FR',icon:'facebook'}
];
export const directoryProfiles = [
 {name:'Sahha',url:'https://sahha.ma/dermatologue/tanger/yassir-chaibi'},
 {name:'Doctori',url:'https://www.doctori.ma/fr/medecin/dermatologue/tanger/chaibi-yassir'},
 {name:'CIOC Trade',url:'https://cioc-trade.com/entreprises/dr-yassir-chaibi-08c13ae8-be64-434c-b6ad-96362bc84707'},
 {name:'Cabdivin',url:'https://cabdivin.com/fr/docteur/dr-yassir-chaibi-tanger'},
 {name:'DabaDoc',url:'https://www.dabadoc.com/ma/dermatologue/tanger/yassir-chaibi'}
];
export const identityLinks = [...new Set([...socialProfiles,...directoryProfiles].map(x=>x.url))];
export const iconPaths={
 instagram:['M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Z','M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z','M17.5 6.5h.01'],
 facebook:['M15 22v-8h3l.5-4H15V7.5c0-1.2.3-2 2-2h2V2.1A25 25 0 0 0 16 2c-3 0-5 1.8-5 5v3H8v4h3v8'],
 directory:['M4 3h6a3 3 0 0 1 3 3v15a4 4 0 0 0-4-2H4V3Z','M13 6a3 3 0 0 1 3-3h4v16h-3a4 4 0 0 0-4 2']
};
export const socialText=lang=>lang==='ar'
 ? {label:'حسابات العيادة ودليل الأطباء',directories:'دليل الأطباء',open:'يفتح في علامة تبويب جديدة',profile:'الدكتور ياسر الشعيبي'}
 : {label:'Réseaux sociaux et annuaires',directories:'Annuaires',open:'nouvel onglet',profile:'Dr Yassir Chaibi'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[name].map(d=>`<path d="${d}"></path>`).join('')}</svg>`;
export function renderSocialBar(lang='fr'){
 const t=socialText(lang);
 return `<div class="social-media-bar" role="group" aria-label="${esc(t.label)}">${socialProfiles.map(p=>`<a class="social-link social-${p.icon}" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer external" aria-label="${esc(p.name+' — '+t.profile+' — '+t.open)}">${icon(p.icon)}</a>`).join('')}<details class="social-directories"><summary aria-label="${esc(t.directories)}">${icon('directory')}<span class="sr-only">${esc(t.directories)}</span></summary><div class="social-directory-panel" dir="${lang==='ar'?'rtl':'ltr'}"><p>${esc(t.directories)}</p><ul>${directoryProfiles.map(p=>`<li><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer external" aria-label="${esc(p.name+' — '+t.open)}">${esc(p.name)} <span aria-hidden="true">↗</span></a></li>`).join('')}</ul></div></details></div>`;
}
export const socialBarCSS = `
.social-media-bar{display:inline-flex;align-items:center;gap:3px;padding-inline-start:6px;margin-inline-start:3px;border-inline-start:1px solid #dce1d7;direction:ltr;flex-shrink:0;line-height:1.2}
.social-media-bar .social-link,.social-media-bar summary{width:29px;height:32px;display:inline-flex;align-items:center;justify-content:center;padding:4px;border:0;border-radius:50%;background:transparent;color:#244d43;text-decoration:none;cursor:pointer;list-style:none}
.social-media-bar summary::-webkit-details-marker{display:none}.social-media-bar .social-link:hover,.social-media-bar summary:hover{background:#edf2e7}.social-media-bar a:focus-visible,.social-media-bar summary:focus-visible{outline:2px solid #244d43;outline-offset:3px}
.social-media-bar .social-instagram:hover{color:#a52b72}.social-media-bar .social-facebook:hover{color:#1877f2}.social-directories{position:relative}.social-directories[open]>summary{background:#edf2e7}
.social-directory-panel{position:absolute;top:calc(100% + 12px);right:0;min-width:190px;padding:12px;background:#fff;color:#244d43;border:1px solid #dce1d7;border-radius:14px;box-shadow:0 12px 30px #244d4320;z-index:90;font:14px/1.5 system-ui,Arial,sans-serif;text-align:start}
.social-directory-panel p{margin:0 8px 6px;font-weight:600;font-size:12px}.social-directory-panel ul{list-style:none;padding:0;margin:0}.social-media-bar .social-directory-panel a{display:flex;justify-content:space-between;gap:14px;padding:8px;border-radius:7px;color:#244d43;text-decoration:none;white-space:nowrap;font-size:13px}.social-directory-panel a:hover{background:#edf2e7}.social-media-bar .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
html[dir=rtl] .social-directory-panel{right:auto;left:0}
@media(min-width:601px) and (max-width:1300px){.floating-header{flex-wrap:wrap}.floating-header .navigation-pill{order:3;width:100%;justify-content:center}.floating-header .utilities-pill{margin-inline-start:auto}}
@media(max-width:600px){.social-media-bar{gap:1px;padding-inline-start:3px;margin-inline-start:1px}.social-media-bar .social-link,.social-media-bar summary{width:26px;height:30px}.social-media-bar svg{width:17px;height:17px}.floating-header .utilities-pill{flex-wrap:wrap;justify-content:flex-end}.social-directory-panel{position:fixed;top:145px;right:4vw;left:auto;max-width:92vw}html[dir=rtl] .social-directory-panel{left:4vw;right:auto}}
`;
