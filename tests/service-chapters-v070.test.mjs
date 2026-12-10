import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {serviceChapters,splitServiceHtml,chapterPath,renderServiceHub} from '../shared/service-chapters.js';
import {activeForPage} from '../shared/navigation-state.js';
test('v070 chapter partition preserves every source byte, in both languages',()=>{
 for(const slug of Object.keys(serviceChapters))for(const lang of ['fr','ar']){
  const html=fs.readFileSync(`content/pages/${slug}.${lang}.html`,'utf8'),s=splitServiceHtml(html,slug,lang);
  assert.equal(s.intro+s.chapters.map(c=>c.html).join('')+s.tail,html);assert.equal(s.chapters.length,6);
  for(const c of s.chapters){assert.ok(c.src?.startsWith('/img/'));assert.equal(c.headingHtml+c.body,c.html);assert.ok(activeForPage(chapterPath(slug,c.id,lang)));}
  const hub=renderServiceHub({service:s,slug,lang,title:'test'});assert.equal((hub.match(/data-chapter-open=/g)||[]).length,6);assert.equal((hub.match(/<dialog /g)||[]).length,6);
 }
});
test('v070 chapter identifiers are stable and identical across languages',()=>{
 for(const [slug,chapters] of Object.entries(serviceChapters)){
  assert.equal(new Set(chapters.map(c=>c.id)).size,6);for(const c of chapters)assert.match(c.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  const split=lang=>splitServiceHtml(fs.readFileSync(`content/pages/${slug}.${lang}.html`,'utf8'),slug,lang).chapters.map(c=>c.id);assert.deepEqual(split('fr'),split('ar'));
 }
});
