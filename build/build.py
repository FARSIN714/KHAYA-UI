#!/usr/bin/env python3
"""Assemble standalone preview pages.
   build.py landing [local|cdn]   build.py shop [local|cdn]   build.py admin [local|cdn]"""
import base64, sys, pathlib, os
app = sys.argv[1] if len(sys.argv) > 1 else 'landing'; mode = sys.argv[2] if len(sys.argv) > 2 else 'cdn'
B = pathlib.Path(__file__).parent; S = B / 'src'; OUT = B.parent / 'previews'; A = OUT / 'assets'; nm = B / 'node_modules'
def b64(p): return 'data:image/png;base64,' + base64.b64encode(p.read_bytes()).decode()
def views(d, ext):
    ps = sorted((S / d).glob('view-*.' + ext)); sel = [v for v in os.environ.get('KH_VIEWS', '').split(',') if v]
    return [p for p in ps if not sel or any(p.stem[5:] == v for v in sel)]
def cat(paths): return '\n'.join(p.read_text() for p in sorted(paths))
def rd(p): return p.read_text()
if mode == 'local':
    f = lambda p: 'file://' + str(nm / p)
    src = dict(SRC_JQUERY=f('jquery/dist/jquery.min.js'), SRC_BS=f('bootstrap/dist/js/bootstrap.bundle.min.js'), SRC_GSAP=f('gsap/dist/gsap.min.js'),
               SRC_ST=f('gsap/dist/ScrollTrigger.min.js'), SRC_FA=f('@fortawesome/fontawesome-free/js/all.min.js'), SRC_CHART=f('chart.js/dist/chart.umd.js'))
else:
    c = 'https://cdnjs.cloudflare.com/ajax/libs/'
    src = dict(SRC_JQUERY=c + 'jquery/3.7.1/jquery.min.js', SRC_BS=c + 'bootstrap/5.3.3/js/bootstrap.bundle.min.js', SRC_GSAP=c + 'gsap/3.12.5/gsap.min.js',
               SRC_ST=c + 'gsap/3.12.5/ScrollTrigger.min.js', SRC_FA=c + 'font-awesome/6.5.1/js/all.min.js', SRC_CHART=c + 'Chart.js/4.4.1/chart.umd.min.js')
rep = dict(BOOTSTRAP_CSS=rd(nm / 'bootstrap/dist/css/bootstrap.min.css').replace('/*# sourceMappingURL=bootstrap.min.css.map */', ''), KHAYA_CSS=rd(S / 'khaya.css'),
           LOGO_BURG=b64(A / 'khaya-logo-burgundy-520.png'), LOGO_IVORY=b64(A / 'khaya-logo-ivory-520.png'), **src)
tpl = {'landing': 'landing.html', 'shop': 'shop.html', 'admin': 'admin.html'}[app]
if app == 'landing': rep['KHAYA_JS'] = '\n'.join([rd(S / 'photo.js'), rd(S / 'demo-state.js'), rd(S / 'khaya.js')])
if app == 'shop':
    rep['SHOP_TOP'] = rd(S / 'partials/shop-top.html'); rep['SHOP_BOTTOM'] = rd(S / 'partials/shop-bottom.html')
    rep['SHOP_CSS'] = cat([S / 'shop/shop-base.css'] + views('shop','css'))
    rep['SHOP_JS'] = '\n'.join([rd(S / 'photo.js'), rd(S / 'demo-state.js'), rd(S / 'common.js'), rd(S / 'router.js'), rd(S / 'khaya.js')] + [p.read_text() for p in views('shop','js')])
if app == 'admin':
    rep['ADMIN_CSS'] = cat([S / 'admin/admin.css'] + views('admin','css'))
    rep['ADMIN_JS'] = '\n'.join([rd(S / 'photo.js'), rd(S / 'demo-state.js'), rd(S / 'common.js'), rd(S / 'router.js'), rd(S / 'data.js'), rd(S / 'admin/admin-core.js')] + [p.read_text() for p in views('admin','js')])
html = rd(S / tpl)
# values may themselves contain placeholders (partials), so substitute twice
for _ in range(2):
    for k, v in rep.items(): html = html.replace('{{' + k + '}}', v)
left = [w for w in ('{{SRC_', '{{LOGO', '{{SHOP_', '{{ADMIN_') if w in html]
assert not left, left
name = f'khaya-{app}.html' if mode == 'cdn' else f'_test-{app}{os.environ.get("KH_TAG","")}.html'
out = html if mode == 'cdn' else '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + html + '</body></html>'
(OUT / name).write_text(out); print(name, round(len(out) / 1024), 'KB')
