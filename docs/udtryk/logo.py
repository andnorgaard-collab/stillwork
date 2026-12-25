"""Tegner de fem logobud som SVG ud fra skrifternes egne konturer og gemmer dem i logoer.json.
Kør: python3 docs/udtryk/logo.py <mappe med pudder.ttf, himmel.ttf, syren.ttf, hvid.ttf, petrol.ttf> (Google Fonts, OFL). Kræver fonttools."""
import json, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

class Skrift:
  """Bogstaver i en skala, hvor x-højden er 500. y går nedad fra grundlinjen."""
  def __init__(s, fil):
    f = TTFont(fil); s.set = f.getGlyphSet(); s.cmap = f.getBestCmap(); s.k = 500 / s.boks('x')[3]
  def boks(s, c): p = BoundsPen(s.set); s.set[s.cmap[ord(c)]].draw(p); return p.bounds
  def mål(s, c): return [v * s.k for v in s.boks(c)]
  def sti(s, c, x, y=0, fill='currentColor'):
    x0 = s.mål(c)[0]; p = SVGPathPen(s.set, lambda v: f'{v:.0f}')
    s.set[s.cmap[ord(c)]].draw(TransformPen(p, (s.k, 0, 0, -s.k, x - x0, y)))
    return f'<path fill="{fill}" d="{p.getCommands()}"/>', s.mål(c)[2] - x0
rekt = lambda x, y, w, h, fill, extra='': f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{fill}"{extra}/>'
poly = lambda pts, fill: '<path fill="%s" d="M%sZ"/>' % (fill, 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts))
def svg(dele, x0, y0, x1, y1): return f'<svg role="img" aria-label="stillwork" xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1-x0:.0f} {y1-y0:.0f}">{"".join(dele)}</svg>'
A, B, C, T = 'var(--l1)', 'var(--l2)', 'var(--l3)', 'var(--lt)'
def ord_(s, tekst, x, y=0, gab=42, fill='currentColor', særlig={}):
  ud = []
  for c in tekst:
    if c in særlig: d, w = særlig[c](x)
    else: d, w = s.sti(c, x, y, fill)
    ud.append(d); x += w + gab
  return ud, x - gab

mappe = Path(sys.argv[1]); S = {n: Skrift(mappe / f'{n}.ttf') for n in ('pudder', 'himmel', 'syren', 'hvid', 'petrol')}; ud = {}

# 1: i, l og l er tre søjler, der vokser
s = S['pudder']; b = s.mål('l'); w = b[2] - b[0]; højder = iter((500, 700, 900)); farver = iter((B, C, A))
def søjle(x): h = next(højder); return rekt(x, -h, w, h, next(farver)), w
d, x = ord_(s, 'stillwork', 0, særlig={'i': søjle, 'l': søjle})
ud['pudder'] = svg(d, 0, -900, x, 12)

# 2: to klodser, hvor work er trykket et trin op
s = S['himmel']; p = 130; d1, x1 = ord_(s, 'still', p, 0, 40, T); d2, x2 = ord_(s, 'work', x1 + 2 * p, -170, 40, 'var(--lt2)')
ud['himmel'] = svg([rekt(0, -860, x1 + p, 990, A), rekt(x1 + p, -1030, x2 - x1, 990, 'currentColor'), *d1, *d2], 0, -1030, x2 + p, 130)

# 3: o'et er en klods set fra hjørnet
s = S['syren']
def terning(x):
  r = 290; h = r * .866; m = x + h; y = -250
  return poly([(m, y), (m - h, y - r / 2), (m, y - r), (m + h, y - r / 2)], B) + poly([(m, y), (m - h, y - r / 2), (m - h, y + r / 2), (m, y + r)], A) + poly([(m, y), (m + h, y - r / 2), (m + h, y + r / 2), (m, y + r)], C), 2 * h
d, x = ord_(s, 'stillwork', 0, gab=55, særlig={'o': terning}); ud['syren'] = svg(d, 0, -760, x, 50)

# 4: roligt ord i sort, og tre klodser stablet som punktum
s = S['hvid']; d, x = ord_(s, 'stillwork', 0); k = 190; x += 90
d += [rekt(x, -k, k, k, A), rekt(x + k, -k, k, k, B), rekt(x + k, -2 * k, k, k, C)]; ud['hvid'] = svg(d, 0, -760, x + 2 * k, 12)

# 5: prikken over i er en klods på vej ned på plads, og work har sin egen farve
s = S['petrol']; iw = s.mål('ı')
def i(x):
  d, w = s.sti('ı', x); k = 175
  return d + rekt(x + w / 2 - k / 2, -800, k, k, B, f' transform="rotate(16 {x + w / 2:.0f} {-800 + k / 2:.0f})"'), w
d1, x1 = ord_(s, 'still', 0, gab=46, særlig={'i': i}); d2, x2 = ord_(s, 'work', x1 + 46, gab=46, fill=A)
ud['petrol'] = svg(d1 + d2, 0, -850, x2, 12)

(Path(__file__).parent / 'logoer.json').write_text(json.dumps(ud, indent=1))
for n, v in ud.items(): print(n, len(v), v[v.index('viewBox'):][:40])
