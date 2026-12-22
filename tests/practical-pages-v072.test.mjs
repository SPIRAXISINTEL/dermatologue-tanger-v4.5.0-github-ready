import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {practicalPanels,renderPracticalPage,practicalSlugs} from '../shared/practical-pages.js';
const normalize=s=>s.replace(/<svg\b[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
test('v072 keeps every source paragraph and heading on practical pages, both languages',()=>{
 for(const slug of practicalSlugs)for(const lang of ['fr','ar']){
  const source=fs.readFileSync(`content/pages/${slug}.${lang}.html`,'utf8'),html=renderPracticalPage(source,slug,lang),text=normalize(html);
  for(const m of source.matchAll(/<(p|h2|h3)>([\s\S]*?)<\/\1>/g))assert.ok(text.includes(normalize(m[2])),slug+' '+lang+' missing '+m[2]);
  assert.ok(!/challenge-platform|__CF|<iframe|<script/.test(html));assert.ok(!/<section[^>]* hidden/.test(html),'without JS all content must be visible');
  const model=practicalPanels(source,slug,lang);assert.equal(model.panels.length,slug==='contact'?5:4);assert.equal(new Set(model.panels.map(p=>p.id)).size,model.panels.length);
 }
});
test('v072 action cards point to correct phone, maps and WhatsApp in either language',()=>{
 for(const lang of ['fr','ar']){
  const html=renderPracticalPage(fs.readFileSync(`content/pages/contact.${lang}.html`,'utf8'),'contact',lang);
  const cards=[...html.matchAll(/<a class="practical-card" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];assert.equal(cards.length,3);
  for(const [,href,card] of cards){if(href.startsWith('tel:'))assert.match(card,/05 39 32 04 07/);else if(href.includes('wa.me'))assert.match(card,/661 71 24 84/);else assert.match(card,/39/);}
 }
});
test('v072 tab identifiers match across French and Arabic',()=>{
 for(const slug of practicalSlugs){const panelIds=lang=>practicalPanels(fs.readFileSync(`content/pages/${slug}.${lang}.html`,'utf8'),slug,lang).panels.map(p=>p.id);assert.deepEqual(panelIds('fr'),panelIds('ar'));}
});
