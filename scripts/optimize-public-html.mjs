import fs from 'node:fs/promises';
import path from 'node:path';
import {responsiveImages} from '../src/responsive-images.js';
export function responsiveHTML(html){return html.replace(/<img\b[^>]*>/g,tag=>{
 if(/\bsrcset=/i.test(tag))return tag;
 const src=tag.match(/\bsrc="([^"]+)"/)?.[1],m=responsiveImages[src];if(!m)return tag;
 const srcset=m.variants.map(v=>v.url+' '+v.width+'w').join(', ');
 return tag.replace(/\s(?:width|height)="[^"]*"/g,'').replace(/\s*\/?>(?=$)/,` width="${m.width}" height="${m.height}" srcset="${srcset}" sizes="(max-width: 600px) 90vw, 800px">`);
 });}
export async function inlinePublicCSS(html){
 for(const match of [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)]){
  const href=match[0].match(/href="([^"]+)"/)?.[1];if(!href?.startsWith('/assets/'))continue;
  const css=await fs.readFile(path.join('dist',href),'utf8');
  html=html.replace(match[0],'<style data-initial-css>'+css.replace(/<\/style/gi,'<\\/style')+'</style>');
 }
 return html;
}
