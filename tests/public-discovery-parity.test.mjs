import test from'node:test';import assert from'node:assert/strict';
import worker from'../worker/index.js';import{onRequest as pages}from'../functions/_middleware.js';
import{headDiscovery,addPublicDiscovery}from'../shared/public-discovery.js';
const origin='https://dermatologue-tanger.com';
const html=(canonical=origin+'/',robots='index, follow')=>`<!doctype html><html><head><meta name="robots" content="${robots}"><link rel="canonical" href="${canonical}"></head><body>Public</body></html>`;
for(const runtime of['Pages','Worker'])test(runtime+' GET and empty-body HEAD advertise the actual canonical and sitemap',async()=>{
 for(const path of['/','/ar/','/mentions-legales'])for(const method of['GET','HEAD']){
  const text=html(origin+path),env={SITE_URL:origin,ASSETS:{fetch:async r=>new Response(r.method==='HEAD'?null:text,{headers:{'Content-Type':'text/html; charset=utf-8',Link:'</existing>; rel="help"'}})}};
  const request=new Request(origin+path,{method});
  const r=runtime==='Worker'?await worker.fetch(request,env,{waitUntil(){}}):await pages({request,env,next:()=>env.ASSETS.fetch(request)});
  const link=r.headers.get('Link');assert.ok(link.includes(`<${origin+path}>; rel="canonical"`),link);assert.ok(link.includes(`<${origin}/sitemap.xml>; rel="sitemap"`));assert.ok(link.includes('rel="help"'));assert.equal((link.match(/rel="canonical"/g)||[]).length,1);
  if(method==='GET')assert.equal(await r.text(),text);else assert.equal(await r.text(),'');
 }
});
test('only one canonical in the real head is accepted; body/script/template decoys are ignored',()=>{
 assert.equal(headDiscovery('<head><link rel="canonical" href="'+origin+'/"></head><body><link rel="canonical" href="https://decoy.invalid/"></body>').canonical,origin+'/');
 assert.equal(headDiscovery('<head><link rel="canonical" href="'+origin+'/"><link rel="canonical" href="'+origin+'/ar/"></head>').canonical,null);
 assert.equal(headDiscovery('<head><template><link rel="canonical" href="'+origin+'/"></template></head>').canonical,null);
});
test('no canonical HTTP hint is added to noindex, external, missing or ambiguous canonicals',async()=>{
 for(const text of[html(origin+'/','noindex'),html('https://outside.invalid/'),html('javascript:alert(1)'),'<html><head></head></html>']){
  const r=new Response(text,{headers:{'Content-Type':'text/html'}}),h=new Headers(r.headers);await addPublicDiscovery(r,h,new Request(origin+'/'),{SITE_URL:origin},text);assert.ok(!/rel="canonical"/.test(h.get('Link')||''));
 }
});
test('private, error, non-HTML and unsafe-method responses never advertise public discovery',async()=>{
 for(const [path,status,type,method]of[['/api/config',200,'text/html','GET'],['/admin/',200,'text/html','GET'],['/missing/',404,'text/html','GET'],['/sitemap.xml',200,'application/xml','GET'],['/',200,'text/html','POST']]){
  const r=new Response(html(),{status,headers:{'Content-Type':type}}),h=new Headers(r.headers);await addPublicDiscovery(r,h,new Request(origin+path,{method}),{SITE_URL:origin},html());assert.equal(h.get('Link'),null);
 }
});
