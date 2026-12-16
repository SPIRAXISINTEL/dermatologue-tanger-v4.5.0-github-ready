import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {inlineScripts} from '../shared/html-scripts.js';import {scriptHashPolicy} from '../shared/security-headers.js';
test('HTML5 parser handles mixed-case and spaced script end tags with exact source bytes',async()=>{
 const body='console.log("exact bytes")\n';const html='<ScRiPt data-x=">">'+body+'</sCrIpT   ><script src="/external.js">ignored</script><template><script>inert</script></template>';
 const scripts=inlineScripts(html);assert.equal(scripts.length,2);assert.equal(scripts[0].text,body);assert.equal(scripts[1].external,true);const hash=createHash('sha256').update(body).digest('base64');assert.ok((await scriptHashPolicy(html)).split(/\s+/).includes("'sha256-"+hash+"'"));
});
test('CSP parser never rewrites or sanitizes source HTML',()=>{const html='<!-- <script>not executed</script> --><script type="application/ld+json">{"value":"<text>"}</script>';const s=inlineScripts(html);assert.equal(s.length,1);assert.equal(JSON.parse(s[0].text).value,'<text>');});
