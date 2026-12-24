import {inlineScripts} from './html-scripts.js';
// The stricter policy is diagnostic ONLY. Do not promote it without browser tests.
export const enforcedCSP = "object-src 'none'; base-uri 'self'; frame-ancestors 'self'";
export const reportOnlyCSP = "default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com https://www.google-analytics.com https://region1.google-analytics.com; img-src 'self' data: https://www.google-analytics.com; style-src 'self' 'unsafe-inline'; font-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
// No report collector is configured: violations appear in the browser console.
// This avoids sending URLs or potentially private context to an external collector.
export function securityHeaders(response,request){
 const headers=new Headers(response.headers),url=new URL(request.url);
 // This app is same-origin only; never forward permissive asset/backend CORS.
 for(const key of [...headers.keys()])if(key.toLowerCase().startsWith('access-control-allow-'))headers.delete(key);
 headers.set('Content-Security-Policy',enforcedCSP);
 headers.set('Content-Security-Policy-Report-Only',reportOnlyCSP);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('X-Frame-Options','SAMEORIGIN');
 headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 if(url.hostname.endsWith('.workers.dev')||url.hostname.endsWith('.pages.dev'))headers.set('X-Robots-Tag','noindex, nofollow');
 if(/^\/(?:admin|api)(?:\/|$)/.test(url.pathname)){
  headers.set('Cache-Control','no-store');headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Referrer-Policy','no-referrer');
 }
 if(response.status===200&&/^\/(?:img\/(?:content|responsive)|assets)\//.test(url.pathname))headers.set('Cache-Control','public, max-age=31536000, immutable');
 return headers;
}

// Hash exact inline script bytes (including JSON-LD) for the diagnostic policy.
// External modules/Turnstile retain their explicit sources. Enforced CSP is unchanged.
export async function scriptHashPolicy(html){
 const hashes=new Set();
 for(const script of inlineScripts(html)){
  if(script.external||!script.text.trim())continue;
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(script.text));
  hashes.add("'sha256-"+btoa(String.fromCharCode(...new Uint8Array(bytes)))+"'");
 }
 return reportOnlyCSP.replace("script-src 'self'", "script-src 'self'"+(hashes.size?' '+[...hashes].join(' '):''));
}
export async function addScriptHashes(response,headers){
 if(!/^text\/html(?:;|$)/i.test(headers.get('Content-Type')||''))return;
 const html=await response.clone().text();
 headers.set('Content-Security-Policy-Report-Only',await scriptHashPolicy(html));
 return html;
}
