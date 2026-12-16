import {parse} from 'parse5';
// HTML5 parsing for CSP hashing and structured-data tests. Never sanitizes HTML.
// Hash source offsets, not serialized text: CSP requires exact delivered bytes.
export function inlineScripts(html){
 const doc=parse(html,{sourceCodeLocationInfo:true}),out=[];
 function visit(node){
  if(node.tagName==='script'){
   const at=Object.fromEntries((node.attrs||[]).map(a=>[a.name,a.value]));
   const loc=node.sourceCodeLocation;
   if(loc?.startTag)out.push({text:html.slice(loc.startTag.endOffset,loc.endTag?.startOffset??loc.endOffset),external:Object.hasOwn(at,'src'),type:at.type||''});
  }
  for(const child of node.childNodes||[])visit(child);
  // Inert templates cannot execute; do not hash their script elements.
 }
 visit(doc);return out;
}
