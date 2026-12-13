// The UI's pictures fetched early (TOR-T28-Q5). The kit's frames, icons and plates, the dens, the mock ad and the race's
// art are CSS backgrounds or pictures a screen loads when it opens, and a browser fetches a CSS background only when it
// first draws an element that uses it: the first card's flight or the race's screen showed gaps for a moment (round 1's
// R7 note). Once the game is playable, every picture the page's style sheets name, and those the code loads by itself
// (the plates, the hats), is fetched in the background and held, so a later use of the same address takes it from the
// page's memory cache. Nothing more is downloaded: the pictures are in the build already, they only come earlier.

/** A picture's address by its file's end. */
const PICTURE = /\.(webp|png|jpe?g|gif|avif|svg)([?#].*)?$/i;

/** The picture addresses a style sheet's text names in its `url()`s, as written, each once (no `data:` or `blob:`). */
export function cssUrls(text: string): string[] {
  const found = new Set<string>();
  for (const m of text.matchAll(/url\(\s*(['"]?)([^'")]+?)\1\s*\)/g)) {
    const u = m[2].trim();
    if (/^(data|blob):/i.test(u) || !PICTURE.test(u)) continue;
    found.add(u);
  }
  return [...found];
}

/** Every picture the page's own style sheets name, as full addresses. */
export function pagePictures(doc: Document): string[] {
  const found = new Set<string>();
  const walk = (rules: CSSRuleList, base: string): void => {
    for (const rule of rules) {
      if ('cssRules' in rule && rule.cssRules) walk(rule.cssRules as CSSRuleList, base); // @media, @supports
      for (const u of cssUrls(rule.cssText)) found.add(new URL(u, base).href);
    }
  };
  for (const sheet of doc.styleSheets) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; } // a sheet from another origin: not the game's
    walk(rules, sheet.href ?? doc.baseURI);
  }
  return [...found];
}

export interface WarmState {
  /** Pictures asked for; 0 before the start. */
  asked: number;
  loaded: number;
  failed: number;
  /** Every asked picture loaded or failed. */
  done: boolean;
  /** Pictures fetched after `done`, space-separated (a test build only, `watch`): each one a picture this list missed. */
  late: string;
}

/** Fetches the pictures once and holds them for the page's life. */
export class PictureWarmer {
  private readonly held: HTMLImageElement[] = [];
  private readonly late: string[] = [];
  private readonly s = { asked: 0, loaded: 0, failed: 0, done: false };

  /** Starts the fetches, once; `watch` notes every picture fetched after they are all in (the play check's row). */
  start(urls: readonly string[], watch = false): void {
    if (this.s.asked) return;
    const all = [...new Set(urls.map((u) => new URL(u, document.baseURI).href))];
    this.s.asked = all.length;
    let left = all.length;
    const settle = (ok: boolean): void => {
      if (ok) this.s.loaded++; else this.s.failed++;
      if (--left === 0) this.finish(watch);
    };
    for (const url of all) {
      const img = new Image();
      img.onload = () => settle(true);
      img.onerror = () => settle(false); // the screen fetches it again when it opens, as before
      img.src = url;
      this.held.push(img);
    }
    if (left === 0) this.finish(watch);
  }

  state(): WarmState {
    return { ...this.s, late: this.late.join(' ') };
  }

  private finish(watch: boolean): void {
    this.s.done = true;
    if (!watch || typeof PerformanceObserver === 'undefined') return;
    const doneAt = performance.now();
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        // A style sheet's picture or one the code loads; not the tab's icon, which the browser fetches when it likes.
        const by = (e as PerformanceResourceTiming).initiatorType;
        if (e.startTime >= doneAt && (by === 'css' || by === 'img') && PICTURE.test(e.name)) this.late.push(e.name);
      }
    }).observe({ type: 'resource' });
  }
}
