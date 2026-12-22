import fs from 'node:fs/promises';
import path from 'node:path';
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function finalizeReaders(domain){
 const readers=JSON.parse(await fs.readFile('content/readers-v074.json','utf8'));
 const manifest=JSON.parse(await fs.readFile('dist/seo-manifest.json','utf8'));
 for(const [url,e] of Object.entries(readers)){
  const isSurveillance=url.includes('/surveillance-grains-de-beaute/');
  // Existing independent pages and their metadata remain in place. New PDF prose is also served without JS.
  // Keep service chapter hubs intact: only medical (no chapter hub) uses a full-page PDF replacement.
  const usePdf=e.lang==='fr'&&url==='/dermatologie-medicale-tanger/'&&e.source?.startsWith('PDF fourni');
  if(!isSurveillance&&!usePdf)continue;
  const base=e.lang==='ar'?'/ar/dermatologie-medicale-tanger/':'/dermatologie-medicale-tanger/';
  const dest=path.join('dist',url,'index.html');let html=await fs.readFile(path.join('dist',isSurveillance?base:url,'index.html'),'utf8');
  const oldH1=html.match(/<h1[^>]*>[\s\S]*?<\/h1>/)?.[0]||'<h1>'+esc(e.title)+'</h1>';
  html=html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,'<main><article>'+(isSurveillance?'<h1>'+esc(e.title)+'</h1>':oldH1)+(e.image?'<img src="'+e.image+'" alt="'+esc(e.title)+'" width="1200" height="800" style="display:block;width:100%;height:auto;border-radius:12px;margin:0 0 24px">':'')+'<div class="body">'+e.body+'</div></article><aside class="disc">'+(e.lang==='ar'?'هذه المعلومات العامة لا تغني عن الاستشارة الطبية.':'Ces informations générales ne remplacent pas une consultation médicale.')+'</aside></main>');
  if(isSurveillance){
   html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(e.title)+' | '+(e.lang==='ar'?'د. ياسر شعيبي':'Dr Yassir Chaibi')+'</title>');
   const description=e.lang==='ar'?'معلومات حول مراقبة الشامات والآفات الجلدية ومتى تستشيرون طبيب الجلد، مع د. ياسر شعيبي بطنجة.':'Surveillance des grains de beauté et lésions cutanées : repères pour préparer votre consultation avec le Dr Yassir Chaibi à Tanger.';
   html=html.replace(/<meta name="description" content="[^"]*"\s*\/?\s*>/,'<meta name="description" content="'+esc(description)+'">');
   html=html.replace(/<link rel="canonical" href="[^"]*"\s*\/?\s*>/,'<link rel="canonical" href="'+domain+url+'">');
   html=html.replace(/<link rel="alternate"[^>]*>/g,'');
   const fr='/dermatologie-medicale-tanger/surveillance-grains-de-beaute/',ar='/ar'+fr;
   html=html.replace('</head>',`<link rel="alternate" hreflang="fr-MA" href="${domain+fr}"><link rel="alternate" hreflang="ar-MA" href="${domain+ar}"><link rel="alternate" hreflang="x-default" href="${domain+fr}"></head>`);
   html=html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'MedicalWebPage',url:domain+url,name:e.title,inLanguage:e.lang,description}).replace(/</g,'\\u003c')+'</script>');
   html=html.replace(/<meta property="og:(title|description|url)"[^>]*>/g,'');
   html=html.replace('</head>',`<meta property="og:title" content="${esc(e.title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${domain+url}"></head>`);
   html=html.replace(/data-alternate-title="[^"]*"/,'data-alternate-title="'+esc(readers[e.lang==='ar'?fr:ar].title)+'"');
   html=html.replace(/href="\/ar\/dermatologie-medicale-tanger\/"/g,'href="'+ar+'"').replace(/href="\/dermatologie-medicale-tanger\/"/g,'href="'+fr+'"');
  }
  await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,html);
 }
 const fr='/dermatologie-medicale-tanger/surveillance-grains-de-beaute/',ar='/ar'+fr;
 manifest.pages.push({paths:{fr,ar},alt:{fr,ar}});await fs.writeFile('dist/seo-manifest.json',JSON.stringify(manifest));
 let sitemap=await fs.readFile('dist/sitemap.xml','utf8');sitemap=sitemap.replace('</urlset>',[fr,ar].map(url=>`<url><loc>${domain+url}</loc><xhtml:link rel="alternate" hreflang="fr-MA" href="${domain+fr}"/><xhtml:link rel="alternate" hreflang="ar-MA" href="${domain+ar}"/></url>`).join('')+'</urlset>');await fs.writeFile('dist/sitemap.xml',sitemap);
 console.log('v0.7.4: PDF prose, standalone surveillance routes, manifest and sitemap finalized.');
}
