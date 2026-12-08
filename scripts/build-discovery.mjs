// Optional public-content discovery aid. Not a search ranking or indexing guarantee.
import {entryPath} from '../shared/seo-layout.js';
const clean=s=>String(s||'').replace(/[\[\]\r\n]/g,' ').trim();
export function buildLLMS(origin,entries){
 const lines=[
  '# Cabinet du Dr Yassir Chaibi — Tanger',
  '',
  '> Informations publiques en français et en arabe sur le cabinet et les consultations dermatologiques.',
  '',
  'Ces contenus ne remplacent pas une consultation. Le site ne traite pas les urgences. La publication ne constitue pas une preuve de relecture médicale ; se référer aux mentions explicites de chaque page.',
  '',
  '## Navigation',
  `- [Accueil français](${origin}/)`,
  `- [الصفحة الرئيسية بالعربية](${origin}/ar/)`,
  `- [Conseils dermatologiques](${origin}/conseils/)`,
  `- [نصائح في طب الجلد](${origin}/ar/conseils/)`,
  `- [Sitemap XML](${origin}/sitemap.xml)`,
  '',
  '## Pages et guides publiés'
 ];
 for(const e of entries)lines.push(`- [${clean(e.title)}](${origin}${entryPath(e,e.lang)}): ${clean(e.description)}`);
 lines.push('', '## Utilisation du contenu',
  'Consulter robots.txt pour les préférences publiées : recherche et utilisation à l’inférence autorisées, entraînement refusé. Aucun accès aux données privées ni automatisation de rendez-vous n’est accordé par ce fichier.',
  'Ce fichier est une aide de découverte facultative ; le HTML des pages et leurs liens canoniques restent les références.', '');
 return lines.join('\n');
}
