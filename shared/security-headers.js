// The stricter policy is diagnostic ONLY. Do not promote it without browser tests.
export const enforcedCSP = "object-src 'none'; base-uri 'self'; frame-ancestors 'self'";
export const reportOnlyCSP = "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
// No report collector is configured: violations appear in the browser console.
// This avoids sending URLs or potentially private context to an external collector.
export function securityHeaders(response,request){
 const headers=new Headers(response.headers),url=new URL(request.url);
 headers.set('Content-Security-Policy',enforcedCSP);
 headers.set('Content-Security-Policy-Report-Only',reportOnlyCSP);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('X-Frame-Options','SAMEORIGIN');
 headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 if(url.hostname.endsWith('.workers.dev')||url.hostname.endsWith('.pages.dev'))headers.set('X-Robots-Tag','noindex, nofollow');
 if(/^\/(?:admin|api)(?:\/|$)/.test(url.pathname)){
  headers.set('Cache-Control','no-store');headers.set('X-Robots-Tag','noindex, nofollow');
 }
 if(response.status===200&&url.pathname.startsWith('/img/content/'))headers.set('Cache-Control','public, max-age=31536000, immutable');
 return headers;
}
