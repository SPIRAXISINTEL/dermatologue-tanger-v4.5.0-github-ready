# SEO remediation release — Cloudflare Pages

## Changes in this package
- Hardened the dynamic `/sitemap-cms.xml` Pages Function.
- The sitemap now emits only valid published CMS article/video URLs.
- Invalid slugs are excluded; invalid or missing modification dates are omitted safely.
- A missing D1 `DB` binding or D1 query failure returns an explicit 503 instead of a misleading empty sitemap.
- Added automated tests for the CMS sitemap route.

## Validation performed locally
- `node scripts/check.mjs`
- `node scripts/seo-check.mjs`
- `node --test tests/*.test.js`

All 19 tests pass, and the SEO HTML checker passes for the existing 20 HTML files.

## Deploy to the existing Cloudflare Pages project
Project: `dermtanger`

Keep the existing D1 database and binding:
- Binding: `DB`
- Database: `dermatologue-tanger-cms`
- `SITE_URL=https://dermatologue-tanger.com`

Deploy using the existing Git-connected Pages workflow, or from the project root with Wrangler:
```bash
npx wrangler pages deploy . --project-name=dermtanger
```

Do not use a static-only upload method if you need Pages Functions: `/sitemap-cms.xml`, CMS APIs, appointment endpoints, and server-rendered CMS routes depend on Functions.

After deployment, verify:
- `https://dermatologue-tanger.com/sitemap.xml` returns 200 XML.
- `https://dermatologue-tanger.com/sitemap-cms.xml` returns 200 XML (requires D1 `DB` binding).
- `https://dermatologue-tanger.com/robots.txt` lists both sitemap URLs.
- `/admin/` and `/api/cms/*` remain protected by Cloudflare Access.

## Cloudflare dashboard tasks still requiring account access
- Confirm the Pages custom domain is active and SSL is issued.
- Configure a 301 redirect from `www.dermatologue-tanger.com` to `https://dermatologue-tanger.com`, preserving path and query string.
- Confirm `DB` is attached to the Production environment.
- Confirm Cloudflare Access protects `/admin/*` and `/api/cms/*`.

This package does not modify the live Cloudflare deployment. No Cloudflare account credentials or deployment authorization were available in this session.
