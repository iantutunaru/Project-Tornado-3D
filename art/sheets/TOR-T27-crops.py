"""TOR-T27's sheet 1 pictures: cuts TOR-T27-shots.mjs's PNGs (390 x 699 CSS px at 3x, the working page's at 2x) into the
pieces sheet 1 shows and writes them as WebP into art/sheets/TOR-T27/.

Usage: python art/sheets/TOR-T27-crops.py <shots folder>   (from the project's root)
Each game crop keeps the screen's own pixels (3 a CSS px), so the sheet shows it at its size on the phone.
"""
import sys
from pathlib import Path

from PIL import Image

LOOKS = ['teal', 'S1-silver', 'S1-violet', 'S3-navy', 'S3-sun', 'S4-gold', 'S4-pink', 'S1-pink', 'S4-violet']  # the last two: TOR-T27-Q11
HATS = ['straw', 'propeller', 'tophat', 'crown', 'flowers', 'party']
K = 3  # device pixels a CSS px on the shots of the game's page
SAUCER_AT = (195, 306)  # where the saucer staged at (0, 0) stands on the page, CSS px, at every size step (seen on the shots)


def main() -> None:
    src = Path(sys.argv[1])
    out = Path(__file__).with_name('TOR-T27')
    out.mkdir(exist_ok=True)
    done = 0

    def save(img: Image.Image, name: str, lossless: bool = False) -> None:
        nonlocal done
        img.save(out / f'{name}.webp', 'WEBP', quality=88, method=6, lossless=lossless)
        done += 1

    def css_crop(name: str, x0: float, y0: float, w: float, h: float) -> Image.Image:
        img = Image.open(src / f'{name}.png').convert('RGB')
        assert img.size == (390 * K, 699 * K), f'{name}: {img.size}'
        return img.crop((round(x0 * K), round(y0 * K), round((x0 + w) * K), round((y0 + h) * K)))

    def round_saucer(name: str) -> Image.Image:
        return css_crop(name, SAUCER_AT[0] - 70, SAUCER_AT[1] - 50, 140, 100)

    for look in LOOKS:
        for kind in ('close', 'side'):
            save(Image.open(src / f'{kind}-{look}.png').convert('RGB'), f'{kind}-{look}')
        save(Image.open(src / f'tile-{look}.png'), f'tile-{look}', lossless=True)
        for step in (1, 3, 5):
            save(round_saucer(f'play-{look}-{step}'), f'g{step}-{look}')
        save(css_crop(f'play-{look}-3', 0, 0, 390, 699).resize((390, 699), Image.LANCZOS), f'screen3-{look}')  # shown shrunk
    for hat in HATS + ['none']:
        save(Image.open(src / f'tilecat-{hat}.png'), f'tilecat-{hat}', lossless=True)
    for hat in HATS:
        save(css_crop(f'call-{hat}', 0, 50, 90, 84), f'call-{hat}')
        save(round_saucer(f'call-{hat}'), f'd1-{hat}')
        save(round_saucer(f'dome5-{hat}'), f'd5-{hat}')
        save(css_crop(f'home-{hat}', 80, 196, 230, 206), f'home-{hat}')
    for name in ('fail-straw', 'win-straw', 'home-straw'):
        save(css_crop(name, 0, 0, 390, 699), f'screen-{name}')
    for p in sorted(src.glob('preview-*.png')):
        save(Image.open(p), p.stem, lossless=True)
    for p in sorted(src.glob('layout-*.png')):
        save(Image.open(p).convert('RGB'), p.stem)
    for p in sorted(src.glob('hats-*.png')):
        save(Image.open(p).convert('RGB'), p.stem)
    print(f'{done} pictures in {out}')


if __name__ == '__main__':
    main()
