#!/usr/bin/env node
// scripts/inject-ranking.mjs — v1.0 (adapté au pipeline v0.7.9)
// Post-build idempotent : injecte le graphe schema v2 (MedicalClinic / Physician / WebSite)
// et les blocs de relecture médicale dans dist/*.html.
//
// S'exécute APRÈS finalize-v074.mjs et AVANT la génération des hashs CSP :
// les <script type="application/ld+json"> étant comptés par scriptHashPolicy(),
// ce script régénère lui-même les règles CSP de dist/_headers pour rester valide.
//
// Invariants respectés :
//  - une seule balise <title>/<meta description>/<link canonical> par page ;
//  - un seul <script type="application/ld+json"> par page (graphe @fusionné) ;
//  - aucune injection sur admin/, api/, preview/, pages légales noindex et 404.html.
//
// Env :
//   SITE_URL     — défaut https://dermatologue-tanger.com (wrangler.jsonc sinon)
//   REVIEW_DATE  — défaut 2026-12-17

import fs from 'node:fs';
import path from 'node:path';
import { clinicSchema, physicianSchema, websiteSchema, medicalWebPage } from '../shared/schema.js';
import { reviewBlock } from '../shared/review-block.js';
import { scriptHashPolicy } from '../shared/security-headers.js';

const DIST = 'dist';
if (!fs.existsSync(DIST)) {
  console.error('dist/ introuvable — lancez "npm run build" avant inject-ranking.');
  process.exit(1);
}

const readWranglerVar = (key) => {
  try {
    const raw = fs.readFileSync('wrangler.jsonc', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:"'\\])\/\/.*$/gm, '$1');
    return JSON.parse(raw)?.vars?.[key];
  } catch { return undefined; }
};

const SITE_URL = (process.env.SITE_URL || readWranglerVar('SITE_URL') || 'https://dermatologue-tanger.com').replace(/\/$/, '');
const REVIEW_DATE = process.env.REVIEW_DATE || '2026-12-17';
if (!/^https:\/\/[^/]+$/.test(SITE_URL)) throw new Error('SITE_URL doit être une origine HTTPS sans slash final');

// ── helpers ──────────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const parsePath = (relPath) => {
  const clean = relPath.replace(/index\.html$/, '').replace(/\.html$/, '');
  const segments = clean.split('/').filter(Boolean);
  const lang = segments[0] === 'ar' ? 'ar' : 'fr';
  const pathSegs = lang === 'ar' ? segments.slice(1) : segments;
  const isAdmin = pathSegs[0] === 'admin';
  const isApi = pathSegs[0] === 'api';
  const isPreview = pathSegs[0] === 'preview';
  const isLegal = ['mentions-legales', 'confidentialite', 'cookies'].includes(pathSegs.join('/'));
  const is404 = pathSegs.length === 1 && pathSegs[0] === '404';
  // Pages de contenu : tout ce qui n'est ni l'accueil, ni un hub linguistique racine.
  const isContent = !isAdmin && !isApi && !isPreview && !isLegal && !is404 && pathSegs.length >= 1;
  return { lang, pathSegs, isContent, isAdmin, isApi, isPreview, isLegal, is404 };
};

const extractTitle = (html) => (html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '').trim();
const extractDescription = (html) => (html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '').trim();
const extractH1 = (html) => {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
};
const decodeEntities = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&amp;/g, '&');

const injectIntoHead = (html, injection) => {
  const idx = html.lastIndexOf('</head>');
  if (idx !== -1) return html.slice(0, idx) + injection + html.slice(idx);
  const headIdx = html.indexOf('<head>');
  if (headIdx !== -1) {
    const headEnd = html.indexOf('>', headIdx) + 1;
    return html.slice(0, headEnd) + injection + html.slice(headEnd);
  }
  return null;
};

const injectBeforeTag = (html, tag, injection) => {
  const idx = html.lastIndexOf(tag);
  return idx === -1 ? null : html.slice(0, idx) + injection + html.slice(idx);
};

const SOURCES = [
  { name: 'HAS – Haute Autorité de Santé', url: 'https://www.has-sante.fr/' },
  { name: 'EADV – European Academy of Dermatology', url: 'https://www.eadv.org/' },
  { name: 'DermNet NZ', url: 'https://dermnetnz.org/' }
];

// Fusionne le graphe existant (s'il existe) avec les entités v2 : on conserve la
// règle « un seul bloc JSON-LD par page » tout en publiant MedicalClinic/Physician/WebSite.
function mergeGraph(html, extraNodes) {
  const marker = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
  const m = html.match(marker);
  let graph = [];
  let replaced = false;
  if (m) {
    try {
      const parsed = JSON.parse(m[1]);
      if (Array.isArray(parsed?.['@graph'])) graph = parsed['@graph'];
      else if (parsed && typeof parsed === 'object') graph = [parsed];
      replaced = true;
    } catch { /* graphe illisible : on laisse le bloc d'origine intact */ return null; }
  }
  const seen = new Set(graph.map((n) => n?.['@id'] || `${n?.['@type']}:${n?.name}`));
  for (const node of extraNodes) {
    const key = node['@id'] || `${node['@type']}:${node.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    graph.push(node);
  }
  const ids = new Set(graph.map((n) => n?.['@id']).filter(Boolean));
  for (const node of graph) {
    for (const field of ['publisher', 'employee', 'founder', 'worksFor']) {
      const ref = node?.[field];
      if (ref && Object.keys(ref).length === 1 && ref['@id'] && !ids.has(ref['@id'])) delete node[field];
    }
  }
  const payload = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  const block = `<script type="application/ld+json">${payload}</script>`;
  return replaced ? html.replace(marker, () => block) : injectIntoHead(html, '\n' + block + '\n');
}

const stripContext = ({ '@context': _c, ...rest }) => rest;

// ── traitement par fichier ───────────────────────────────────────
function processFile(relPath, original) {
  const { lang, isContent, isAdmin, isApi, isPreview, isLegal, is404 } = parsePath(relPath);
  if (isAdmin || isApi || isPreview || isLegal || is404) return { html: original, changes: [] };

  let out = original;
  const changes = [];
  const urlPath = '/' + relPath.replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '') + '/';
  const url = SITE_URL + (urlPath === '//' ? '/' : urlPath);

  // 1) Graphe d'identité v2 (accueil + pages de contenu)
  if (!out.includes('schema-v2:identity')) {
    const nodes = [stripContext(clinicSchema), stripContext(physicianSchema), stripContext(websiteSchema)];
    const merged = mergeGraph(out, nodes);
    if (merged) {
      out = merged.replace('</head>', '<!-- schema-v2:identity --></head>');
      changes.push('identity-schema');
    }
  }

  // 2) Pages de contenu → MedicalWebPage (lastReviewed + reviewedBy)
  if (isContent && !out.includes('schema-v2:article')) {
    const h1 = decodeEntities(extractH1(out));
    const title = h1 || decodeEntities(extractTitle(out)).split('|')[0].trim();
    const desc = decodeEntities(extractDescription(out)) || title || 'Cabinet du Dr Yassir Chaibi, dermatologue à Tanger';
    const mwp = medicalWebPage({
      url,
      name: title || 'Conseil dermatologique',
      description: desc,
      about: { '@type': 'MedicalCondition', name: title || 'Dermatologie' },
      lastReviewed: REVIEW_DATE,
      sources: SOURCES,
      inLanguage: lang === 'ar' ? 'ar-MA' : 'fr-MA'
    });
    const merged = mergeGraph(out, [stripContext(mwp)]);
    if (merged) {
      out = merged.replace('</head>', '<!-- schema-v2:article --></head>');
      changes.push('article-schema');
    }
  }

  // 3) Bloc de relecture médicale visible (pages de contenu uniquement)
  if (isContent && !out.includes('review-block-v1:start') && !out.includes('class="review-block"')) {
    const wrapped = `\n<!-- review-block-v1:start -->\n${reviewBlock({ lang, reviewDate: REVIEW_DATE })}\n<!-- review-block-v1:end -->\n`;
    const injected =
      injectBeforeTag(out, '</article>', wrapped) ||
      injectBeforeTag(out, '</main>', wrapped) ||
      injectBeforeTag(out, '</body>', wrapped);
    if (injected) {
      out = injected;
      changes.push('review-block');
    }
  }

  return { html: out, changes };
}

// ── main ─────────────────────────────────────────────────────────
const files = walk(DIST);
let touched = 0, injected = 0;

for (const file of files) {
  const relPath = path.relative(DIST, file).split(path.sep).join('/');
  const original = fs.readFileSync(file, 'utf8');
  const { html, changes } = processFile(relPath, original);
  if (!changes.length) continue;
  fs.writeFileSync(file, html, 'utf8');
  touched++;
  injected += changes.length;
  console.log(`  ✓ ${relPath} → ${changes.join(', ')}`);
}

// Les hashs CSP doivent refléter les octets finaux : on régénère les règles générées.
async function refreshCspHashes() {
  const headersPath = path.join(DIST, '_headers');
  if (!fs.existsSync(headersPath)) return false;
  const GEN = '# Generated CSP hashes';
  let current = fs.readFileSync(headersPath, 'utf8');
  const cut = current.indexOf(GEN);
  if (cut !== -1) current = current.slice(0, cut);
  let rules = '\n' + GEN + ': diagnostic only. Rebuild after editing inline scripts.\n';
  for (const file of walk(DIST)) {
    const html = fs.readFileSync(file, 'utf8');
    const policy = await scriptHashPolicy(html);
    if (!policy.includes("'sha256-")) continue;
    const relative = '/' + path.relative(DIST, file).split(path.sep).join('/');
    const routes = relative.endsWith('/index.html') ? [relative.slice(0, -10)] : [relative];
    for (const route of routes) rules += route + '\n  Content-Security-Policy-Report-Only: ' + policy + '\n';
  }
  fs.writeFileSync(headersPath, current + rules, 'utf8');
  return true;
}

const cspRefreshed = await refreshCspHashes();
console.log(`\nInject-Ranking : ${injected} injections sur ${touched} fichiers (${files.length} scannés)` +
  (cspRefreshed ? ', règles CSP régénérées.' : ''));
