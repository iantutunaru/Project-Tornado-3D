// The settings (TOR-T26-Q12, TOR-T25-Q16): a smooth slider each for Sound and Music, heard while it is dragged and kept
// when it is let go; all the way down is off, a tap on the icon mutes and brings back.
import type { Bus, Volumes } from '../audio/volumes.ts';
import { button, el, icon, roundButton } from './parts.ts';
import { dress } from './plates.ts';

const ROWS: readonly { bus: Bus; name: string }[] = [{ bus: 'sound', name: 'Sound' }, { bus: 'music', name: 'Music' }];
/** The knob's middle stops this far inside the bar's ends, CSS px (meta.css draws it so). */
const KNOB = 18;
/** An arrow key moves a slider this far. */
const KEY_STEP = 0.05;
/** The kit has no music icon: a note in its white with the dark rim, and the same struck through in red, as its speaker. */
const NOTE = 'M11 23V7l14-3v16';
const HEADS = '<ellipse cx="7.5" cy="23" rx="4.6" ry="3.8"/><ellipse cx="21.5" cy="20" rx="4.6" ry="3.8"/>';
const note = (off: boolean): string => '<svg viewBox="0 0 30 30" width="28" height="28" aria-hidden="true">'
  + `<g fill="#fff" stroke="#1b2433" stroke-width="3" paint-order="stroke"><path d="${NOTE}" fill="none" stroke-width="7" stroke-linejoin="round"/>${HEADS}</g>`
  + `<path d="${NOTE}" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/><g fill="#fff">${HEADS}</g>`
  + (off ? '<path d="M4 4l22 22" stroke="#1b2433" stroke-width="7" stroke-linecap="round"/><path d="M4 4l22 22" stroke="#ff4a3d" stroke-width="3.6" stroke-linecap="round"/>' : '')
  + '</svg>';

interface Row { bus: Bus; icon: HTMLButtonElement; slider: HTMLElement }

export class SettingsScreen {
  private readonly root: HTMLDivElement;
  private readonly volumes: Volumes;
  private readonly rows: Row[];
  readonly closeButton: HTMLButtonElement;

  /** `released` is told when a slider was let go or an icon tapped: the host lets the Sound be heard. */
  constructor(root: HTMLElement, volumes: Volumes, released: (bus: Bus) => void) {
    this.volumes = volumes;
    this.root = el('div', 'overlay upgrades', root);
    const box = el('div', 'box', this.root);
    dress(box, 'panel');
    el('div', 'head', box, 'Settings');
    this.rows = ROWS.map(({ bus, name }) => {
      const row = el('div', 'set-row', box);
      const mute = roundButton('sound', row, `${bus}-mute`, name);
      if (bus === 'music') mute.replaceChildren();
      mute.addEventListener('click', () => { volumes.toggle(bus); this.draw(); released(bus); });
      const text = el('div', 'set-text t', row, name);
      const slider = el('div', 'slider', text);
      slider.id = `${bus}-slider`;
      slider.tabIndex = 0;
      for (const [k, v] of Object.entries({ role: 'slider', 'aria-label': name, 'aria-valuemin': '0', 'aria-valuemax': '100' })) slider.setAttribute(k, v);
      el('b', '', slider);
      this.drag(slider, bus, released);
      return { bus, icon: mute, slider };
    });
    this.closeButton = button('btn t', box, 'settings-close', 'Close');
    dress(this.closeButton, 'btn');
    this.hide();
  }

  get open(): boolean { return !this.root.hidden; }

  show(): void {
    this.root.hidden = false;
    this.draw();
  }

  hide(): void { this.root.hidden = true; }

  /** A finger anywhere on the slider's 44 px takes the knob, and keeps it wherever it goes until it is lifted. */
  private drag(slider: HTMLElement, bus: Bus, released: (bus: Bus) => void): void {
    let id: number | null = null;
    const to = (x: number): void => {
      const r = slider.getBoundingClientRect();
      this.volumes.set(bus, (x - r.left - KNOB) / (r.width - 2 * KNOB));
      this.draw();
    };
    slider.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (id !== null) return;
      id = e.pointerId;
      try { slider.setPointerCapture(id); } catch { /* a check's made-up finger has nothing to capture */ }
      to(e.clientX);
    });
    slider.addEventListener('pointermove', (e) => { if (e.pointerId === id) to(e.clientX); });
    const up = (e: PointerEvent): void => {
      if (e.pointerId !== id) return;
      id = null;
      this.volumes.keep();
      released(bus);
    };
    slider.addEventListener('pointerup', up);
    slider.addEventListener('pointercancel', up);
    slider.addEventListener('lostpointercapture', up); // a finger whose capture went (the screen closed under it) lets go too
    slider.addEventListener('keydown', (e) => {
      const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!way) return;
      e.preventDefault();
      this.volumes.set(bus, Math.min(1, Math.max(0, this.volumes.get(bus) + way * KEY_STEP)));
      this.volumes.keep();
      this.draw();
      released(bus);
    });
  }

  private draw(): void {
    for (const r of this.rows) {
      const v = this.volumes.get(r.bus);
      const share = Math.round(v * 100);
      r.slider.style.setProperty('--v', String(v));
      r.slider.setAttribute('aria-valuenow', String(share));
      const off = v === 0;
      if (r.icon.dataset.off === String(off)) continue;
      r.icon.dataset.off = String(off);
      r.icon.setAttribute('aria-pressed', String(off));
      r.icon.querySelector('.set-icon, .ic')?.remove();
      if (r.bus === 'sound') icon(off ? 'soundoff' : 'sound', r.icon);
      else el('span', 'set-icon', r.icon).innerHTML = note(off);
    }
  }
}
