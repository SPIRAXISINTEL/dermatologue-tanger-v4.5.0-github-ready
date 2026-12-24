import {parse} from 'parse5';
export function inspectSeo(html,{home=false}={}){
 const doc=parse(html),nodes=[];function walk(n){nodes.push(n);for(const c of n.childNodes||[])walk(c);}walk(doc);
 const tag=t=>nodes.filter(n=>n.tagName===t),a=(n,k)=>n.attrs?.find(x=>x.name===k)?.value||'';
 const text=n=>!n?'':n.nodeName==='#text'?n.value:['script','style','template','noscript'].includes(n.tagName)?'':(n.childNodes||[]).map(text).join(' ');
 const head=tag('head')[0],headNodes=[];function hwalk(n){headNodes.push(n);for(const c of n?.childNodes||[])hwalk(c);}hwalk(head);
 const metas=(key,val)=>headNodes.filter(n=>n.tagName==='meta'&&a(n,key).toLowerCase()===val);
 const titles=headNodes.filter(n=>n.tagName==='title'),canonical=headNodes.filter(n=>n.tagName==='link'&&a(n,'rel').split(/\s+/).includes('canonical'));
 const errors=[],warnings=[];const title=titles.map(text).join(' ').trim();
 if(titles.length!==1||!title)errors.push('Expected one nonempty title');
 const descriptions=metas('name','description');if(descriptions.length!==1||!a(descriptions[0],'content').trim())errors.push('Expected one nonempty description');
 if(canonical.length!==1)errors.push('Expected one canonical');
 const robots=metas('name','robots');if(robots.length>1)errors.push('Duplicate robots directives');if(robots.some(n=>/\bnoindex\b/i.test(a(n,'content'))))errors.push('Public manifest page is noindex');
 if(/^just a moment[.!…\s]*$/i.test(title)||(!tag('h1').length&&nodes.some(n=>a(n,'id')==='challenge-error-text')&&/enable javascript and cookies/i.test(text(doc)))||(!tag('h1').length&&tag('script').some(n=>/\/cdn-cgi\/challenge-platform\/|window\._cf_chl_opt\s*=/.test(a(n,'src')+' '+(n.childNodes||[]).map(c=>c.value||'').join('')))))errors.push('Cloudflare challenge document detected');
 for(const key of ['og:title','og:description','og:image','og:url','og:type','og:site_name','og:locale'])if(!metas('property',key).some(n=>a(n,'content').trim()))errors.push('Missing '+key);
 for(const key of ['twitter:card','twitter:title','twitter:description','twitter:image'])if(!metas('name',key).some(n=>a(n,'content').trim()))errors.push('Missing '+key);
 const schemas=[];for(const n of tag('script').filter(n=>a(n,'type')==='application/ld+json')){try{const data=JSON.parse((n.childNodes||[]).map(c=>c.value||'').join(''));schemas.push(data);for(const item of Array.isArray(data)?data:[data]){if(!item['@context'])errors.push('JSON-LD missing context');if(!item['@type']&&!Array.isArray(item['@graph']))errors.push('JSON-LD missing type or graph');for(const node of item['@graph']||[])if(!node['@type']&&!node['@id'])errors.push('JSON-LD graph node lacks type or reference');}if(JSON.stringify(data).includes('https://schema.org/Dermatologic"'))errors.push('Deprecated medical specialty');}catch{errors.push('Invalid JSON-LD');}}
 const images=tag('img').map(n=>({src:a(n,'src'),alt:n.attrs?.find(x=>x.name==='alt')?.value,loading:a(n,'loading'),width:a(n,'width'),height:a(n,'height')}));if(images.some(i=>i.alt===undefined))errors.push('Image missing alt attribute');
 const words=text(tag('body')[0]||doc).trim().split(/\s+/).filter(Boolean).length;
 if(home){if(tag('h1').length!==1||text(tag('h1')[0]).trim().length<10)errors.push('Homepage needs one meaningful H1');if(!tag('h2').length)errors.push('Homepage needs H2 sections');if(words<100)errors.push('Homepage empty or unusually sparse initial HTML');if(!schemas.length)errors.push('Homepage missing JSON-LD');}
 return {errors,warnings,title,words,images};
}
