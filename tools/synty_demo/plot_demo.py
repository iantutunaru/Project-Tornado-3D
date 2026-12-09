"""Top-down plot of the demo scene's instances, coloured by layer. Usage: plot_demo.py instances.json out.png x0 x1 z0 z1
px_per_m [labels]. Unity: x right, z forward (drawn up)."""
import json
import sys

from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
x0, x1, z0, z1, ppm = (float(v) for v in sys.argv[3:8])
labels = len(sys.argv) > 8
d = json.load(open(src, encoding='utf-8'))
W, H = int((x1 - x0) * ppm), int((z1 - z0) * ppm)
img = Image.new('RGB', (W, H + 60), (236, 236, 228))
dr = ImageDraw.Draw(img)
font = ImageFont.load_default(size=max(10, int(ppm * 1.2)))
small = ImageFont.load_default(size=12)


def layer(i):
    p, g = i['prefab'], i['group'].split('/')[0]
    if p.startswith('SM_Env_Road'):
        return 'road', (150, 140, 125), 1.6
    if p.startswith(('SM_Generic_Ground', 'SM_Env_Dirt', 'SM_Env_Vege_Rows', 'SM_Env_Pond', 'SM_Env_Puddle')):
        return 'ground', (190, 160, 120), 1.2
    if p.startswith(('SM_Generic_Grass', 'SM_Env_Flowers', 'SM_Env_Pebbles', 'SM_Env_Reeds', 'SM_Env_Lilly')):
        return 'cover', (120, 190, 110), 0.35
    if 'Fence' in p or 'Bush_Round_Row' in p or 'Power' in p:
        return 'edge', (230, 120, 40), 0.45
    if g == 'Plants':
        return 'plant', (40, 140, 40), 0.35
    if g == 'Trees':
        return 'tree', (20, 90, 30), 1.6
    if g == 'Buildings':
        return 'building', (40, 80, 200), 3.0
    if g == 'Vehicles':
        return 'vehicle', (150, 40, 170), 1.4
    if g == 'Props':
        return 'prop', (210, 30, 30), 0.4
    return 'other', (120, 120, 120), 0.5


order = ['ground', 'road', 'cover', 'plant', 'edge', 'prop', 'tree', 'vehicle', 'building', 'other']
items = sorted(((order.index(layer(i)[0]), i) for i in d), key=lambda t: t[0])
for _, i in items:
    if not (x0 <= i['x'] <= x1 and z0 <= i['z'] <= z1):
        continue
    name, col, r = layer(i)
    px, py = (i['x'] - x0) * ppm, (z1 - i['z']) * ppm
    rr = max(1.0, r * ppm)
    dr.ellipse([px - rr, py - rr, px + rr, py + rr], fill=col)
    if labels and name in ('building', 'vehicle'):
        dr.text((px + rr, py - rr), i['prefab'].replace('SM_Bld_', '').replace('SM_Veh_', ''), fill=(0, 0, 0), font=font)
# legend and scale
x = 6
for name in order[:-1]:
    sample = [('SM_Generic_Ground_01', 'Environments'), ('SM_Env_Road_Dirt', 'Environments'),
              ('SM_Env_Flowers_01', 'Environments'), ('x', 'Plants'), ('Fence', 'Props'), ('x', 'Props'),
              ('x', 'Trees'), ('x', 'Vehicles'), ('x', 'Buildings')][order.index(name)]
    col = layer({'prefab': sample[0], 'group': sample[1]})[1]
    dr.rectangle([x, H + 8, x + 14, H + 22], fill=col)
    dr.text((x + 18, H + 8), name, fill=(0, 0, 0), font=small)
    x += 95
bar = 10 * ppm if (x1 - x0) < 200 else 50 * ppm
dr.rectangle([6, H + 36, 6 + bar, H + 42], fill=(0, 0, 0))
dr.text((10 + bar, H + 32), '10 m' if (x1 - x0) < 200 else '50 m', fill=(0, 0, 0), font=small)
img.save(out)
print(out, img.size)
