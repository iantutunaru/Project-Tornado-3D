// The UI's pictures fetched early (TOR-T28-Q5). The kit's frames, icons and plates, the dens, the mock ad and the race's
// art are CSS backgrounds or pictures a screen loads when it opens, and a browser fetches a CSS background only when it
// first draws an element that uses it: the first card's flight or the race's screen showed gaps for a moment (round 1's
// R7 note). Once the game is playable, every picture the page's style sheets name, and those the code loads by itself
// (the plates, the hats), is fetched in the background and held, so a later use of the same address takes it from the
// page's memory cache. The build is no bigger, but every visit now downloads them all, also those of screens it never
// opens (the mock ad, the race): about 0.3 MB more than before for a visit that opens nothing else (headless Chrome).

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
      // A rule's own declarations, then the rules inside it (@media, @supports, and a style rule's nested ones: today
      // every style rule has a `cssRules` list, mostly empty); a rule with neither is read whole.
      const own = 'style' in rule ? (rule.style as CSSStyleDeclaration).cssText : null;
      const inner = 'cssRules' in rule ? rule.cssRules as CSSRuleList : null;
      if (own !== null) for (const u of cssUrls(own)) found.add(new URL(u, base).href);
      if (inner) walk(inner, base);
      if (own === null && !inner) for (const u of cssUrls(rule.cssText)) found.add(new URL(u, base).href);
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
  /** Pictures a style sheet or the code fetched after the start that are not on the list, space-separated (a test build
   * only, `watch`): each one a picture the list missed. */
  late: string;
}

/** Fetches the pictures once and holds them for the page's life. */
export class PictureWarmer {
  private readonly held: HTMLImageElement[] = [];
  private readonly late: string[] = [];
  private started = false;
  private readonly s = { asked: 0, loaded: 0, failed: 0, done: false };

  /** Starts the fetches, once; `watch` notes every picture off the list fetched from now on (the play check's row);
   * `onDone` is called once every one has loaded or failed. */
  start(urls: readonly string[], watch = false, onDone: (s: WarmState) => void = () => undefined): void {
    if (this.started) return;
    this.started = true;
    const all = [...new Set(urls.map((u) => new URL(u, document.baseURI).href))];
    if (watch) this.watch(new Set(all));
    this.s.asked = all.length;
    let left = all.length;
    const settle = (ok: boolean): void => {
      if (ok) this.s.loaded++; else this.s.failed++;
      if (--left === 0) this.end(onDone);
    };
    for (const url of all) {
      const img = new Image();
      img.onload = () => settle(true);
      img.onerror = () => settle(false); // the screen fetches it again when it opens, as before
      img.src = url;
      this.held.push(img);
    }
    if (left === 0) this.end(onDone);
  }

  private end(onDone: (s: WarmState) => void): void {
    this.s.done = true;
    onDone(this.state());
  }

  state(): WarmState {
    return { ...this.s, late: this.late.join(' ') };
  }

  private watch(listed: ReadonlySet<string>): void {
    if (typeof PerformanceObserver === 'undefined') return;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        // A style sheet's picture or one the code loads; not the tab's icon, which the browser fetches when it likes.
        const by = (e as PerformanceResourceTiming).initiatorType;
        if ((by === 'css' || by === 'img') && PICTURE.test(e.name) && !listed.has(e.name)) this.late.push(e.name);
      }
    }).observe({ type: 'resource' });
  }
}
