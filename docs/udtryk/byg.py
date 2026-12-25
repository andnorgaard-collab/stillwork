"""Bygger den lukkede forhåndsvisning af de udtryk ud fra sitets rigtige sider.
Kør: python3 docs/udtryk/byg.py <mappe>. Mappen kan lægges op som en Artifact eller åbnes via en lille webserver."""
import json, re, shutil, sys
from pathlib import Path

here = Path(__file__).parent; root = here.parent.parent; out = Path(sys.argv[1])
shutil.rmtree(out, ignore_errors=True); (out / 'sprog').mkdir(parents=True)

# light, dark. Navnene til højre er dem, siderne og klodserne allerede bruger
SKINS = {
 # Runde 2 (25. december 2026): roligere bund, mere spil mellem klodsernes farver. Runde 1 står i git-historikken
 'pudder': dict( # Den pinke skruet ned: pudder i stedet for tyggegummi, og en blå som modspil
  disp='"Big Shoulders"', body='"Familjen Grotesk"', weight=900, track='-.012em', lead='.96', size=1.3, radius='0px', deep=(0, 1),
  desk=('#f8e4e8', '#26101a'), page=('#fff7f8', '#371b28'), ink=('#35101f', '#fbe3e9'), soft=('#7a4a5b', '#c795a7'), line=('#e6bcc7', '#5c3344'),
  data=('#bd1f16', '#ff8370'), mark=('#ffb03b', '#ffb03b'), onmark='#35101f', note=('#cfe0fb', '#28407a'), night=('#35101f', '#16070e'),
  fresh=('#f3a3b8', '#d98aa0'), rep=('#df3423', '#ee4633'), faded=('#e7b9c5', '#6b3e50'), cell=('#fffafa', '#f3d5dc'), err=('#ffb03b', '#ffb03b'), bink='#35101f', errink='#35101f',
  sea=('#5b8def', '#3560bd'), foam=('#e4edfd', '#a9c4f7'), rock=('#9a7381', '#5c3344'), red=('#df3423', '#ee4633'), wood=('#ffb03b', '#e2962a'), dark=('#35101f', '#16070e'),
  l1=('#df3423', '#ff5d49'), l2=('#ffb03b', '#ffb03b'), l3=('#3f74dd', '#7ba4f5'), lt='#ffffff', lt2=('#f8e4e8', '#26101a')),
 'himmel': dict( # Lys himmel mod tomat
  disp='"Sofia Sans Condensed"', body='"Sofia Sans"', weight=900, track='-.022em', lead='.98', size=1.27, radius='4px', deep=(0, 1),
  desk=('#dbeaf5', '#0e1d30'), page=('#f6fafd', '#172b43'), ink=('#10263f', '#e4f0fa'), soft=('#48617a', '#94afc8'), line=('#b3cde0', '#2d4763'),
  data=('#b8321b', '#ff8a70'), mark=('#ff9fb6', '#ff9fb6'), onmark='#10263f', note=('#ffd9e1', '#5c2f49'), night=('#10263f', '#07111d'),
  fresh=('#7db4dc', '#6fa5cd'), rep=('#ea4b2f', '#f2583c'), faded=('#aecbe0', '#35506d'), cell=('#ffffff', '#d7e6f2'), err=('#ff9fb6', '#ff9fb6'), bink='#10263f', errink='#10263f',
  sea=('#2f6fa8', '#22527f'), foam=('#eaf4fb', '#8fbcdc'), rock=('#6f879c', '#35506d'), red=('#ea4b2f', '#f2583c'), wood=('#ff9fb6', '#e2849c'), dark=('#10263f', '#07111d'),
  l1=('#d63d22', '#d63d22'), l2=('#ff9fb6', '#ff9fb6'), l3=('#2f6fa8', '#7db4dc'), lt='#ffffff', lt2=('#ffffff', '#0e1d30')),
 'syren': dict( # Syren mod skovgrøn, med koral som gnist
  disp='"Anybody"', body='"Onest"', weight=800, track='-.03em', lead='1.02', size=1.07, radius='10px', deep=(0, 1),
  desk=('#e9e4f3', '#13231e'), page=('#faf8fd', '#1d322b'), ink=('#14302a', '#ece6f7'), soft=('#50635e', '#a4b5af'), line=('#cbc1e0', '#38524a'),
  data=('#1b6b4f', '#c3aef0'), mark=('#ff8562', '#ff8562'), onmark='#14302a', note=('#ffd8c9', '#5a3a30'), night=('#14302a', '#0a1512'),
  fresh=('#b59de6', '#b59de6'), rep=('#1d7a59', '#3fae84'), faded=('#cdc2e3', '#41594f'), cell=('#ffffff', '#e6dff4'), err=('#ff8562', '#ff8562'), bink='#14302a', errink='#14302a',
  sea=('#8f78cf', '#5f4c97'), foam=('#f1ecfb', '#b59de6'), rock=('#7d8f89', '#41594f'), red=('#1d7a59', '#3fae84'), wood=('#ff8562', '#e27351'), dark=('#14302a', '#0a1512'),
  l1=('#1d7a59', '#3fae84'), l2=('#ff8562', '#ff8562'), l3=('#b59de6', '#b59de6'), lt='#ffffff', lt2=('#e9e4f3', '#13231e')),
 'hvid': dict( # Helt hvid og stille, al farven sidder i klodserne
  disp='"Special Gothic Condensed One"', body='"Special Gothic"', weight=400, track='-.012em', lead='.98', size=1.43, radius='2px', deep=(0, 1),
  desk=('#ffffff', '#17181c'), page=('#f3f3f1', '#25272d'), ink=('#17181c', '#f6f6f4'), soft=('#5d6067', '#a9acb4'), line=('#dadad6', '#3d4048'),
  data=('#1f4fd8', '#86a6ff'), mark=('#ffcf33', '#ffcf33'), onmark='#17181c', note=('#ffd3e2', '#5b2c40'), night=('#17181c', '#000000'),
  fresh=('#ff9ebf', '#f58fb2'), rep=('#2556e4', '#4a78ff'), faded=('#dcdcd8', '#4a4d56'), cell=('#fbfbfa', '#e4e4e0'), err=('#ffcf33', '#ffcf33'), bink='#17181c', errink='#17181c',
  sea=('#23a18a', '#1a7363'), foam=('#d8f2ec', '#6cc7b5'), rock=('#8d9097', '#4a4d56'), red=('#ee4430', '#f0523f'), wood=('#ffcf33', '#e0b321'), dark=('#17181c', '#0a0a0c'),
  l1=('#2556e4', '#2f60ee'), l2=('#ffcf33', '#ffcf33'), l3=('#d93320', '#d93320'), lt='#ffffff', lt2=('#ffffff', '#17181c')),
 'petrol': dict( # Den eneste mørke: støvet petrol med abrikos og rosa
  disp='"League Gothic"', body='"Hanken Grotesk"', weight=400, track='0em', lead='.96', size=1.54, radius='6px', deep=(1, 1),
  desk=('#174750', '#0d272c'), page=('#20565f', '#163840'), ink=('#fdeee6', '#fdeee6'), soft=('#b5d0d0', '#9dbcbc'), line=('#3d747c', '#2b545c'),
  data=('#ffb79a', '#ffb79a'), mark=('#f7c9d3', '#f7c9d3'), onmark='#0d272c', note=('#0d272c', '#20565f'), night=('#0d272c', '#06161a'),
  fresh=('#f1b4c1', '#dd9dab'), rep=('#ff8350', '#ff8350'), faded=('#4b848c', '#386770'), cell=('#fff4ee', '#efdcd3'), err=('#ffc24a', '#ffc24a'), bink='#0d272c', errink='#0d272c',
  sea=('#2f8791', '#1f646d'), foam=('#fdeee6', '#a8d3d4'), rock=('#0d272c', '#386770'), red=('#ff8350', '#ff8350'), wood=('#ffc24a', '#e5aa38'), dark=('#0d272c', '#06161a'),
  l1=('#ff9466', '#ff9466'), l2=('#f7c9d3', '#f7c9d3'), l3=('#ffc24a', '#ffc24a'), lt='#ffffff', lt2=('#174750', '#0d272c')),
}
LOGO = json.loads((here / 'logoer.json').read_text())
LOGO_W = {'pudder': 104, 'himmel': 112, 'syren': 112, 'hvid': 110, 'petrol': 88}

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
  t |= {k: g(k) for k in ('l1', 'l2', 'l3', 'lt', 'lt2')}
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
css += rule('.hero h1 .b', 'text-wrap: balance; min-height: 2lh;')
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
css += ''.join(f'html[data-udtryk="petrol"] {x} {{ {thin} }}\n' for x in ('.hero h1 mark', '.mk', '.mk2'))
# Kun i forhåndsvisningen: bjælken i bunden tager plads fra skærmen
css += '@media (max-width: 640px) { ' + rule('.hero', 'min-height: 520px;') + rule('.scrolly', 'height: calc(max(100svh, 520px) + 120vh);') + '}\n'
# Hvert udtryk har sit eget logo i sidehovedet
css += '.nylogo { display: none; }\n' + rule('.wm > svg:not(.x), .wordmark', 'display: none;') + rule('.nylogo svg', 'width: 100%; height: auto; display: block;')
for n, w in LOGO_W.items(): css += f'html[data-udtryk="{n}"] .nylogo.{n} {{ display: block; width: {w}px; color: var(--ink); }}\n@media (min-width: 900px) {{ html[data-udtryk="{n}"] .nylogo.{n} {{ width: {w * 1.35:.0f}px; }} }}\n'
(out / 'udtryk.css').write_text(css)

FONTS = '<link href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,400;0,500;0,700;0,800;0,900;1,400&family=Big+Shoulders:wght@900&family=Familjen+Grotesk:wght@400;500;700&family=Sofia+Sans+Condensed:wght@900&family=Sofia+Sans:wght@400;500;700;800&family=Anybody:wdth,wght@80,800&family=Onest:wght@400;500;700;800&family=Special+Gothic+Condensed+One&family=Special+Gothic:wght@400;500;700&family=League+Gothic&family=Hanken+Grotesk:wght@400;500;700;800&display=swap" rel="stylesheet">'
# Skifter udtryk, mens siden står, hvor den står. Skallen udenom sender navnet
SWITCH = '''<script>
(() => {
  const root = document.documentElement, set = u => { if (u) root.dataset.udtryk = u; else delete root.dataset.udtryk; dispatchEvent(new Event('udtryk')); dispatchEvent(new Event('resize')); document.fonts?.load('40px ' + (getComputedStyle(root).getPropertyValue('--disp').trim() || '"Public Sans"')).then(() => dispatchEvent(new Event('sprog'))); };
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
  logos = ''.join(f'<span class="nylogo {n}">{v.replace("<svg ", '<svg class="x" ')}</span>' for n, v in LOGO.items())
  h = re.sub(r'(<a [^>]*aria-label="stillwork, home">)', lambda m: m.group(1) + logos, h, count=1)
  (out / f'{name}.html').write_text(h)
for f in ('style.css', 'site.js', 'favicon.svg', 'figurer.js'): shutil.copy(root / f, out / f)
for f in ('klodser.js', 'forside3d.js'): (out / f).write_text((root / f).read_text().replace("'/vendor/three.min.js'", "'./three.min.js'"))
shutil.copy(root / 'vendor/three.min.js', out / 'three.min.js')
for f in (root / 'sprog').glob('*.js'): shutil.copy(f, out / 'sprog' / f.name)
shutil.copy(here / 'skal.html', out / 'index.html')
