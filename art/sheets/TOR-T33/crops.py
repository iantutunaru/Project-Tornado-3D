# Close-ups of the code-drawn pieces from the 3x shots, at 2x CSS size, labelled.
import sys
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1]
C = [
 ('1 Name on home (text)', '01-home', (55, 70, 335, 168)),
 ('2 Name on the title (text)', '17-title', (55, 195, 335, 345)),
 ('3 Stars: win card (SVG)', '13-win-card', (100, 292, 300, 362)),
 ('4 Stars: HUD row (SVG)', '09-hud', (0, 28, 72, 92)),
 ('5 Stars: level tiles (SVG)', '06-levels', (15, 100, 205, 200)),
 ('6 Stars: home total, Levels tile', '01-home', (110, 540, 370, 800)),
 ('7 Restart arrow (SVG)', '10-pause', (62, 410, 200, 478)),
 ('8 Music note, slider knob (code)', '07-settings', (40, 330, 350, 500)),
 ('9 Race climb: saucers, finish, medals, chip (CSS)', '02-race-panel', (25, 225, 365, 560)),
 ('10 Race home card: saucer, chip (CSS)', '01-home', (45, 648, 340, 708)),
 ('11 Race results: medal, order (CSS)', '16-race-results', (105, 280, 290, 535)),
 ('12 Fail card: race line saucer, order bar', '12-fail-card', (75, 222, 325, 330)),
 ('13 Album card frames (CSS)', '05-album', (10, 78, 380, 335)),
 ('14 Upgrade pips (CSS)', '03-upgrades', (25, 300, 370, 420)),
 ('15 Mock ad: price burst, ring (CSS)', '14-ad', (260, 10, 390, 390)),
]
font = ImageFont.truetype('arial.ttf', 22)
tiles = []
for label, shot, (x0, y0, x1, y1) in C:
    im = Image.open(f'{D}/shots/{shot}.png').convert('RGB').crop((x0 * 3, y0 * 3, x1 * 3, y1 * 3))
    im = im.resize(((x1 - x0) * 2, (y1 - y0) * 2), Image.LANCZOS)
    t = Image.new('RGB', (im.width + 20, im.height + 50), (210, 214, 219))
    t.paste(im, (10, 40)); ImageDraw.Draw(t).text((10, 8), label, fill=(0, 0, 0), font=font)
    tiles.append(t)
W = 1500
rows, row, w = [], [], 0
for t in tiles:
    if w + t.width > W and row: rows.append(row); row, w = [], 0
    row.append(t); w += t.width
rows.append(row)
H = sum(max(t.height for t in r) for r in rows)
s = Image.new('RGB', (W, H), (210, 214, 219)); y = 0
for r in rows:
    x = 0
    for t in r: s.paste(t, (x, y)); x += t.width
    y += max(t.height for t in r)
s.save(f'{D}/inventory-closeups.jpg', quality=88)
print(s.size)
