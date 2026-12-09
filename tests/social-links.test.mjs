import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {socialProfiles,directoryProfiles,identityLinks,renderSocialBar} from '../shared/social-links.js';
import {entityNodes} from '../shared/seo-layout.js';
test('social profiles and directories are unique HTTPS URLs',()=>{assert.equal(socialProfiles.length,2);assert.equal(directoryProfiles.length,5);assert.equal(identityLinks.length,7);for(const u of identityLinks)assert.equal(new URL(u).protocol,'https:');});
test('bilingual external links are accessible and protected',()=>{for(const lang of ['fr','ar']){const html=renderSocialBar(lang);assert.equal((html.match(/target="_blank"/g)||[]).length,7);assert.equal((html.match(/rel="noopener noreferrer external"/g)||[]).length,7);assert.ok(html.includes('aria-label='));assert.ok(html.includes('<details'));assert.ok(!html.includes('<iframe'));assert.ok(!html.includes('<script'));}});
test('identity profiles attach to Person without replacing configuration',()=>{const person=entityNodes('https://example.org','fr').find(n=>n['@type']==='Person');for(const url of identityLinks.filter(u=>!/cioc-trade|cabdivin/.test(u)))assert.ok(person.sameAs.includes(url));assert.ok(!person.sameAs.some(u=>/cioc-trade|cabdivin/.test(u))); });
test('React and static headers place social bar after language selector',()=>{const react=fs.readFileSync('src/SiteHeader.jsx','utf8');assert.ok(react.indexOf('<SocialBar lang=')>react.indexOf('id="language-panel"'));const layout=fs.readFileSync('shared/seo-layout.js','utf8');assert.ok(layout.includes('</span></a>${renderSocialBar(lang)}'));});
