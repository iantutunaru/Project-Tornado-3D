# Scratch: crops of before (both sides), after (front only) and the red mask round a spot's changed cluster, 3x, side by side.
import sys
from PIL import Image
def crop(tag, x, y, w, h, out, scale=3):
    ims = [Image.open(f'shots/{tag}_{k}.png').convert('RGB') for k in ('both', 'front', 'mask')]
    box = (max(0, x), max(0, y), min(ims[0].width, x + w), min(ims[0].height, y + h))
    cs = [i.crop(box).resize(((box[2]-box[0])*scale, (box[3]-box[1])*scale), Image.NEAREST) for i in ims]
    W = sum(c.width for c in cs) + 8 * 4; H = cs[0].height + 16
    sheet = Image.new('RGB', (W, H), (0xd2, 0xd6, 0xdb))
    xo = 8
    for c in cs: sheet.paste(c, (xo, 8)); xo += c.width + 8
    sheet.save(out)
for a in sys.argv[1:]:
    tag, x, y, w, h = a.split(':'); crop(tag, int(x), int(y), int(w), int(h), f'crop_{tag}_{x}_{y}.png')
