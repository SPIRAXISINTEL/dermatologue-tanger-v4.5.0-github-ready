// One active topic for React hydration and Worker-rendered page chrome.
export function activeForPage(page=''){
 const p=page.replace(/^\/ar\//,'/').replace(/^\//,'').replace(/\.html$/,'');
 if(p.startsWith('conseils'))return 'conseils';
 return ({'docteur':'docteur','dermatologie-medicale-tanger':'dermatologie','dermatologie-pediatrique-tanger':'pediatrie','lasers-medicaux-tanger':'lasers','chirurgie-dermatologique-tanger':'chirurgie','medecine-esthetique-tanger':'esthetique','faq-preparer-consultation':'faq'})[p.replace(/\/$/,'')]||'';
}
