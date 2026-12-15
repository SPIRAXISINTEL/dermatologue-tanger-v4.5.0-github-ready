import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {serviceReleaseApproved,serviceMetadata,arabicHubHTML,arabicHubMetadata} from '../content/service-release.mjs';
import {renderIndex} from '../shared/seo-layout.js';
const words=h=>h.replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length;
test('six approved service bodies contain 700+ words and meaningful links, without a second H1',()=>{
 assert.equal(serviceReleaseApproved,true);
 for(const [slug,meta] of Object.entries(serviceMetadata))for(const lang of ['fr','ar']){
  const html=fs.readFileSync(`content/pages/${slug}.${lang}.html`,'utf8');assert.ok(words(html)>=700,`${slug}.${lang}`);assert.ok(!/<h1\b/.test(html));assert.ok((html.match(/<h2>/g)||[]).length>=5);assert.ok((html.match(/href="\/(?:ar\/)?(?:dermatologie-medicale-tanger|chirurgie-dermatologique-tanger|medecine-esthetique-tanger)\//g)||[]).length>=2);assert.ok(meta[lang].description.length>=70);assert.ok(meta[lang].seoTitle);
 }
});
test('Arabic advice hub renders a short lead, preserves collection metadata and keeps long editorial source off the grid',()=>{
 assert.ok(words(arabicHubHTML)>=700);assert.ok(!/طنجة/.test(arabicHubMetadata.title+arabicHubMetadata.seoTitle));
 const html=renderIndex({origin:'https://example.org',lang:'ar',items:[],altPaths:{fr:'/conseils/',ar:'/ar/conseils/'}});assert.ok(!html.includes(arabicHubHTML));assert.match(html,/<p class="lead">/);assert.equal((html.match(/<h1>/g)||[]).length,1);assert.ok(html.includes('CollectionPage'));assert.ok(!html.includes('407 320 539 212+'));
});
