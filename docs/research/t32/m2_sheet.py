# TOR-T32 chat 4: the M2 pick's sheet (TOR-T32-Q4) from m2_whole.mjs's shots: each spot's whole picture as shipped, with the
# back faces off everywhere, and with them off but the corn kept double sided (`--keep corn`), at the phone's size (780 x 1398
# pixels shown 390 CSS pixels wide, as on the iPhone 13). A red ring drawn over each changed pixel (an SVG on top, so the
# picture under it is the plain one), and a fourth copy that cycles the three on a tap. Lossless WebP by default.
# Usage: python m2_sheet.py <shots> <out-folder> [--lossy Q] <name>:<label> ...   (writes <out>/index.html; the shots taken
# with --keep corn, all three from one paused page)
import sys
from pathlib import Path
from PIL import Image, ImageChops

args = sys.argv[1:]
lossy = None
if '--lossy' in args:
    i = args.index('--lossy')
    lossy = int(args[i + 1])
    del args[i:i + 2]
shots, out = Path(args[0]), Path(args[1])
out.mkdir(parents=True, exist_ok=True)
W, H = 780, 1398


def changed(a, b):
    r, g, bl = ImageChops.difference(a, b).split()
    s = ImageChops.add(ImageChops.add(r, g), bl)
    px = s.load()
    return [(x, y) for y in range(s.height) for x in range(s.width) if px[x, y] > 24]


def save(im, path):
    if lossy:
        im.save(path, quality=lossy, method=6)
    else:
        im.save(path, lossless=True, quality=100, method=6)


def pct(pts):
    return f'{len(pts)} px, {100 * len(pts) / (W * H):.4f}%'


def fig(name, tag, caption, pts=None):
    svg = ''
    if pts is not None:
        rings = ''.join(f'<circle cx="{x}" cy="{y}" r="7"/>' for x, y in pts)
        svg = f'<svg viewBox="0 0 {W} {H}">{rings}</svg>'
    return (f'<figure><div class="pic"><img src="{name}-{tag}.webp" alt="">{svg}</div>'
            f'<figcaption>{caption}</figcaption></figure>')


cards = []
for arg in args[2:]:
    name, label = arg.split(':', 1)
    a = Image.open(shots / f'{name}_both.png').convert('RGB')
    f = Image.open(shots / f'{name}_front.png').convert('RGB')
    k = Image.open(shots / f'{name}_keep.png').convert('RGB')
    a2 = Image.open(shots / f'{name}_both2.png').convert('RGB')
    assert not changed(a, a2), f'{name}: the same shot twice differs'
    for tag, im in (('before', a), ('front', f), ('keep', k)):
        save(im, out / f'{name}-{tag}.webp')
    cards.append((name, label, changed(a, f), changed(a, k)))

sections = []
for name, label, fp, kp in cards:
    sections.append(
        '<section>\n'
        f'  <h2>{label}</h2>\n'
        '  <div class="row">\n'
        f'    {fig(name, "before", "A. As it ships (both sides)")}\n'
        f'    {fig(name, "front", f"B. Back faces off everywhere: {pct(fp)} change, ringed", fp)}\n'
        f'    {fig(name, "keep", f"C. Off, the corn kept two-sided: {pct(kp)} change, ringed", kp)}\n'
        f'    <figure class="flip"><div class="pic"><img src="{name}-before.webp" data-name="{name}" alt=""></div>\n'
        '      <figcaption>Tap to cycle A, B, C: now <b>A</b></figcaption></figure>\n'
        '  </div>\n'
        '</section>')

HEAD = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TOR-T32: back faces off, the pick</title>
<style>
  body { background: #d2d6db; font: 15px/1.4 system-ui, sans-serif; margin: 16px; color: #222; }
  h1 { font-size: 20px; } h2 { font-size: 17px; margin: 28px 0 8px; } p { margin: 4px 0 8px; max-width: 800px; }
  .row { display: flex; flex-wrap: wrap; gap: 12px; }
  figure { margin: 0; width: 390px; } .pic { position: relative; width: 390px; height: 699px; }
  .pic img, .pic svg { position: absolute; inset: 0; width: 390px; height: 699px; display: block; }
  .pic svg circle { fill: none; stroke: #f00; stroke-width: 2.5; }
  figcaption { font-size: 13px; margin-top: 4px; } .flip .pic { cursor: pointer; outline: 3px solid #333; }
</style></head><body>
<h1>Back faces off: what changes, at the phone's size</h1>
<p>Each picture is the whole game screen at the iPhone 13's size (390 points wide, drawn at 2 pixels a point, as the game
draws it). B and C ring every pixel that differs from A; the fourth copy cycles A, B and C on a tap, so a change shows as a
flicker.</p>
'''
TAIL = '''
<script>
for (const img of document.querySelectorAll('.flip img')) img.addEventListener('click', () => {
  const order = ['before', 'front', 'keep'], label = ['A', 'B', 'C'];
  const now = order.findIndex((t) => img.getAttribute('src').endsWith('-' + t + '.webp'));
  const next = (now + 1) % 3;
  img.src = img.dataset.name + '-' + order[next] + '.webp';
  img.closest('figure').querySelector('b').textContent = label[next];
});
</script>
</body></html>
'''
(out / 'index.html').write_text(HEAD + '\n'.join(sections) + TAIL, encoding='utf-8', newline='\n')
for name, label, fp, kp in cards:
    print(name, pct(fp), '|', pct(kp))
