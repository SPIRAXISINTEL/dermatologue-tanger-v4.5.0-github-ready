import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const flow=fs.readFileSync('src/flow-background.js','utf8');
test('v071 flow reuses supplied artwork without an inline payload or analytics',()=>{
 assert.match(flow,/flowBackground as artwork/);assert.ok(!flow.includes('base64,'));assert.ok(!flow.includes('cloudflareinsights'));assert.ok(!flow.includes('1954b47c'));
 assert.match(flow,/aria-hidden/);assert.match(flow,/prefers-reduced-motion/);assert.match(flow,/visibilitychange/);assert.match(flow,/cancelAnimationFrame/);
});
test('v071 desktop pill is shared at reference width and has no external dependencies',()=>{
 const rule='/* v071: compact one-row pill';const source=fs.readFileSync('src/styles.css','utf8').split(rule)[1],chrome=fs.readFileSync('shared/public-chrome.css','utf8').split(rule)[1];assert.equal(source,chrome);assert.match(source,/min-width:1200px/);assert.match(source,/height:71px/);
 for(const name of ['main.jsx','main-ar.jsx','legal.jsx'])assert.match(fs.readFileSync('src/'+name,'utf8'),/initFlowBackground/);
});
