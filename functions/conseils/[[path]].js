import {renderEntry} from '../../shared/seo-layout.js';
/** Articles publiés depuis l'administration (D1) : même gabarit que les pages pré-rendues. Appelé seulement si le fichier statique n'existe pas. */
export async function onRequestGet(context) {
  // Pages Functions run BEFORE static files. context.next() continues to the
  // static asset server; Workers already perform this check in worker/index.js.
  // Never self-fetch the public URL here (would recurse into this same Function).
  const {request, env} = context;
  if (typeof context.next === 'function') {
    const asset = await context.next();
    // Preserve redirects, authentication failures and upstream errors as well.
    if (asset.status !== 404) return asset;
  }
  const url = new URL(request.url), ar = url.pathname.startsWith('/ar/'), lang = ar ? 'ar' : 'fr';
  const slug = url.pathname.replace(/^\/(ar\/)?conseils\//, '').replace(/\/$/, '');
  if (!/^[-a-z0-9]{1,100}$/.test(slug) || !env.DB || env.LEGAL_READY !== 'true') return new Response('Not found', {status: 404});
  const a = await env.DB.prepare("SELECT title,excerpt,body,reviewed_at,updated_at,created_at FROM articles WHERE status='published' AND language=? AND slug=?").bind(lang, slug).first();
  if (!a) return new Response('Not found', {status: 404});
  if (!url.pathname.endsWith('/')) return Response.redirect(url.origin + url.pathname + '/', 301);
  const other = await env.DB.prepare("SELECT 1 AS x FROM articles WHERE status='published' AND language=? AND slug=?").bind(ar ? 'fr' : 'ar', slug).first();
  const origin = new URL(env.SITE_URL).origin;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const html = a.body.split(/\n\s*\n/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('');
  const e = {kind: 'article', slug, title: a.title, description: a.excerpt.slice(0, 160), html, published: (a.created_at || '').slice(0, 10) || undefined, updated: (a.updated_at || '').slice(0, 10) || undefined, reviewedAt: null, sources: [], related: []};
  const alt = other ? {fr: '/conseils/' + slug + '/', ar: '/ar/conseils/' + slug + '/'} : null;
  return new Response(renderEntry({origin, lang, e, altPaths: alt}), {headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=3600', 'X-Content-Type-Options': 'nosniff'}});
}

// Pages HEAD requests must use the same static-first routing without a body.
export async function onRequestHead(context) {
  const response = await onRequestGet(context);
  return new Response(null, {status:response.status, statusText:response.statusText, headers:response.headers});
}
