import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {onRequest as pages} from '../functions/_middleware.js';
import {enforcedCSP,reportOnlyCSP,securityHeaders} from '../shared/security-headers.js';
import {buildLLMS} from '../scripts/build-discovery.mjs';
import {resolveEntries} from '../scripts/build-content.mjs';
import * as images from '../src/image-assets.js';
test('Strict script/connect policy is report-only, never silently enforced',()=>{
 const r=new Response('HTML');const h=securityHeaders(r,new Request('https://example.com/'));
 assert.equal(h.get('Content-Security-Policy'),enforcedCSP);
 assert.ok(!h.get('Content-Security-Policy').includes('script-src'));
 assert.equal(h.get('Content-Security-Policy-Report-Only'),reportOnlyCSP);
 assert.match(reportOnlyCSP,/script-src 'self' https:\/\/challenges.cloudflare.com/);
 assert.equal(h.get('Set-Cookie'),null);
 const staticHeaders=fs.readFileSync(new URL('../public/_headers',import.meta.url),'utf8');
 assert.ok(staticHeaders.includes('Content-Security-Policy-Report-Only: '+reportOnlyCSP));
});
test('Production public HTML is indexable but Pages previews stay noindex',async()=>{
 for(const host of ['dermatologue-tanger.com','preview.example.pages.dev']){
  const r=await pages({request:new Request('https://'+host+'/'),env:{},next:async()=>new Response('Public',{headers:{'Content-Type':'text/html'}})});
  assert.equal(r.status,200);assert.equal(r.headers.has('X-Robots-Tag'),host.endsWith('.pages.dev'));
  assert.equal(r.headers.get('Content-Security-Policy-Report-Only'),reportOnlyCSP);
 }
});
test('Pages static admin fails closed without Access identity; no asset access',async()=>{
 let reached=false;
 const r=await pages({request:new Request('https://example.com/admin/'),env:{CF_ACCESS_ISSUER:'https://test-team.cloudflareaccess.com',CF_ACCESS_AUD:'test-audience'},next:async()=>{reached=true;return new Response('PRIVATE');}});
 assert.equal(r.status,401);assert.equal(reached,false);assert.match(r.headers.get('X-Robots-Tag'),/noindex/);assert.match(r.headers.get('Cache-Control'),/no-store/);
});
test('Six preparatory legal pages stay noindex without canonical/alternate hints',()=>{
 for(const prefix of ['', 'ar/'])for(const slug of ['mentions-legales','confidentialite','cookies']){
  const h=fs.readFileSync(new URL('../public/'+prefix+slug+'.html',import.meta.url),'utf8');
  assert.match(h,/<meta name="robots" content="noindex, follow">/);
  assert.ok(!/<link rel="(?:canonical|alternate)"/.test(h));
 }
});
test('Portrait variants are smaller than the original; header uses thumbnail',()=>{
 const bytes=key=>fs.statSync(new URL('../public'+images[key],import.meta.url)).size;
 assert.ok(bytes('doctor480')<bytes('doctor768'));assert.ok(bytes('doctor768')<bytes('doctor'));assert.ok(bytes('doctorThumb')<3000);
 for(const f of ['main.jsx','main-ar.jsx']){
  const s=fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');assert.match(s,/srcSet=/);assert.match(s,/fetchPriority="high"/);
 }
});
test('AI discovery only lists real public pages and no private tool or API',async()=>{
 const text=buildLLMS('https://example.com',await resolveEntries());
 assert.match(text,/\/conseils\/acne-adulte\//);assert.match(text,/\/ar\/conseils\/acne-adulte\//);
 assert.ok(!/https:\/\/example.com\/(?:admin|api)\//.test(text));assert.ok(!text.includes('grains-de-beaute/'));
});
