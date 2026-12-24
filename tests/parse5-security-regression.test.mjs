import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse,parseFragment} from 'parse5';
import {inlineScripts} from '../shared/html-scripts.js';

test('package and lockfile pin patched parse5 without vulnerable nested versions',()=>{
 const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
 const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
 assert.equal(pkg.dependencies.parse5,'8.1.1');
 const copies=Object.entries(lock.packages).filter(([path])=>path.endsWith('node_modules/parse5'));
 assert.ok(copies.length>0);
 for(const [path,pkg]of copies)assert.equal(pkg.version,'8.1.1',path);
});
test('consecutive low surrogates do not crash document or fragment parsing',()=>{
 const low=String.fromCharCode(0xDC00,0xDC00);
 for(const sample of [low,'<p>'+low+'</p>','<script type="application/ld+json">'+low+'</script>']){
  assert.doesNotThrow(()=>parse(sample,{sourceCodeLocationInfo:true}));
  assert.doesNotThrow(()=>parseFragment(sample,{sourceCodeLocationInfo:true}));
 }
});
test('script extraction retains exact source offsets around malformed Unicode',()=>{
 const low=String.fromCharCode(0xDC00,0xDC00),body='const value="'+low+'";';
 const scripts=inlineScripts('<p>'+low+'</p><script>'+body+'</script>');
 assert.equal(scripts.length,1);assert.equal(scripts[0].text,body);
});
