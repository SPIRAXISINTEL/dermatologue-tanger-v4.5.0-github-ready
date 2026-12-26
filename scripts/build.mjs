import {responsiveHTML,inlinePublicCSS} from './optimize-public-html.mjs';
import {publicChrome} from '../shared/public-chrome.generated.js';
import {scriptHashPolicy} from '../shared/security-headers.js';
import {build} from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
const await_free_read=f=>readFileSync(f,'utf8');
import React from 'react';
import {renderToString} from 'react-dom/server';
import {buildContentPages} from './build-content.mjs';
import {homeJsonLd} from '../shared/seo-layout.js';
import {site} from '../shared/site-config.js';
import {prepareImages} from './prepare-images.mjs';
import {buildLLMS} from './build-discovery.mjs';
// Source unique de l'origine : SITE_URL (variable d'environnement) sinon wrangler.jsonc. Évite deux bases d'URL (build vs Worker).
const wranglerUrl=(()=>{try{return JSON.parse(await_free_read('wrangler.jsonc')).vars.SITE_URL}catch{return undefined}})();
const domain=process.env.SITE_URL||wranglerUrl||'https://dermatologue-tanger.com';
if(!/^https:\/\/[^/]+$/.test(domain))throw Error('SITE_URL must be an HTTPS origin without trailing slash');
await prepareImages();
await build();
for(const lang of ['fr','ar']){
 const source=lang==='ar'?'main-ar':'main';
 const dir='.prerender/'+lang;
 await build({configFile:false,define:{'import.meta.env.VITE_UI_PREVIEW':'false'},plugins:[(await import('@vitejs/plugin-react')).default()],build:{ssr:`src/${source}.jsx`,outDir:dir,emptyOutDir:true}});
 const {App,SiteHeader}=await import(pathToFileURL(path.resolve(dir,source+'.js')).href);
 let body=renderToString(React.createElement(App));body=body.replace(/<link rel="preload" as="image"[^>]*?\/>/g,'');
 const dest=lang==='ar'?'dist/ar/index.html':'dist/index.html';
 let html=await fs.readFile(lang==='ar'?'dist/ar.html':'dist/index.html','utf8');
 let metadata=await fs.readFile(`seo/head-${lang}.html`,'utf8');metadata=metadata.replaceAll('https://dermatologue-tanger.com',domain);
 if(site.homeUpdated) metadata += `<meta property="og:updated_time" content="${site.homeUpdated}T00:00:00Z">`;
 // JSON-LD de l'accueil : un seul graphe (WebSite, WebPage, Physician avec geo/image, Person) généré depuis shared/site-config.js
 const headTitle=metadata.match(/<title>([^<]*)<\/title>/)[1],headDesc=metadata.match(/<meta name="description" content="([^"]*)"/)[1];
 metadata=metadata.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>homeJsonLd(domain,lang,{title:headTitle,description:headDesc}));
 html=html.replace(/<head>([\s\S]*?)<\/head>/,(whole,head)=>{
  const assets=head.match(/<(?:script|link)\b[^>]*(?:src|href)="\/assets\/[^>]*(?:><\/script>|>)/g)||[];
  return '<head>'+metadata+assets.join('')+'</head>';
 }).replace('<div id="root"></div>','<div id="root">'+body+'</div>');
 html=html.replace('<html lang="fr">','<html lang="fr-MA" dir="ltr">');
 await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,html);
 const legalShell=await fs.readFile('dist/legal-shell.html','utf8');
 const legalAssets=(legalShell.match(/<(?:script|link)\b[^>]*(?:src|href)="\/assets\/[^>]*(?:><\/script>|>)/g)||[]).join('');
 const footerHTML=body.match(/<section id="contact"[\s\S]*?<\/section>/)?.[0]+body.match(/<footer class="section">[\s\S]*?<\/footer>/)?.[0];
 if(!footerHTML || footerHTML.includes('undefined'))throw Error('Homepage contact/footer missing');
 const chromeFooter=footerHTML.replace(/href="(mentions-legales|confidentialite|cookies)"/g,(_,slug)=>'href="'+(lang==='ar'?'/ar/':'/')+slug+'"');
 publicChrome[lang]={header:renderToString(React.createElement(SiteHeader,{lang,legalPage:'__PAGE__',alternateTitle:'__ALTERNATE_TITLE__'})).replace(/<link rel="preload" as="image"[^>]*?\/>/g,''),footer:chromeFooter,assets:legalAssets,css:(await fs.readFile('shared/public-chrome.css','utf8'))+'\n'+(await fs.readFile('shared/practical-pages.css','utf8'))+'\n'+(await fs.readFile('shared/brand-v073.css','utf8'))};

 for(const slug of ['mentions-legales','confidentialite','cookies']){
  const legalDest='dist/'+(lang==='ar'?'ar/':'')+slug+'.html';
  let legal=await fs.readFile(legalDest,'utf8');
  legal=legal.replaceAll('https://dermatologue-tanger.com',domain); // canonical / hreflang suivent SITE_URL
  legal=legal.replace(/<header>[\s\S]*?<\/header>/,'<div id="top" class="page-top"></div><div id="legal-menu">'+renderToString(React.createElement(SiteHeader,{lang,legalPage:slug+'.html'}))+'</div>');
  legal=legal.replace('<style>',legalAssets+'<style>').replace('<body>','<body class="legal-page">');
  legal=legal.replace('</head>',`<style>
   .legal-page{padding-top:0}.legal-page #legal-menu{position:sticky;top:0;z-index:40}.legal-page .floating-header{position:relative;padding:20px 2.2%;border:0;justify-content:space-between}.legal-page .floating-header a{font-weight:inherit}
   .legal-page main{max-width:940px;padding:45px 25px 65px;margin:auto}.legal-page main h1{font-size:44px;line-height:1.3}.legal-page main h2{font-size:26px;line-height:1.4}.legal-page main section{padding:26px 0;border-bottom:1px solid #dce1d7}
   .legal-page .floating-header .identity-pill{font-weight:400}.legal-page main p{line-height:1.85}.legal-page .toc{display:block;position:static;box-shadow:none}.legal-page .toc a{padding:0;border:0;font-size:inherit}.legal-page .site-search{font-family:Arial,sans-serif}.legal-page .site-search h2{font-size:32px}
   @media(max-width:600px){.legal-page{padding-top:0}.legal-page main{padding:28px 6vw}.legal-page main h1{font-size:32px}.legal-page .floating-header{padding:12px 4%}}
  </style></head>`);
  await fs.writeFile(legalDest,legal);
 }

}
// Keep generated chrome available to Worker/D1 rendering with no Node or React runtime.
await fs.writeFile('shared/public-chrome.generated.js','// Generated from homepage components by npm run build. Do not edit.\nexport const publicChrome = '+JSON.stringify(publicChrome)+';\n');
for(const lang of ['fr','ar'])for(const slug of ['mentions-legales','confidentialite','cookies']){
 const file='dist/'+(lang==='ar'?'ar/':'')+slug+'.html';let legal=await fs.readFile(file,'utf8');
 legal=legal.replace(/<footer>[\s\S]*?<\/footer>/,publicChrome[lang].footer).replace('</head>','<style>'+publicChrome[lang].css+'</style></head>').replace('class="legal-page"','class="legal-page content-page legal-content"');
 await fs.writeFile(file,legal);
}
await fs.rm('dist/legal-shell.html');
const contentBuild = await buildContentPages({domain});
await fs.writeFile('dist/llms.txt',buildLLMS(domain,contentBuild.resolved));
await fs.mkdir('dist/admin',{recursive:true});await fs.rename('dist/admin.html','dist/admin/index.html');await fs.rm('dist/ar.html');await fs.mkdir('dist/admin/avance',{recursive:true});await fs.rename('dist/admin-avance.html','dist/admin/avance/index.html');
// Prevent Pages' default SPA fallback returning the homepage for deleted URLs.
await fs.copyFile('seo/404.html','dist/404.html');
// Worker routing lives in worker/index.js and wrangler.jsonc.
await fs.writeFile('dist/robots.txt',`User-agent: *\n# Content-Signal policy: search=yes, ai-input=yes, ai-train=no\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nSitemap: ${domain}/sitemap.xml\n`);
console.log('Bilingual pages prerendered. Runtime booking/notifications are controlled by Worker variables and bindings.');

await (await import('./finalize-v074.mjs')).finalizeReaders(domain);
// Public legal pages are indexable by owner request; keep sitemap and canonical URLs consistent.
const legalManifest=JSON.parse(await fs.readFile('dist/seo-manifest.json','utf8'));
for(const slug of ['mentions-legales','confidentialite','cookies']){
 const paths={fr:'/'+slug,ar:'/ar/'+slug};
 if(!legalManifest.pages.some(p=>p.paths?.fr===paths.fr))legalManifest.pages.push({paths,alt:paths});
}
await fs.writeFile('dist/seo-manifest.json',JSON.stringify(legalManifest,null,2));
// Use the finalized manifest for the downloadable static sitemap as well as the Worker.
const sitemapResponse=await (await import('../functions/sitemap.xml.js')).onRequestGet({request:new Request(domain+'/sitemap.xml'),env:{SITE_URL:domain,ASSETS:{fetch:async()=>new Response(await fs.readFile('dist/seo-manifest.json','utf8'),{headers:{'Content-Type':'application/json'}})}}});
await fs.writeFile('dist/sitemap.xml',await sitemapResponse.text());

// Exact hashes after prerender, legal injection and content generation.
async function htmlFiles(dir){let out=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())out.push(...await htmlFiles(p));else if(p.endsWith('.html'))out.push(p);}return out;}
let hashRules='\n# Generated CSP hashes: diagnostic only. Rebuild after editing inline scripts.\n';
for(const file of await htmlFiles('dist')){
 let html=await fs.readFile(file,'utf8');
 if(!file.includes('/admin/')&&!file.endsWith('/404.html')&&!file.endsWith('/analytics-frame.html'))html=await inlinePublicCSS(responsiveHTML(html));
 if(!file.includes('/admin/')&&!file.endsWith('/404.html')){
  if(!/name="theme-color"/.test(html))html=html.replace('</head>','<meta name="theme-color" content="#14304F"></head>');
  if(!/rel="icon"/.test(html))html=html.replace('</head>','<link rel="icon" type="image/png" href="/img/favicon.png"></head>');
  if(!/property="og:image"/.test(html))html=html.replace('</head>',`<meta property="og:image" content="${domain}/img/social-logo.png"></head>`);
  await fs.writeFile(file,html);
 }
 const policy=await scriptHashPolicy(html);
 if(!policy.includes("'sha256-"))continue;
 const relative='/'+path.relative('dist',file).split(path.sep).join('/');
 const routes=relative.endsWith('/index.html')?[relative.slice(0,-10)]:[relative];
 for(const route of routes)hashRules+=route+'\n  Content-Security-Policy-Report-Only: '+policy+'\n';
}
await fs.appendFile('dist/_headers',hashRules);
// Lazy chapter payloads receive the same responsive image markup as direct HTML routes.
async function optimizeReaderPayloads(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())await optimizeReaderPayloads(f);else if(e.name==='reader.json'){const r=JSON.parse(await fs.readFile(f,'utf8'));r.body=responsiveHTML(r.body);await fs.writeFile(f,JSON.stringify(r));}}}
await optimizeReaderPayloads('dist');

// Final artefact verification is mandatory for every successful build.
await import('./verify-release.mjs');

// A build must also pass a real HTTP test of dist without an app router.
await import('./test-static-dist.mjs');
