"""Optional local link inventory. Python standard library only; no network."""
from html.parser import HTMLParser
from pathlib import Path
import csv,json
class Links(HTMLParser):
 def __init__(self):super().__init__();self.a=None;self.links=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if tag=='a':self.a=[d,'']
  if tag=='img' and self.a:self.a[1]+=' '+d.get('alt','')
 def handle_data(self,data):
  if self.a:self.a[1]+=data
 def handle_endtag(self,tag):
  if tag=='a' and self.a:
   attrs,text=self.a;text=' '.join(text.split());label=attrs.get('aria-label') or text or attrs.get('title','')
   self.links.append([attrs.get('href',''),text,label]);self.a=None
rows=[];empty=[]
for p in sorted(Path('dist').rglob('*.html')):
 parser=Links();parser.feed(p.read_text())
 for href,text,label in parser.links:
  rows.append([str(p),href,text,label])
  if not label:empty.append([str(p),href])
Path('docs').mkdir(exist_ok=True)
with open('docs/LIENS-v063.csv','w',newline='') as f:
 writer=csv.writer(f);writer.writerow(['source','href','text_and_image_alt','accessible_name']);writer.writerows(rows)
summary={'pages':len(list(Path('dist').rglob('*.html'))),'links':len(rows),'links_without_accessible_name':empty}
Path('docs/CONTROLE-LIENS-v063.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary));assert not empty
