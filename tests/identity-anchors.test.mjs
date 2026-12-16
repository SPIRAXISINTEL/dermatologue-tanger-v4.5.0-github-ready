import {inlineScripts} from '../shared/html-scripts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {entityNodes,homeJsonLd,renderEntry} from '../shared/seo-layout.js';
import {cabinetGeo} from '../shared/identity-config.js';
import {site} from '../shared/site-config.js';
const origin='https://dermatologue-tanger.com';
test('FR/AR identity graph shares IDs, exact supplied coordinates and root entity URLs',()=>{
 const fr=entityNodes(origin,'fr'),ar=entityNodes(origin,'ar');
 assert.deepEqual(fr.map(x=>x['@id']),ar.map(x=>x['@id']));
 for(const nodes of [fr,ar]){
 const c=nodes.find(x=>x['@type']==='Physician'),p=nodes.find(x=>x['@type']==='Person');
 assert.deepEqual(c.geo,{'@type':'GeoCoordinates',...cabinetGeo});assert.equal(c.url,origin+'/');assert.equal(p.url,origin+'/');
 assert.equal(c.sameAs[0],site.mapUrl);assert.equal(c.sameAs.length,6);assert.equal(p.sameAs.length,5);
 for(const n of [c,p]){assert.ok(n.alternateName);assert.ok(!n.sameAs.some(u=>/cioc-trade|cabdivin/.test(u)));}
 }
 assert.equal(fr[1].alternateName,ar[1].name);assert.equal(fr[2].alternateName,ar[2].name);
});
test('home graph uses actual supplied metadata without an invented future modification date',()=>{
 const raw=homeJsonLd(origin,'ar',{title:'عنوان مطابق',description:'وصف مطابق'});
 const graph=JSON.parse(inlineScripts(raw)[0].text)['@graph'];
 assert.equal(graph[0].name,'عنوان مطابق');assert.equal(graph[0].description,'وصف مطابق');assert.equal(graph[0].dateModified,site.homeUpdated);
});
test('ProfilePage retains Person mainEntity and has no article-only mainEntityOfPage',()=>{
 const html=renderEntry({origin,lang:'fr',e:{kind:'page',slug:'docteur',schemaType:'ProfilePage',title:'Le docteur',alternateTitle:'الطبيب',description:'Présentation',html:'<p>Présentation</p>'},altPaths:{fr:'/docteur/',ar:'/ar/docteur/'}});
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 assert.deepEqual(graph[0].mainEntity,{'@id':origin+'/#docteur'});assert.ok(!('mainEntityOfPage' in graph[0]));
 assert.ok(html.includes('العربية<span class="link-context"> — الطبيب</span>'));
});
