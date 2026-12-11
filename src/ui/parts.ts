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

/** The game's name in the kit's heading type, on two lines. */
export function gameName(parent: HTMLElement): void {
  const n = el('div', 'head name', parent, 'Catvaders');
  n.append(document.createElement('br'), 'from Mars!');
}
