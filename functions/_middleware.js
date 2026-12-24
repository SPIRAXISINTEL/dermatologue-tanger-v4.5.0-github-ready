import {addPublicDiscovery} from '../shared/public-discovery.js';
import {legacyPublicResponse} from '../shared/legacy-public-routes.js';
import {authenticate,json} from './_lib/security.js';
import {securityHeaders,addScriptHashes} from '../shared/security-headers.js';
// Cloudflare Pages parity: headers and fail-closed protection for static admin HTML.
// The standalone Worker applies its own auth and the same shared headers.
export async function onRequest(context){
 const {request,env}=context;const path=new URL(request.url).pathname;
 let response;
 try{
  if(path==='/admin'||path.startsWith('/admin/'))await authenticate(request,env);
  response=await legacyPublicResponse(request,env.ASSETS)||await context.next();
 }catch(e){response=json({error:e.status?e.message:'Service indisponible.'},e.status||503);}
 const headers=securityHeaders(response,request);
 const html=await addScriptHashes(response,headers);
 await addPublicDiscovery(response,headers,request,env,html);
 return new Response(request.method==='HEAD'?null:response.body,{status:response.status,statusText:response.statusText,headers});
}
