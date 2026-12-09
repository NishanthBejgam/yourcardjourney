"""Link-preview card from the page's own hero: renders ../index.html at 1240x651 (hero only), saves assets/share-card-<n>.jpg (1200x630, <300 KB).
Run: python tools/make-og.py <name>   (new file name each change: WhatsApp caches by URL)"""
import io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
name = sys.argv[1] if len(sys.argv) > 1 else 'share-card.jpg'
CSS = """.stats,.ghost,.eyebrow,.top .get,section,footer{display:none!important}.top{padding:34px 0 18px}.hero{padding-top:0}
.sfol{opacity:1!important;animation:none!important}.pulse,.lines path.f{animation:none!important}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1240, 'height': 651}, device_scale_factor=2)
    pg.goto((ROOT / 'index.html').as_uri()); pg.wait_for_load_state('networkidle')
    pg.add_style_tag(content=CSS); pg.evaluate('fit()'); pg.wait_for_timeout(800)
    hero = pg.evaluate("(() => { const r = document.querySelector('.hero').getBoundingClientRect(); return [r.top, r.bottom]; })()")
    print('hero top/bottom', hero)
    png = pg.screenshot(clip={'x': 0, 'y': 0, 'width': 1240, 'height': 651}); b.close()
im = Image.open(io.BytesIO(png)).convert('RGB').resize((1200, 630), Image.LANCZOS)
for q in (90, 86, 82, 78):
    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=q, optimize=True, progressive=True)
    if buf.tell() < 300_000: break
(ROOT / 'assets' / name).write_bytes(buf.getvalue()); print(name, im.size, buf.tell() // 1024, 'KB q', q)
