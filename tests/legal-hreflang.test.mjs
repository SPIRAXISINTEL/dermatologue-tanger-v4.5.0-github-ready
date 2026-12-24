import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
for(const lang of ['fr','ar'])for(const slug of ['mentions-legales','confidentialite','cookies'])test(`Legal hreflang ${lang}/${slug} is unique and reciprocal`,async()=>{
 const html=await fs.readFile(`public/${lang==='ar'?'ar/':''}${slug}.html`,'utf8');const head=html.split('</head>')[0];
 for(const [code,prefix]of [['fr-MA',''],['ar-MA','/ar'],['x-default','']]){
 assert.equal((head.match(new RegExp(`hreflang="${code}"`,'g'))||[]).length,1);
 assert.ok(head.includes(`hreflang="${code}" href="https://dermatologue-tanger.com${prefix}/${slug}"`));
 }
});
