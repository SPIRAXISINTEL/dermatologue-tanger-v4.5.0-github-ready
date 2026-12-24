import test from 'node:test';import assert from 'node:assert/strict';import {inspectSeo}from '../shared/seo-integrity.js';
test('challenge title is rejected',()=>assert.ok(inspectSeo('<title>Just a moment...</title>').errors.includes('Cloudflare challenge document detected')));
test('challenge script on an empty shell is rejected',()=>assert.ok(inspectSeo('<script>window._cf_chl_opt = {};</script>').errors.includes('Cloudflare challenge document detected')));
test('a legitimate discussion of challenges is not rejected',()=>assert.ok(!inspectSeo('<title>Guide</title><h1>Documentation</h1><p>Just a moment... cf-chl-</p>').errors.includes('Cloudflare challenge document detected')));
test('empty home fails without throwing',()=>assert.ok(inspectSeo('<div id="root"></div>',{home:true}).errors.length>0));
test('attribute order and case do not hide metadata',()=>assert.ok(!inspectSeo('<title>Guide</title><meta content="Description" NAME="description"><link href="https://example.com/" rel="canonical">').errors.some(x=>/^Expected one (nonempty description|canonical)$/.test(x))));
test('deprecated specialty is rejected',()=>assert.ok(inspectSeo('<script type="application/ld+json">{"@context":"https://schema.org","@type":"Physician","medicalSpecialty":"https://schema.org/Dermatologic"}</script>').errors.includes('Deprecated medical specialty')));
