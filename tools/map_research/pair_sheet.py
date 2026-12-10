"""Today's ten plans above the rules' sketch, level by level, at one scale (3 px a metre), with a legend.
Run: python pair_sheet.py <today prefix> <sketch prefix> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont

tp, sp, out = sys.argv[1:4]
try:
    font = ImageFont.truetype("arial.ttf", 22)
    big = ImageFont.truetype("arialbd.ttf", 26)
except OSError:
    font = big = ImageFont.load_default()
today = [Image.open(f"{tp}L{i}.png") for i in range(1, 11)]
sketch = [Image.open(f"{sp}L{i}.png") for i in range(1, 11)]
G = 12
colw = [max(today[i].width, today[i + 5].width, sketch[i].width, sketch[i + 5].width) for i in range(5)]
rowh = [max(im.height for im in today[:5]), max(im.height for im in sketch[:5]),
        max(im.height for im in today[5:]), max(im.height for im in sketch[5:])]
LAB = 150
W = LAB + sum(colw) + G * 6
LEG = 150
H = 60 + sum(rowh) + G * 5 + LEG
sheet = Image.new("RGB", (W, H), (210, 214, 219))
d = ImageDraw.Draw(sheet)
d.text((G, 14), "TOR-T17: today's Farm levels (from layout()) above a sketch of the same levels by map-rules.md's rules; "
       "one scale, 3 px a metre; up the screen is up", fill=(20, 20, 20), font=big)
y = 60
rows = [("today", today[:5]), ("sketch", sketch[:5]), ("today", today[5:]), ("sketch", sketch[5:])]
for (label, ims), h in zip(rows, rowh):
    d.text((G, y + h // 2 - 12), label, fill=(20, 20, 20), font=big)
    x = LAB
    for im, w in zip(ims, colw):
        sheet.paste(im, (x, y))
        x += w + G
    y += h + G
# legend
items = [((196, 170, 110), "field holding the row's crops (green rows)"), ((214, 196, 140), "field painted only (no things)"),
         ((176, 150, 90), "fenced field (white edge)"), ((170, 160, 140), "yard"), ((150, 150, 150), "machine yard"),
         ((150, 190, 120), "house plot"), ((120, 180, 170), "greenhouse row"), ((200, 120, 100), "farmstead (barn, silo dark red)"),
         ((58, 96, 52), "woods (view only)"), ((40, 75, 40), "windbreak"), ((110, 150, 80), "open grass"), ((90, 80, 70), "road")]
x0, y0 = G, y + 10
for k, (c, t) in enumerate(items):
    cx = x0 + (k % 6) * 360
    cy = y0 + (k // 6) * 40
    d.rectangle([cx, cy, cx + 28, cy + 28], fill=c, outline=(40, 40, 40))
    d.text((cx + 38, cy + 2), t, fill=(20, 20, 20), font=font)
cy = y0 + 90
d.rectangle([x0, cy, x0 + 28, cy + 28], outline=(80, 170, 255), width=2)
d.text((x0 + 38, cy + 2), "the first screen at step 1 (sketch; iPhone 13, sight.ts)   blue ring: the start   today's dots: things by size class",
       fill=(20, 20, 20), font=font)
sheet.save(out)
print(out, sheet.size)
