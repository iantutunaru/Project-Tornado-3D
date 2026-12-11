# The sheet of TOR-T21-Q10 and Q11 (the woods, the land past the wall, the shadows): lays the shots of tools/stage_shots.mjs
# side by side at the phone's size, each with its triangles and draw calls, into three pictures.
# The shots' switches (&woods=, &past=, &cast=0 to 3) are in commit 2dcb89a; the picks (TOR-T21-Q12 to Q14) are the game's look since.
# Usage: python art/sheets/TOR-T21-land.py <folder of the shots> <the shots' printed lines, a text file>
import re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W, H, PAD, HEAD = 390, 693, 14, 62
SHEETS = {
    'woods': ('The woods (the trees past the wall reach the top of the picture in A and B)',
              [('w0', 'Today'), ('w1', 'A  sparser'), ('w2', 'B  sparser still')], ['in', 'edge', 'all']),
    'past': ('The land past the wall (with woods A): how dark',
             [('p100', 'As bright as today'), ('p75', 'A  75%'), ('p60', 'B  60%'), ('p45', 'C  45%')], ['edge', 'road']),
    'shadows': ('The shadows (with woods A, past the wall 60%)',
                [('c0', 'None, as today'), ('c1', 'A  what never moves'), ('c2', 'B  and buildings, vehicles'), ('c3', 'C  everything')],
                ['s1', 's3', 's5']),
}

shots, said = Path(sys.argv[1]), Path(sys.argv[2]).read_text(encoding='utf-8')
cost = {m[1]: f'{int(m[2]) / 1000:.0f}k triangles, {m[3]} calls' for m in re.finditer(r'^(\S+): (\d+) triangles, (\d+) calls', said, re.M)}
big, small = (ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', n) for n in (24, 17))
for name, (title, cols, rows) in SHEETS.items():
    sheet = Image.new('RGB', (PAD + len(cols) * (W + PAD), 50 + len(rows) * (H + HEAD)), '#20242a')
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 10), title, fill='white', font=big)
    for j, row in enumerate(rows):
        for i, (key, label) in enumerate(cols):
            x, y = PAD + i * (W + PAD), 50 + j * (H + HEAD)
            d.text((x, y), label, fill='white', font=big)
            d.text((x, y + 32), cost[f'{key}-{row}'], fill='#b8c0cc', font=small)
            sheet.paste(Image.open(shots / f'{key}-{row}.png').convert('RGB').resize((W, H), Image.LANCZOS), (x, y + HEAD - 4))
    out = Path(__file__).with_name(f'TOR-T21-land-{name}.jpg')
    # Not a 256 colour picture: that turned the red barn and the blue tractors grey.
    sheet.save(out, quality=93, subsampling=0)
    print(out, sheet.size, out.stat().st_size // 1024, 'KB')
