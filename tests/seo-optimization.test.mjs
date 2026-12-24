import {inlineScripts} from '../shared/html-scripts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveEntries} from '../scripts/build-content.mjs';
import {renderEntry} from '../shared/seo-layout.js';
import fs from 'node:fs';
test('Published guide anchors use descriptive labels and real service URLs',async()=>{
 const items=await resolveEntries();
 for(const e of items.filter(e=>e.source==='guide')){
  assert.ok(!/href="\/(?:ar\/)?#(?:dermatologie|esthetique|docteur|conseils)"/.test(e.html));
  assert.ok(!/>\s*(?:repères|en savoir plus|معالم|اقرأوا المزيد)\s*<\/a>/i.test(e.html));
 }
});
test('Static entry titles stay within the project 70-character limit',async()=>{
 for(const e of await resolveEntries()){
  const html=renderEntry({origin:'https://example.com',lang:e.lang,e,altPaths:null});
  const title=html.match(/<title>(.*?)<\/title>/)[1];
  assert.ok(title.length<=70,`${e.slug} ${e.lang}: ${title.length}`);
  assert.equal((html.match(/<h1>/g)||[]).length,1);
 }
});
test('Language switch has a contextual accessible name and schema uses Dermatology',async()=>{
 const e=(await resolveEntries()).find(e=>e.lang==='fr');
 const html=renderEntry({origin:'https://example.com',lang:e.lang,e,altPaths:{fr:'/conseils/acne-adulte/',ar:'/ar/conseils/acne-adulte/'}});
 assert.match(html,/aria-label="العربية — /);
 assert.match(html,/https:\/\/schema.org\/Dermatology/);
 const graphs=inlineScripts(html).filter(s=>s.type==='application/ld+json').map(s=>JSON.parse(s.text));assert.ok(graphs.some(g=>g['@graph']?.some(n=>n.medicalSpecialty==='https://schema.org/Dermatology')));assert.ok(!graphs.some(g=>g['@graph']?.some(n=>n.medicalSpecialty==='https://schema.org/Dermatologic')));
});
test('Catalog repair is additive and never deletes clinical data',()=>{
 const sql=fs.readFileSync(new URL('../maintenance/reparer-catalogue-seulement.sql',import.meta.url),'utf8');
 assert.match(sql,/CREATE TABLE IF NOT EXISTS clinical_reference_catalog/);
 assert.equal((sql.match(/INSERT OR IGNORE INTO clinical_reference_catalog/g)||[]).length,6105);
 assert.ok(!/\b(?:DROP|DELETE|UPDATE|ALTER)\s/i.test(sql));
});
