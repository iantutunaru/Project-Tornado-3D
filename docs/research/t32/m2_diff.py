# TOR-T32 chat 4: the share of pixels that differ between m2_whole.mjs's shots (R+G+B over 24, as chat 2's front_probe.js).
# Usage: python m2_diff.py <shots-folder> <name> ...  Prints a spot's same-twice, front and restored shares (%).
import sys
from PIL import Image, ImageChops
def share(a, b):
    d = ImageChops.difference(Image.open(a).convert('RGB'), Image.open(b).convert('RGB'))
    r, g, bl = d.split()
    s = ImageChops.add(ImageChops.add(r, g), bl)  # clamps at 255, enough for a > 24 test
    n = sum(1 for v in s.get_flattened_data() if v > 24)
    return 100 * n / (d.width * d.height), n
folder = sys.argv[1]
for name in sys.argv[2:]:
    f = lambda k: f'{folder}/{name}_{k}.png'
    same, front, rest = share(f('both'), f('both2')), share(f('both'), f('front')), share(f('both'), f('restored'))
    print(f'{name}: same {same[0]:.4f}% ({same[1]} px), front {front[0]:.4f}% ({front[1]} px), restored {rest[0]:.4f}% ({rest[1]} px)')
