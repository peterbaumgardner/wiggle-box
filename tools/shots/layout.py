"""Layout + paint helper for shot.mjs (not part of the app). Reads one JSON request per line from fifo argv[1], answers on argv[2].
{cmd:'rects', html, base, w, h}            -> {rects:{rid:[x,y,w,h]}}
{cmd:'png', html, base, w, h, out, scale}  -> {ok:true}
WeasyPrint does the CSS layout (flex, grid, gradients, shadows); it is not a browser: no animation, conic-gradient,
clip-path, filter or :has()."""
import sys, json, re, os, logging
from pathlib import Path
import weasyprint, pypdfium2
from weasyprint.text.fonts import FontConfiguration
logging.getLogger('weasyprint').setLevel(logging.ERROR if os.environ.get('SHOT_LOG') else logging.CRITICAL)
FC = FontConfiguration()
_css = {}
def fix_css(t):
    t = re.sub(r'(?<![\w.#-])canvas(?![\w-])', 'img.cvwas', t)
    t = re.sub(r'(?<![\w-])100d?vh\b', '100%', t) if False else t
    t = re.sub(r'env\([^,()]*,\s*([^()]*)\)', r'\1', t)
    return t
def fetcher():
    from weasyprint.urls import URLFetcher
    class F(URLFetcher):
        def fetch(self, url, headers=None):
            r = super().fetch(url, headers)
            return r
    return F()
def raster(p):
    p = Path(p)
    try: st = p.stat()
    except OSError: return None
    import hashlib, resvg_py, base64
    c = Path(os.environ.get('RIG', '/tmp/rig')) / 'svgcache'; c.mkdir(exist_ok=True)
    f = c / (hashlib.sha1(f'{p}{st.st_mtime_ns}'.encode()).hexdigest() + '.png')
    if not f.exists():
        rig = str(c.parent)
        b = resvg_py.svg_to_bytes(svg_path=str(p), zoom=2, font_files=[rig + '/' + x + '.ttf' for x in ('Baloo2', 'Nunito')])
        f.write_bytes(bytes(b))
    return f
def rasters(h):
    # svg files are painted by resvg (gradients, filters, masks), then handed over as pictures at their own size
    def sub(m):
        p = m.group(1)
        if p.startswith('file://'): p = p[7:]
        f = raster(p)
        return f.as_uri() + '#2x' if f else m.group(0)
    return re.sub(r'(file:///[^"\'()<> ]+?\.svg)(?:[?#][^"\'()<> ]*)?', sub, h)
def media(css, w, hh):
    out=''; i=0
    while True:
        j=css.find('@media',i)
        if j<0: return out+css[i:]
        k=css.index('{',j); q=css[j+6:k]; d=1; e=k+1
        while d and e<len(css): d+= {'{':1,'}':-1}.get(css[e],0); e+=1
        def ok(q):
            for n,op,v in re.findall(r'(min|max)-(width|height):\s*([\d.]+)px',q):
                x=w if op=='width' else hh
                if n=='min' and x<float(v) or n=='max' and x>float(v): return False
            if 'portrait' in q and w>hh or 'landscape' in q and w<=hh: return False
            return not re.search('hover|reduce|print|coarse',q)
        out+=css[i:j]+(media(css[k+1:e-1],w,hh) if any(ok(x) for x in q.split(',')) else ''); i=e
def doc(req):
    h = req['html']; base = Path(req['base'])
    def link(m):
        href = re.search(r'href="([^"]+)"', m.group(0))
        if 'stylesheet' not in m.group(0) or not href: return ''
        f = base / href.group(1)
        if not f.exists(): return ''
        css = f.read_text()
        css = re.sub(r'url\((["\']?)(?!data:|https?:|file:|#|/)([^)"\']+)\1\)', lambda k: f'url("{(f.parent / k.group(2)).resolve().as_uri()}")', css)
        return '<style>' + fix_css(css) + '</style>'
    h = re.sub(r'<link\b[^>]*>', link, h)
    h = re.sub(r'<script\b.*?</script>', '', h, flags=re.S)
    h = re.sub(r'(<style\b[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + fix_css(m.group(2)) + m.group(3), h, flags=re.S)
    w, hh = req['w'], req['h']
    h = re.sub(r'(<style\b[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + media(m.group(2), w, hh) + m.group(3), h, flags=re.S)
    if req['cmd'] == 'png':
        h = re.sub(r'(<img\b[^>]*?\bsrc=")(?!data:|https?:|file:|/)([^"]+\.svg)', lambda m: m.group(1) + (base / m.group(2)).resolve().as_uri(), h)
        h = re.sub(r'url\((&quot;|["\']?)(?!data:|https?:|file:|#|/|&quot;)([^)"\'&]+)\1\)', lambda k: f"url('{(base / k.group(2)).resolve().as_uri()}')", h)
        h = rasters(h)
    page = f'<style>button,input,select{{width:auto;height:auto;white-space:normal;box-sizing:border-box;padding:1px 6px;font-size:13px}}</style>' ; pg2 = f'<style>@page{{size:{w}px {hh}px;margin:0}}html{{height:{hh}px!important;width:{w}px}}body{{height:{hh}px!important;width:{w}px;position:relative}}' + ('.lab-top,.dock .drow,.itabs{{flex-wrap:nowrap!important}' if w >= 900 else '') + f'.view{{position:absolute!important;left:0;top:0;width:{w}px!important;height:{hh}px!important;box-sizing:border-box}}</style>'
    h = re.sub(r'<head[^>]*>', lambda m: m.group(0) + page, h, count=1).replace('</head>', pg2 + '</head>', 1)
    return weasyprint.HTML(string=h, base_url=base.as_uri() + '/', media_type='screen').render(font_config=FC)
def rects(d):
    out = {}
    from weasyprint.formatting_structure import boxes
    def mul(m, x, y): a, b, c, dd, e, f = m; return a * x + c * y + e, b * x + dd * y + f
    def walk(b, off):
        b = getattr(b, '_box', b)   # absolutely placed boxes sit behind a placeholder
        el = getattr(b, 'element', None)
        if isinstance(b, boxes.Box) and el is not None and hasattr(el, 'get') and hasattr(b, 'position_x') and not getattr(b, 'pseudo_type', None):
            rid = el.get('data-rid')
            try:
                x, y, w, h = b.border_box_x(), b.border_box_y(), b.border_width(), b.border_height()
                dx, dy = off
                t = b.style['transform'] if b.style['transform'] else ()
                for f, args in (t if t != 'none' else ()):
                    if f == 'translate':
                        def px(v, ref): 
                            return v.value * ref / 100 if getattr(v, 'unit', None) == '%' else (v.value if hasattr(v, 'value') else float(v))
                        dx += px(args[0], w); dy += px(args[1], h)
                off = (dx, dy)
                if rid:
                    r = [x + dx, y + dy, w, h]
                    if rid in out:
                        o = out[rid]; x0, y0 = min(o[0], r[0]), min(o[1], r[1]); x1, y1 = max(o[0]+o[2], r[0]+r[2]), max(o[1]+o[3], r[1]+r[3]); r = [x0, y0, x1-x0, y1-y0]
                    out[rid] = r
            except Exception: pass
        for c in getattr(b, 'children', ()) or (): walk(c, off)
    walk(d.pages[0]._page_box, (0, 0))
    return out
import time
def main():
    inp, outp = sys.argv[1], sys.argv[2]
    fi = open(inp); fo = open(outp, 'w')
    for line in fi:
        req = json.loads(line)
        t0 = time.time()
        try:
            if 'htmlFile' in req: req['html'] = Path(req['htmlFile']).read_text()
            d = doc(req)
            if req['cmd'] == 'rects': ans = {'rects': rects(d)}
            else:
                d.pages[1:] = []
                pdf = d.write_pdf(); im = pypdfium2.PdfDocument(pdf)[0].render(scale=96 / 72 * req.get('scale', 1)).to_pil().convert('RGB'); im.save(req['out'], quality=86); ans = {'ok': True}
        except Exception as e:
            import traceback; ans = {'error': repr(e) + traceback.format_exc()[-600:]}
        if os.environ.get('SHOT_TIMES'): print(req['cmd'], round(time.time() - t0, 2), file=sys.stderr)
        fo.write(json.dumps(ans) + '\n'); fo.flush()
main()
