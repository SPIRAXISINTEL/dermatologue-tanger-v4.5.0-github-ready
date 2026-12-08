import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequestGet,onRequestHead} from '../functions/conseils/[[path]].js';
import {onRequestGet as arabic} from '../functions/ar/conseils/[[path]].js';
const origin='https://dermatologue-tanger.com';
const paths=['/conseils/','/conseils/acne-adulte/','/conseils/taches-pigmentaires/','/conseils/protection-solaire/','/conseils/preparer-rendez-vous-dermatologue/','/ar/conseils/','/ar/conseils/acne-adulte/'];
test('Pages serves existing static guide/index before any D1 lookup',async()=>{
 for(const path of paths){
  let called=0;
  const context={request:new Request(origin+path),env:{DB:{prepare(){throw Error('Static pages must not query D1');}}},next:async()=>{called++;return new Response('<h1>Static guide</h1>',{headers:{'Content-Type':'text/html'}});}};
  const r=await (path.startsWith('/ar/')?arabic:onRequestGet)(context);
  assert.equal(r.status,200,path);assert.equal(await r.text(),'<h1>Static guide</h1>');assert.equal(called,1);
 }
});
test('Pages preserves canonical redirects and upstream denial/error responses',async()=>{
 for(const status of [301,302,401,403,500]){
  const r=await onRequestGet({request:new Request(origin+'/conseils/acne-adulte'),env:{},next:async()=>new Response(null,{status,headers:status<400?{Location:origin+'/conseils/acne-adulte/'}:{}})});
  assert.equal(r.status,status);
 }
});
test('Pages missing file falls back to a real published D1 article, with escaping',async()=>{
 const env={SITE_URL:origin,LEGAL_READY:'true',DB:{prepare(sql){return {bind(){return this;},async first(){return sql.includes('SELECT 1 AS x')?null:{title:'Dynamic article',excerpt:'An actual dynamic article.',body:'<script>bad()</script>',created_at:null,updated_at:null};}};}}};
 const r=await onRequestGet({request:new Request(origin+'/conseils/dynamic-article/'),env,next:async()=>new Response('404',{status:404})});
 assert.equal(r.status,200);const h=await r.text();assert.match(h,/Dynamic article/);assert.match(h,/&lt;script&gt;/);assert.ok(!h.includes('<script>bad()'));
});
test('Pages unknown article remains 404, never replaced by homepage',async()=>{
 const r=await onRequestGet({request:new Request(origin+'/conseils/missing/'),env:{},next:async()=>new Response('404',{status:404})});assert.equal(r.status,404);
});
test('Pages HEAD uses static-first result with no body',async()=>{
 const r=await onRequestHead({request:new Request(origin+'/conseils/acne-adulte/',{method:'HEAD'}),env:{},next:async()=>new Response('Guide',{headers:{'Content-Type':'text/html'}})});
 assert.equal(r.status,200);assert.equal(await r.text(),'');assert.match(r.headers.get('Content-Type'),/text\/html/);
});
