// Exact legacy public routes only. Do not normalize unknown URLs into the homepage.
export function legacyPublicRoute(request){
 if(!['GET','HEAD'].includes(request.method))return null;
 const u=new URL(request.url),p=u.pathname;
 const exact={
  '/index.html':'/','/ar/index.html':'/ar/','/ar':'/ar/',
  '/sitemap-cms.xml':'/sitemap.xml',
  '/articles':'/conseils/','/articles/':'/conseils/',
  '/ar/articles':'/ar/conseils/','/ar/articles/':'/ar/conseils/',
  '/Dermatologue':'/docteur/','/Dermatologue/':'/docteur/'
 };
 if(exact[p])return {status:301,location:new URL(exact[p]+u.search,u.origin).href};
 // No published video page or assets are supplied. Retire the stale route honestly.
 if(['/videos','/videos/','/ar/videos','/ar/videos/'].includes(p))return {status:410};
 return null;
}
export async function legacyPublicResponse(request,assets){
 const rule=legacyPublicRoute(request);if(!rule)return null;
 if(rule.location)return Response.redirect(rule.location,rule.status);
 const page=await assets.fetch(new Request(new URL('/404.html',request.url),{method:request.method}));
 const headers=new Headers(page.headers);headers.set('X-Robots-Tag','noindex, follow');headers.set('Cache-Control','public, max-age=300');
 return new Response(request.method==='HEAD'?null:page.body,{status:410,statusText:'Gone',headers});
}
