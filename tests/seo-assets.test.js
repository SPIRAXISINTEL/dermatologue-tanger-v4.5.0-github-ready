import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("public and admin HTML contain no inline style attributes or style blocks", () => {
  const files = [];
  const walk = (dir) => { for (const entry of readdirSync(new URL(`../${dir}`, import.meta.url), { withFileTypes: true })) { const rel = join(dir, entry.name).replaceAll("\\", "/"); if (entry.isDirectory()) walk(rel); else if (entry.name.endsWith(".html")) files.push(rel); } };
  walk(".");
  for (const file of files) { const html = read(file); assert.doesNotMatch(html, /<[^>]+\sstyle=["']/i, `${file} has inline style attribute`); assert.doesNotMatch(html, /<style\b/i, `${file} has inline style block`); }
});

test("CSP blocks inline styles and exposes baseline isolation headers", () => {
  const headers = read("_headers");
  assert.match(headers, /style-src 'self' https:\/\/fonts\.googleapis\.com/);
  assert.doesNotMatch(headers, /style-src[^\n]*unsafe-inline/i);
  assert.match(headers, /Cross-Origin-Opener-Policy: same-origin-allow-popups/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
});

test("Arabic pages declare RTL, canonical URLs and reciprocal language links", () => {
  for (const file of ["ar/index.html", "ar/dermatologie-medicale-tanger/index.html", "ar/medecine-esthetique-tanger/index.html", "ar/chirurgie-dermatologique-tanger/index.html", "ar/contact/index.html"]) {
    const html = read(file);
    assert.match(html, /<html\b[^>]*lang="ar-MA"/i);
    assert.match(html, /<html\b[^>]*dir="rtl"/i);
    assert.match(html, /rel="canonical"/i);
    assert.match(html, /hreflang="fr-MA"/i);
    assert.match(html, /hreflang="ar-MA"/i);
  }
});

test("Cloudflare Pages project configuration matches the deployed project", () => {
  assert.match(read("wrangler.toml"), /^name = "dermtanger"/m);
  assert.match(read("package.json"), /--project-name=dermtanger/);
});

test("approved clinic phone and mobile contact bar are consistent", () => {
  for (const file of ["index.html", "contact/index.html", "ar/contact/index.html", "chirurgie-dermatologique-tanger/index.html"]) {
    const html = read(file);
    assert.doesNotMatch(html, /06 64 32 04 07|212664320407/, `${file} contains obsolete WhatsApp number`);
  }
  assert.match(read("assets/js/main.js"), /mobile-action-bar/);
  assert.match(read("_redirects"), /\/dermatologie\/ \/dermatologie-medicale-tanger\/ 301/);
});

test("new PDF service and contact pages have MedicalWebPage metadata and canonical tags", () => {
  for (const file of ["chirurgie-dermatologique-tanger/index.html", "contact/index.html", "ar/chirurgie-dermatologique-tanger/index.html", "ar/contact/index.html"]) {
    const html = read(file);
    assert.match(html, /<title>/);
    assert.match(html, /name="description"/);
    assert.match(html, /rel="canonical"/);
    assert.match(html, /<h1\b/);
    assert.match(html, /application\/ld\+json/);
  }
});
