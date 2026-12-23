"""Verify every formal/trial name and old alias; ensure Chinese-first rendering
in live Dot and Muse gallery, search, detail and HTML pages."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from html import escape
import os,json,http.server,functools,threading,re
root=Path(__file__).resolve().parents[1];dist=root/'dist'
cat=json.loads((root/'catalog.json').read_text());trials=json.loads((root/'trials.json').read_text())
entries=cat+trials;index=json.loads((dist/'components.json').read_text());by={x['slug']:x for x in index}
def markup(c):
 return '<span class="work-title-zh">'+escape(c['titleZh'])+'</span><span class="work-title-en" lang="en">'+escape(c['title'])+'</span>'
for c in entries:
 assert re.search(r'[\u3400-\u9fff]',c['titleZh']) and re.search('[A-Za-z]',c['title'])
 assert by[c['slug']]['titleZh']==c['titleZh'] and by[c['slug']]['title']==c['title']
 for path in [by[c['slug']]['path']]+(['trials/'+c['promotedFrom']+'/'] if c.get('promotedFrom') else []):
  for f in ['index.html','demo.html']:
   page=(dist/path/f).read_text()
   assert '<h1 class="work-title">'+markup(c)+'</h1>' in page,(c['slug'],path,f)
   title=re.search(r'<title>(.*?)</title>',page).group(1)
   assert c['titleZh'] in title and c['title'] in title
for group in ('dot','muse'):
 page=(dist/('docs' if group=='dot' else 'muse')/'index.html').read_text()
 for c in cat:
  if c['collection']!=group:continue
  row=page.split('<article id="work-'+c['slug']+'"',1)[1].split('</article>',1)[0]
  assert markup(c) in row
 for c in trials:
  if c['collection']!=group:continue
  trial=page.split('class="trial-link" href="../trials/'+c['slug']+'/"',1)[1].split('</a>',1)[0]
  assert markup(c) in trial
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(dist)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}/'
out=Path(os.getenv('REVIEW_DIR','/tmp/md-bilingual-review'));out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for group,check in [('docs','crest'),('muse','muse-gear-dial')]:
  item=by[check]
  for w in [1440,390]:
   pg=b.new_page(viewport={'width':w,'height':960});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(base+group+'/');row=pg.locator('#work-'+check);row.scroll_into_view_if_needed();pg.wait_for_timeout(350)
   h=row.locator('.work-title');zh=h.locator('.work-title-zh');en=h.locator('.work-title-en')
   assert float(zh.evaluate('e=>getComputedStyle(e).fontSize')[:-2])>float(en.evaluate('e=>getComputedStyle(e).fontSize')[:-2])
   row.screenshot(path=str(out/f'{group}-{w}-gallery.png'))
   pg.locator('.finder-open').click();field=pg.locator('#find-work')
   for text in [item['titleZh'],item['title']]:
    field.fill(text);match=pg.locator('[data-slug="'+check+'"]');assert match.is_visible(),text
   pg.locator('dialog').get_by_role('button',name='关闭搜索').click()
   for fmt in ['index.html','demo.html']:
    pg.goto(base+item['path']+fmt);h=pg.locator('h1.work-title');assert h.locator('.work-title-zh').inner_text()==item['titleZh']
    pg.locator('#theme-toggle').click();pg.locator('.site-hero').screenshot(path=str(out/f'{group}-{w}-{fmt}.png'))
    assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert not errs,errs
   pg.close()
 b.close()
print(len(entries),'bilingual entries, all generated pages/aliases + Dot/Muse real-width galleries, searches and details PASS')
