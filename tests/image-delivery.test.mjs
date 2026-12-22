import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as images from '../src/image-assets.js';
import worker from '../worker/index.js';
import {site} from '../shared/site-config.js';
test('Image URLs are external, fingerprinted and point to the original bytes',()=>{
 assert.equal(Object.keys(images).length,fs.readdirSync('src/assets').filter(n=>/\.(png|webp)$/.test(n)).length);
 for(const [key,url] of Object.entries(images)){
  assert.match(url,/^\/img\/content\/[a-z0-9-]+\.[a-f0-9]{12}\.(png|webp)$/);
  const file=fs.readFileSync(new URL('../public'+url,import.meta.url));
  assert.ok(url.includes(createHash('sha256').update(file).digest('hex').slice(0,12)),key);
 }
});
test('Home and header source share image URLs with SSR; none force inline images',()=>{
 for(const name of ['main.jsx','main-ar.jsx','SiteHeader.jsx']){
  const source=fs.readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
  assert.ok(!source.includes('?inline'));assert.ok(source.includes("from './image-assets.js'"));
 }
});
test('Fingerprinted asset cache headers only apply to successful responses',async()=>{
 for(const status of [200,404]){
  const response=await worker.fetch(new Request('https://example.com'+images.doctor),{ASSETS:{fetch:async()=>new Response('image',{status})}},{waitUntil(){}});
  if(status===200)assert.match(response.headers.get('Cache-Control'),/immutable/);
  else assert.ok(!/immutable/.test(response.headers.get('Cache-Control')||''));
  assert.match(response.headers.get('Content-Security-Policy'),/object-src 'none'/);
 }
});
test('Home modification is explicit, never an automatic per-build medical review',()=>{
 assert.equal(site.homeUpdated,'2026-12-02');
 const script=fs.readFileSync(new URL('../scripts/build.mjs',import.meta.url),'utf8');
 assert.match(script,/og:updated_time/);
 assert.ok(!/site\.homeUpdated\s*=\s*new Date/.test(script));
});
