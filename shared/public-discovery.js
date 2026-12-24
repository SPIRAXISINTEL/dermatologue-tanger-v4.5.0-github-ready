import {parse} from 'parse5';
// Read canonical from the actual public HTML head; never invent one from an alias.
export function headDiscovery(html){
 const doc=parse(html),root=doc.childNodes.find(n=>n.tagName==='html');
 const head=root?.childNodes.find(n=>n.tagName==='head');const canonical=[];let noindex=false;
 for(const node of head?.childNodes||[]){
  const a=Object.fromEntries((node.attrs||[]).map(v=>[v.name,v.value]));
  if(node.tagName==='link'&&(a.rel||'').toLowerCase().split(/\s+/).includes('canonical'))canonical.push(a.href);
  if(node.tagName==='meta'&&['robots','googlebot'].includes((a.name||'').toLowerCase())&&/\bnoindex\b/i.test(a.content||''))noindex=true;
 }
 return {canonical:canonical.length===1?canonical[0]:null,noindex};
}
function appendOnce(headers,value,rel){if(!new RegExp('rel="'+rel+'"','i').test(headers.get('Link')||''))headers.append('Link',value);}
export async function addPublicDiscovery(response,headers,request,env={},html=''){
 const url=new URL(request.url);
 if(!['GET','HEAD'].includes(request.method)||response.status!==200||!/^text\/html(?:;|$)/i.test(headers.get('Content-Type')||'')||/^\/(?:admin|api)(?:\/|$)/.test(url.pathname))return;
 let origin;try{origin=new URL(env.SITE_URL||url.origin).origin;}catch{return;}
 appendOnce(headers,`<${origin}/sitemap.xml>; rel="sitemap"; type="application/xml"`,'sitemap');
 appendOnce(headers,`<${origin}/robots.txt>; rel="robots"; type="text/plain"`,'robots');
 appendOnce(headers,`<${origin}/llms.txt>; rel="describedby"; type="text/plain"`,'describedby');
 // Keep private, error and preview noindex protections; do not add an index hint.
 if(/\bnoindex\b/i.test(headers.get('X-Robots-Tag')||''))return;
 // Static HEAD responses can omit the body. Read the same public asset using GET.
 if(!html&&request.method==='HEAD'&&env.ASSETS){
  const get=await env.ASSETS.fetch(new Request(request.url,{method:'GET'}));
  if(get.status===200&&/^text\/html(?:;|$)/i.test(get.headers.get('Content-Type')||''))html=await get.text();
 }
 if(!html)return;
 const head=headDiscovery(html);if(head.noindex||!head.canonical)return;
 let canonical;try{canonical=new URL(head.canonical);}catch{return;}
 if(canonical.protocol!=='https:'||canonical.origin!==origin||canonical.username||canonical.password||canonical.hash)return;
 appendOnce(headers,`<${canonical.href}>; rel="canonical"`,'canonical');
}
