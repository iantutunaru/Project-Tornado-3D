// TOR-T23's round: the versions of the saucer's feel (src/view/feel.ts) set from the page's link, and with `?feel` five buttons at the
// bottom that switch them in play, so each is flown beside today's (TOR-T23-Q10). It goes when the picks are made.
import { drag, LEASH } from '../input/drag.ts';
import { FEEL_KEYS, nextFeel, readFeel, type Feel } from '../view/feel.ts';

/** Sets the link's versions on `view` and the drag, and shows the buttons with `?feel`; `said` hears the versions shown, at the start
 * and at each change. */
export function setUpFeel(app: HTMLElement, view: { feel: Feel }, params: URLSearchParams, said: (f: Feel) => void): void {
  const show = (f: Feel): void => {
    view.feel = f;
    drag.leash = f.turn === 'today' ? Infinity : LEASH;
  };
  show(readFeel(params));
  if (!params.has('feel')) return;
  said(view.feel);
  const bar = document.createElement('div');
  bar.className = 'feel-panel';
  bar.style.cssText = 'position:absolute;left:6px;right:6px;bottom:calc(24px + env(safe-area-inset-bottom));display:flex;gap:5px;z-index:7';
  for (const key of FEEL_KEYS) {
    const b = document.createElement('button');
    b.id = `feel-${key}`;
    b.style.cssText = 'flex:1;min-width:0;height:48px;padding:0;border:0;border-radius:10px;color:#fff;font:600 12px/1.25 system-ui,sans-serif;touch-action:manipulation';
    const label = (): void => {
      const now = view.feel[key] === 'today';
      b.innerHTML = `${key[0].toUpperCase()}${key.slice(1)}<br><b style="font-size:15px">${view.feel[key]}</b>`;
      b.style.background = now ? 'rgba(20,28,44,.55)' : 'rgba(20,110,140,.85)';
    };
    label();
    b.addEventListener('pointerdown', (e) => e.stopPropagation()); // a press never steers
    b.addEventListener('click', () => { show(nextFeel(view.feel, key)); label(); said(view.feel); });
    bar.append(b);
  }
  app.append(bar);
}
