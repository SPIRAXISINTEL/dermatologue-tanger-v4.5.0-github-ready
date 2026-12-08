import test from 'node:test';
import assert from 'node:assert/strict';
import {publicJSON} from '../src/public-api.js';
import {onRequestGet as sitemap} from '../functions/sitemap.xml.js';
import {resolveEntries} from '../scripts/build-content.mjs';
import {renderEntry} from '../shared/seo-layout.js';
const origin='https://example.com';
test('Missing manifest or ASSETS binding still produces all 26 static URLs without legal noindex',async()=>{
 for(const extra of [{},{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}}]){
  const r=await sitemap({request:new Request(origin+'/sitemap.xml'),env:{SITE_URL:origin,...extra}});
  const xml=await r.text();assert.equal((xml.match(/<loc>/g)||[]).length,26);
  assert.ok(!xml.includes('mentions-legales'));assert.ok(!xml.includes('confidentialite'));
  assert.match(xml,/\/ar\/contact\//);
 }
});
test('HTML 404 from config is a routing error, never parsed as JSON',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>new Response('<h1>404</h1>',{status:404,headers:{'content-type':'text/html'}});
 try{await assert.rejects(()=>publicJSON('/api/config'),/cette adresse/);}finally{globalThis.fetch=original;}
});
test('Public JSON requests remain same-origin and no-store',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async(path,options)=>{assert.equal(path,'/api/config');assert.equal(options.cache,'no-store');return Response.json({bookingEnabled:true});};
 try{assert.equal((await publicJSON('/api/config')).bookingEnabled,true);}finally{globalThis.fetch=original;}
});
test('Short SEO titles do not duplicate physician name and preserve full H1',async()=>{
 const items=await resolveEntries();
 for(const [slug,lang] of [['docteur','ar'],['taches-pigmentaires','fr']]){
  const e=items.find(e=>e.slug===slug&&e.lang===lang);
  const html=renderEntry({origin,lang,e,altPaths:null});const title=html.match(/<title>(.*?)<\/title>/)[1];
  assert.ok(title.length<60);if(lang==='ar')assert.equal((title.match(/ياسر/g)||[]).length,1);
  assert.ok(html.includes('<h1>'+e.title+'</h1>'));
 }
});
