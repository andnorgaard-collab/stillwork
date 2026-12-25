"""Bygger den lukkede forhåndsvisning af de tre udtryk ud fra sitets rigtige sider.
Kør: python3 docs/udtryk/byg.py <mappe>. Mappen kan lægges op som en Artifact eller åbnes via en lille webserver."""
import re, shutil, sys
from pathlib import Path

here = Path(__file__).parent; root = here.parent.parent; out = Path(sys.argv[1])
shutil.rmtree(out, ignore_errors=True); (out / 'sprog').mkdir(parents=True)

# light, dark. Navnene til højre er dem, siderne og klodserne allerede bruger
SKINS = {
 'plakat': dict(
  disp='"Big Shoulders"', body='"Familjen Grotesk"', weight=900, track='-.012em', lead='.95', size=1.32, radius='0px', deep=(0, 1),
  desk=('#ffb0d3', '#33061c'), page=('#ffe3ef', '#4b0c2b'), ink=('#3a0620', '#ffd3e6'), soft=('#74224a', '#e08db3'), line=('#f07fb0', '#7a2149'),
  data=('#a30617', '#ff6a55'), mark=('#ff8a1f', '#ff8a1f'), onmark='#3a0620', note=('#fff6fa', '#6b1540'), night=('#3a0620', '#1d0210'),
  fresh=('#fff0f6', '#f58fbb'), rep=('#ec1c12', '#f5281c'), faded=('#f58ab8', '#8a2d58'), cell=('#fff0f6', '#ffc4dd'), err=('#ff8a1f', '#ff8a1f'), bink='#3a0620', errink='#3a0620',
  sea=('#ec5f9c', '#8a1f55'), foam=('#fff0f6', '#f58fbb'), rock=('#a83a6c', '#7a2149'), red=('#ec1c12', '#f5281c'), wood=('#ff8a1f', '#e07010'), dark=('#3a0620', '#1d0210')),
 'neon': dict(
  disp='"Special Gothic Expanded One"', body='"Special Gothic"', weight=400, track='-.015em', lead='1.04', size=.83, radius='6px', deep=(1, 1),
  desk=('#2438f5', '#0b1160'), page=('#1526cf', '#151d86'), ink=('#ffffff', '#ffffff'), soft=('#d3d9ff', '#aab4ff'), line=('#6d7dff', '#3a47c9'),
  data=('#ffc6e8', '#ffb5e1'), mark=('#ffb5e1', '#ffb5e1'), onmark='#0b1160', note=('#0b1160', '#2438f5'), night=('#0b1160', '#05083a'),
  fresh=('#c3ccff', '#8f9dff'), rep=('#ff5a2b', '#ff5a2b'), faded=('#5f70ff', '#3645c4'), cell=('#ffffff', '#dfe4ff'), err=('#ffb5e1', '#ffb5e1'), bink='#0b1160', errink='#0b1160',
  sea=('#4c5eff', '#2438f5'), foam=('#ffffff', '#c3ccff'), rock=('#0b1160', '#3645c4'), red=('#ff5a2b', '#ff5a2b'), wood=('#ff5a2b', '#ff5a2b'), dark=('#0b1160', '#05083a')),
 'bolsje': dict(
  disp='"Bagel Fat One"', body='"Gabarito"', weight=400, track='-.012em', lead='1', size=1.08, radius='18px', deep=(0, 1),
  desk=('#c2ea84', '#2c0b2a'), page=('#ecf9d2', '#431741'), ink=('#3b0f38', '#dff5b4'), soft=('#6a3a5e', '#c79ac0'), line=('#94c94c', '#6d3069'),
  data=('#8c0f6a', '#ff93cf'), mark=('#ff6f4d', '#ff6f4d'), onmark='#2c0b2a', note=('#ffb3dc', '#7a1f63'), night=('#3b0f38', '#1a0519'),
  fresh=('#ff9fd6', '#ff9fd6'), rep=('#7a1560', '#b4e36b'), faded=('#a3d160', '#6d3069'), cell=('#f6ffe6', '#dff5b4'), err=('#ff6f4d', '#ff6f4d'), bink='#3b0f38', errink='#3b0f38',
  sea=('#ff9fd6', '#a02b83'), foam=('#ffe3f3', '#ff9fd6'), rock=('#7fb53a', '#6d3069'), red=('#ff6f4d', '#ff6f4d'), wood=('#ff6f4d', '#ff6f4d'), dark=('#3b0f38', '#1a0519')),
}

def lum(h):
  c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]; c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
def contrast(a, b): a, b = sorted((lum(a), lum(b)), reverse=True); return (a + .05) / (b + .05)

def tokens(s, i):
  g = lambda k: s[k] if isinstance(s[k], str) else s[k][i]
  t = {'page': g('page'), 'desk': g('desk'), 'ink': g('ink'), 'soft': g('soft'), 'line': g('line'), 'data': g('data'), 'data-pale': g('fresh'), 'mark': g('mark'), 'note': g('note'), 'note-ink': g('data'),
   'tint': g('page'), 'night': g('night'), 'new': g('fresh'), 'rep': g('rep'), 'faded': g('faded'),
   'paper': g('desk'), 'paper-deep': g('line'), 'surface': g('page'), 'graphite': g('soft'), 'rule': g('line'), 'pencil': g('soft'), 'ember': g('data'), 'cobalt': g('mark'), 'moss': g('rep'), 'on-mark': g('onmark'), 'radius': s['radius'],
   'sheet-shadow': 'none', 'serif': 'var(--disp)', 'sans': 'var(--text-font)', 'mono': 'var(--text-font)',
   'b-deep': str(s['deep'][i]), 'b-font': s['disp'] + ', system-ui, sans-serif', 'b-ink': g('bink'), 'b-errink': g('errink'), 'b-curve': g('mark'), 'b-beam': g('mark'), 'b-lamp': g('mark'), 'b-yellow': g('mark'), 'b-orange': g('mark'), 'b-line': g('ink'),
   'b-green': g('rep'), 'b-pale': g('fresh'), 'b-white': g('cell'), 'b-paper': g('cell'), 'b-grey': g('rock'), 'b-rock2': g('faded')}
  t |= {'b-' + k: g(k) for k in ('fresh', 'rep', 'faded', 'cell', 'err', 'sea', 'foam', 'rock', 'red', 'wood', 'dark')}
  for a, b, least in (('ink', 'desk', 7), ('ink', 'page', 7), ('soft', 'desk', 4.5), ('soft', 'page', 4.5), ('data', 'desk', 4.5), ('data', 'page', 4.5), ('on-mark', 'mark', 4.5), ('ink', 'note', 4.5)):
    r = contrast(t[a], t[b])
    if r < least: print(f'  kontrast {a} på {b}: {r:.1f}')
  return ' '.join(f'--{k}: {v};' for k, v in t.items())

css = ''
for name, s in SKINS.items():
  print(name); r = f'html[data-udtryk="{name}"]'; z = s['size']
  css += f'''{r} {{ --disp: {s['disp']}, system-ui, sans-serif; --text-font: {s['body']}, system-ui, sans-serif; --z: {z}; --dw: {s['weight']}; --track: {s['track']}; --lead: {s['lead']}; {tokens(s, 0)} }}
@media (prefers-color-scheme: dark) {{ {r} {{ {tokens(s, 1)} }} }}
'''
R = 'html[data-udtryk]'
def rule(sel, body): return ', '.join(f'{R} {x.strip()}' for x in sel.split(',')) + ' { ' + body + ' }\n'
css += rule('body', 'font-family: var(--text-font); font-synthesis: none;')
css += rule('h1, h2, h3, .w, .card-head b, .asklist b, .slogan, .foot-mark, .foot-slogan', 'font-family: var(--disp); font-weight: var(--dw); letter-spacing: var(--track); line-height: var(--lead);')
css += rule('.steps button, .cta, .go .ghost, .btn, .key, .lang button', 'font-family: var(--text-font); font-weight: 700;')
css += rule('.hero h1', 'font-size: calc(clamp(33px, 8.9vw, 64px) * var(--z));') + rule('.w', 'font-size: calc(clamp(32px, 8.4vw, 64px) * var(--z));')
css += rule('body:not(:has(.hero)) h1', 'font-size: calc(clamp(40px, 10.5vw, 92px) * var(--z));') + rule('body:not(:has(.hero)) h2', 'font-size: calc(clamp(28px, 5vw, 44px) * var(--z));')
css += rule('.demo h3', 'font-size: calc(clamp(21px, 3.4vw, 28px) * var(--z)); min-height: 3.1em;') + rule('.card-head b, .asklist b', 'font-size: calc(26px * var(--z));')
css += '@media (min-width: 1000px) { ' + rule('.hero h1', 'font-size: calc(clamp(46px, 4.6vw, 68px) * var(--z));') + '}\n'
css += '@media (max-width: 600px) and (max-height: 740px) { ' + rule('.hero h1', 'font-size: calc(29px * var(--z));') + '}\n'
# Knapperne er sidens stærkeste farve, og de bløde skygger er væk
css += rule('.cta:is(a), .btn:not(.ghost)', 'background: var(--mark); border-color: var(--mark); color: var(--on-mark);')
css += rule('.cta:is(a), .btn, .go .ghost, .steps button, .why, .move, .pick, .sheet, .note, .tag', 'border-radius: var(--radius);')
css += rule('.why, .move, .pin, .note', 'box-shadow: none;')
css += rule('.steps button[aria-current="step"]', 'color: var(--on-mark); border-color: var(--on-mark); box-shadow: 3px 3px 0 var(--on-mark);')
css += rule('.lang button', 'color: var(--soft);') + f'{R}[lang="da"] .lang [data-lang="da"], {R}[lang="en"] .lang [data-lang="en"] {{ color: var(--on-mark); }}\n'
# Klodserne må ikke stå bag overskriftens sidste linje
css += '@media (max-width: 999px) { ' + rule('.hero::before', 'background: linear-gradient(var(--desk) calc(var(--text, 250px) - 14px), transparent calc(var(--text, 250px) + 44px));') + '}\n'
# Overstregning bag mørk tekst, understregning når teksten er lys
thin = 'background-image: linear-gradient(transparent 90%, var(--mark) 90%, var(--mark) 98%, transparent 98%);'
css += ''.join(f'html[data-udtryk="neon"] {x} {{ {thin} }}\n' for x in ('.hero h1 mark', '.mk', '.mk2'))
# Kun i forhåndsvisningen: bjælken i bunden tager plads fra skærmen
css += '@media (max-width: 640px) { ' + rule('.hero', 'min-height: 520px;') + rule('.scrolly', 'height: calc(max(100svh, 520px) + 120vh);') + '}\n'
(out / 'udtryk.css').write_text(css)

FONTS = '<link href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,400;0,500;0,700;0,800;0,900;1,400&family=Big+Shoulders:wght@900&family=Familjen+Grotesk:wght@400;500;700&family=Special+Gothic+Expanded+One&family=Special+Gothic:wght@400;500;700&family=Bagel+Fat+One&family=Gabarito:wght@400;500;700;800&display=swap" rel="stylesheet">'
# Skifter udtryk, mens siden står, hvor den står. Skallen udenom sender navnet
SWITCH = '''<script>
(() => {
  const root = document.documentElement, set = u => { if (u) root.dataset.udtryk = u; else delete root.dataset.udtryk; dispatchEvent(new Event('udtryk')); dispatchEvent(new Event('resize')); document.fonts?.ready.then(() => dispatchEvent(new Event('sprog'))); };
  const first = location.hash.slice(1); if (first) root.dataset.udtryk = first;
  addEventListener('message', e => { if (e.data && 'udtryk' in e.data) set(e.data.udtryk); });
  parent.postMessage({ klar: 1 }, '*');
})();
</script>'''
PAGES = {'': 'forside', 'about': 'about', 'work': 'work', 'consulting': 'consulting', 'contact': 'contact'}
def link(m):
  p = m.group(1).strip('/')
  return f'href="{PAGES[p]}.html"' if p in PAGES else f'href="https://stillwork.dk/{p}/" target="_blank"' if '.' not in p else f'href="{p}"'
for p, name in PAGES.items():
  h = (root / p / 'index.html').read_text()
  h = re.sub(r'<script>window\.va.*?</script>\n<script defer src="/_vercel.*?</script>\n', '', h, flags=re.S)
  h = re.sub(r'<link href="https://fonts\.googleapis\.com/css2.*?>', FONTS, h)
  h = re.sub(r'href="(/[^"]*)"', link, h)
  for img in re.findall(r'src="/([^"]+\.jpg)"', h): shutil.copy(root / img, out / Path(img).name); h = h.replace(f'src="/{img}"', f'src="{Path(img).name}"')
  h = re.sub(r'''(src=|import\()(["'])/''', r'\1\2./', h)
  h = h.replace('</head>', '<link rel="stylesheet" href="udtryk.css">\n' + SWITCH + '\n</head>', 1)
  (out / f'{name}.html').write_text(h)
for f in ('style.css', 'site.js', 'favicon.svg', 'figurer.js'): shutil.copy(root / f, out / f)
for f in ('klodser.js', 'forside3d.js'): (out / f).write_text((root / f).read_text().replace("'/vendor/three.min.js'", "'./three.min.js'"))
shutil.copy(root / 'vendor/three.min.js', out / 'three.min.js')
for f in (root / 'sprog').glob('*.js'): shutil.copy(f, out / 'sprog' / f.name)
shutil.copy(here / 'skal.html', out / 'index.html')
