import {serviceReleaseApproved} from '../content/service-release.mjs';
// Local configuration only. No network, no deploy, no database writes.
// node scripts/configure-target.mjs https://EXACT-WORKER.EXACT-SUBDOMAIN.workers.dev
import fs from 'node:fs';
import {site} from '../shared/site-config.js';
const value=process.argv[2];
if(!value)throw Error('Fournir l’origine HTTPS exacte du Worker cible, copiée depuis Cloudflare.');
const u=new URL(value);
if(u.protocol!=='https:' || u.username || u.password || u.search || u.hash || u.pathname!=='/' || u.port)throw Error('Origine HTTPS seule requise.');
if(!u.hostname.endsWith('.workers.dev') && !site.servicePagesApproved && !serviceReleaseApproved)throw Error('Valider les textes FR/AR avant configuration production.');
const p='wrangler.jsonc';const config=JSON.parse(fs.readFileSync(p,'utf8'));
config.vars.SITE_URL=u.origin;
fs.writeFileSync(p,JSON.stringify(config,null,2)+'\n');
console.log('SITE_URL locale : '+u.origin+'. Vérifier aussi la variable de build Cloudflare, Access et Turnstile. Aucun déploiement effectué.');
