# TOR-T32 chat 10 scratch (TOR-T32-Q18): the lighter models' sheet from lighter_shots.mjs's shots. Each spot is a row of
# whole phone-size pictures (780 x 1398 pixels shown 390 CSS pixels wide, as on the iPhone 13): A as it ships, B the heavy
# kinds at a half, C at a quarter, D the trees thinned instead, each with the renderer's triangles; a switch lays a red mark
# over every pixel that differs from A; a fifth copy cycles A to D on a tap. Below, close-ups of the farmhouse, the tractor
# and the shed's loose things, the biggest copy of each on screen, cut from A, B and C and enlarged 4 times.
# Usage: python lighter_sheet.py <shots> <out-folder> [--lossy Q] <name>:<label> ...   (writes <out>/index.html)
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

args = sys.argv[1:]
lossy = None
if '--lossy' in args:
    i = args.index('--lossy')
    lossy = int(args[i + 1])
    del args[i:i + 2]
shots, out = Path(args[0]), Path(args[1])
out.mkdir(parents=True, exist_ok=True)
meta = {r['name']: r for r in json.load(open(shots / 'shots.json', encoding='utf-8'))}
W, H = 780, 1398
ZOOM = 4
OPTS = [('ship', 'A', 'As it ships'), ('half', 'B', 'Heavy kinds at a half'), ('quarter', 'C', 'Heavy kinds at a quarter'),
        ('thin', 'D', 'Trees thinned instead')]
COUNT = {'ship': 'cShip', 'half': 'cHalf', 'quarter': 'cQuarter', 'thin': 'cThin'}


def mask(a, b):
    r, g, bl = ImageChops.difference(a, b).split()
    s = ImageChops.add(ImageChops.add(r, g), bl).point(lambda v: 255 if v > 24 else 0)
    n = sum(1 for v in s.getdata() if v)
    grown = s.filter(ImageFilter.MaxFilter(5))
    red = Image.new('RGBA', a.size, (255, 0, 0, 0))
    red.putalpha(grown.point(lambda v: 170 if v else 0))
    return red, n


def save(im, path):
    if lossy:
        im.save(path, quality=lossy, method=6)
    else:
        im.save(path, lossless=True, quality=100, method=6)


sections, closes = [], []
for arg in args[2:]:
    name, label = arg.split(':', 1)
    m = meta[name]
    pics = {t: Image.open(shots / f'{name}_{t}.png').convert('RGB') for t, _, _ in OPTS}
    for t in ('ship2', 'restored'):
        other = Image.open(shots / f'{name}_{t}.png').convert('RGB')
        assert mask(pics['ship'], other)[1] == 0, f'{name}: {t} differs from the first shot'
    figs = []
    for t, letter, what in OPTS:
        save(pics[t], out / f'{name}-{t}.webp')
        tris = m[COUNT[t]]['triangles']
        cap = f'{letter}. {what}: {tris:,} triangles'
        over = ''
        if t != 'ship':
            red, n = mask(pics['ship'], pics[t])
            red.save(out / f'{name}-{t}-mask.webp', lossless=True)
            cap += f', {n:,} px ({100 * n / (W * H):.2f}%) differ'
            over = f'<img class="mask" src="{name}-{t}-mask.webp" alt="">'
        if t == 'thin':
            cap += f' ({m["thinRows"]["removed"]} of {m["thinRows"]["trees"]} trees in view gone)'
        figs.append(f'<figure><div class="pic"><img src="{name}-{t}.webp" alt="">{over}</div><figcaption>{cap}</figcaption></figure>')
    figs.append(f'<figure class="flip"><div class="pic"><img src="{name}-ship.webp" data-name="{name}" alt=""></div>'
                '<figcaption>Tap to cycle A, B, C, D: now <b>A</b></figcaption></figure>')
    sections.append(f'<section><h2>{label}</h2><p class="note">Low bot, seed {m["seed"]}: {m["lifted"]} of {m["things"]} things lifted, the biggest saucer (size {m["step"]}).</p>'
                    f'<div class="row">{"".join(figs)}</div></section>')
    # close-ups: the biggest copy on screen of each kind named, from this spot, if not taken from an earlier spot
    for kind in ('farmhouse', 'tractor', 'shed props'):
        if any(c[0] == kind for c in closes):
            continue
        cands = [p for p in m['places'] if p['kind'] == kind]
        if not cands:
            continue
        p = max(cands, key=lambda q: q['r'])
        half = max(36, int(p['r'] * 1.3))
        box = (max(0, p['x'] - half), max(0, p['y'] - half), min(W, p['x'] + half), min(H, p['y'] + half))
        tiles = []
        for t, letter, what in OPTS[:3]:
            crop = pics[t].crop(box)
            crop = crop.resize((crop.width * ZOOM, crop.height * ZOOM), Image.NEAREST)
            fn = f'close-{kind.replace(" ", "_")}-{t}.webp'
            save(crop, out / fn)
            tiles.append(f'<figure><img class="close" src="{fn}" alt=""><figcaption>{letter}. {what}</figcaption></figure>')
        closes.append((kind, f'<section><h3>The {kind}, from {label} ({2 * half} pixels, {half} points, across on the phone\'s screen; shown {ZOOM} times larger)</h3>'
                             f'<div class="row">{"".join(tiles)}</div></section>'))

HEAD = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TOR-T32: lighter models or thinned trees, the pick</title>
<style>
  body { background: #d2d6db; font: 15px/1.4 system-ui, sans-serif; margin: 16px; color: #222; }
  h1 { font-size: 20px; } h2 { font-size: 17px; margin: 28px 0 4px; } h3 { font-size: 15px; margin: 20px 0 6px; }
  p { margin: 4px 0 8px; max-width: 820px; } .note { font-size: 13px; }
  .row { display: flex; flex-wrap: wrap; gap: 12px; }
  figure { margin: 0; } .pic { position: relative; width: 390px; height: 699px; }
  .pic img { position: absolute; inset: 0; width: 390px; height: 699px; display: block; }
  .pic img.mask { display: none; } body.marks .pic img.mask { display: block; }
  figcaption { font-size: 13px; margin-top: 4px; width: 390px; } .flip .pic { cursor: pointer; outline: 3px solid #333; }
  img.close { display: block; image-rendering: pixelated; max-width: 92vw; }
  label { display: inline-block; margin: 6px 0 4px; font-weight: 600; }
</style></head><body>
<h1>Lighter models, or the trees thinned: what changes at the phone's size</h1>
<p>Each picture is the whole game screen at the iPhone 13's size (390 points wide, drawn at 2 pixels a point, as the game
draws it), with the biggest saucer standing where round 3 measured too few frames, after the slow test bot played the
level. B and C swap the farmhouse, the tractor, the shed's loose things, the cart and the scarecrow for simpler copies
(about a half and a quarter of their triangles), drawn only at the biggest size; every tree and thing stays where it is.
D keeps the models and removes trees instead, just enough to reach the same line (520,000 triangles): trees spread evenly
over the patches of woods the game draws there, some of them just past the screen's edge, since those cost the same. The fifth copy cycles
A to D on a tap, so a change shows as a flicker.</p>
<label><input type="checkbox" onchange="document.body.classList.toggle('marks', this.checked)"> Mark every pixel that differs from A in red</label>
'''
TAIL = '''
<script>
for (const img of document.querySelectorAll('.flip img')) img.addEventListener('click', () => {
  const order = ['ship', 'half', 'quarter', 'thin'], label = ['A', 'B', 'C', 'D'];
  const now = order.findIndex((t) => img.getAttribute('src').endsWith('-' + t + '.webp'));
  const next = (now + 1) % 4;
  img.src = img.dataset.name + '-' + order[next] + '.webp';
  img.closest('figure').querySelector('b').textContent = label[next];
});
</script>
</body></html>
'''
body = '\n'.join(sections) + '\n<h2>Close-ups, where a simpler copy could smear a colour across a face</h2>\n' + '\n'.join(c[1] for c in closes)
(out / 'index.html').write_text(HEAD + body + TAIL, encoding='utf-8', newline='\n')
print('written', out / 'index.html', 'close-ups:', [c[0] for c in closes])
