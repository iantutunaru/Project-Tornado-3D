// Small pieces every HTML screen of the game is made of.

export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  parent.appendChild(e);
  return e;
};

/** One of the kit's icons (style.css, meta.css: `ic-<name>`). */
export const icon = (name: string, parent: HTMLElement): HTMLElement => el('i', `ic ic-${name}`, parent);

/** A button with its id, whose press never starts a steer on the drag surface under it. */
export function button(cls: string, parent: HTMLElement, id: string, text = ''): HTMLButtonElement {
  const b = el('button', cls, parent, text);
  b.id = id;
  b.addEventListener('pointerdown', (e) => e.stopPropagation());
  return b;
}

const deafUntil = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
/** A button that has just come up where another one was tapped takes no tap for half a second: the second tap of a quick
 * double tap would press it unseen (TOR-T25-Q20 and round 1's check). */
export function deafen(b: HTMLElement): void {
  clearTimeout(deafUntil.get(b));
  b.style.pointerEvents = 'none';
  deafUntil.set(b, setTimeout(() => { b.style.pointerEvents = ''; }, 500));
}

/** The kit's round button with an icon. */
export function roundButton(name: string, parent: HTMLElement, id: string, label: string): HTMLButtonElement {
  const b = button('round', parent, id);
  b.setAttribute('aria-label', label);
  icon(name, b);
  return b;
}

/** The green mark on a button: an upgrade is in reach (TOR-T25-Q2). Its shown state is the button's class `marked`. */
export const mark = (b: HTMLElement): void => { el('b', 'mark-up', b); };

// The logo (TOR-T33-Q8, Q15, Q21): the painted plate, the cat's saucer landed on its corner, the words set in Fredoka here
// (the image tool misspells, TOR-T33-Q3), each letter a little off its line; "Cat" in the cat's own silver and teal, with
// ears on the C and a tail off the t, both behind their letters and alive: the ears twitch now and then, the tail sways.
// The pictures and the motion are style.css's (`.logo-plate`, `.logo-saucer`, `.logo-ear`, `.logo-tail`).
const LOGO_RIM = '#1d6d77', LOGO_FILL = '#e9edf1', LOGO_PINK = '#ff9db5';
/** Two ears on the C: rounded triangles in the letters' silver and rim, pink inside, each its own group to twitch. */
const EARS = `<svg class="logo-ears" viewBox="0 0 40 20" aria-hidden="true">
  <g class="logo-ear"><path d="M3 19 L7 2 L17 15 Z" stroke="${LOGO_RIM}" stroke-width="3.2" stroke-linejoin="round" fill="${LOGO_FILL}"/><path d="M7.5 15 L8.6 7 L13 13 Z" fill="${LOGO_PINK}"/></g>
  <g class="logo-ear logo-ear-r"><path d="M20 15 L31 3 L34 19 Z" stroke="${LOGO_RIM}" stroke-width="3.2" stroke-linejoin="round" fill="${LOGO_FILL}"/><path d="M24 14 L30 8.5 L31 15.5 Z" fill="${LOGO_PINK}"/></g></svg>`;
/** A tail curling up off the t's foot. */
const TAIL = `<svg class="logo-tail" viewBox="0 0 30 50" aria-hidden="true"><g>
  <path d="M3 45 C 13 46, 18 38, 16 27 C 14 15, 17 5, 26 5" fill="none" stroke="${LOGO_RIM}" stroke-width="8.5" stroke-linecap="round"/>
  <path d="M3 45 C 13 46, 18 38, 16 27 C 14 15, 17 5, 26 5" fill="none" stroke="${LOGO_FILL}" stroke-width="4" stroke-linecap="round"/></g></svg>`;

/** The game's logo: its name on two lines on the plate, with the cat's saucer. */
export function gameName(parent: HTMLElement): void {
  const logo = el('div', 'logo', parent);
  logo.setAttribute('role', 'img');
  logo.setAttribute('aria-label', 'Catvaders from Mars!');
  el('div', 'logo-saucer', logo);
  const words = el('div', 'logo-words', el('div', 'logo-plate', logo));
  ['Catvaders', 'from Mars!'].forEach((line, k) => {
    const l = el('div', `logo-line logo-l${k}`, words);
    [...line].forEach((ch, i) => {
      const s = el('span', '', l);
      if (ch === ' ') s.innerHTML = '&nbsp;';
      else s.textContent = ch;
      s.style.setProperty('--r', `${((i * 7 + k * 3) % 5 - 2) * 2.2}deg`);
      s.style.setProperty('--y', `${((i * 5 + k) % 3 - 1) * 2}px`);
      if (k !== 0 || i > 2) return;
      s.classList.add('logo-cat');
      if (i === 0) s.insertAdjacentHTML('beforeend', EARS);
      if (i === 2) { s.classList.add('logo-t'); s.insertAdjacentHTML('beforeend', TAIL); }
    });
  });
}
