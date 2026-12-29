import { KEY } from './world';

/** Les touches sont repérées par leur place : ZQSD sur un clavier français, WASD ailleurs. */
const LEFT_HAND = { KeyA: KEY.left, KeyD: KEY.right, KeyW: KEY.up, KeyS: KEY.down, Space: KEY.act, KeyE: KEY.alt };
const RIGHT_HAND = { ArrowLeft: KEY.left, ArrowRight: KEY.right, ArrowUp: KEY.up, ArrowDown: KEY.down, Enter: KEY.act, ShiftRight: KEY.alt };
const SCHEMES: Record<'alone' | 'first' | 'second', Record<string, number>> = {
  first: LEFT_HAND,
  second: RIGHT_HAND,
  alone: { ...RIGHT_HAND, ...LEFT_HAND },
};
export type Scheme = keyof typeof SCHEMES;
const USED = new Set(Object.keys(SCHEMES.alone));
/** Boutons d'une manette standard. */
const PAD: Record<number, number> = { 0: KEY.act, 1: KEY.alt, 2: KEY.alt, 12: KEY.up, 13: KEY.down, 14: KEY.left, 15: KEY.right };

const down = new Set<string>(), tapped = new Set<string>();
let touch = 0, touchTapped = 0;

export function listen(buttons: HTMLElement) {
  const playing = () => document.body.classList.contains('playing');
  addEventListener('keydown', (e) => {
    if (!playing() || !USED.has(e.code) || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (e.repeat) return;
    down.add(e.code);
    tapped.add(e.code);
  });
  addEventListener('keyup', (e) => down.delete(e.code));
  addEventListener('blur', () => {
    down.clear();
    touch = 0;
  });
  for (const button of buttons.querySelectorAll<HTMLElement>('[data-key]')) {
    const bit = KEY[button.dataset.key as keyof typeof KEY];
    button.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      touch |= bit;
      touchTapped |= bit;
    });
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(end, () => (touch &= ~bit));
  }
}

function pad(index: number) {
  const p = navigator.getGamepads?.()[index];
  if (!p) return 0;
  const [x = 0, y = 0] = p.axes;
  let keys = (x < -0.4 ? KEY.left : 0) | (x > 0.4 ? KEY.right : 0) | (y < -0.4 ? KEY.up : 0) | (y > 0.4 ? KEY.down : 0);
  for (const [i, bit] of Object.entries(PAD)) if (p.buttons[Number(i)]?.pressed) keys |= bit;
  return keys;
}

/** Les commandes à cet instant. Un appui très bref compte quand même. */
export function read(scheme: Scheme): number {
  let keys = pad(scheme === 'second' ? 1 : 0);
  for (const [code, bit] of Object.entries(SCHEMES[scheme])) if (tapped.delete(code) || down.has(code)) keys |= bit;
  if (scheme === 'alone') {
    keys |= touch | touchTapped;
    touchTapped = 0;
  }
  return keys;
}
/** Oublie ce qui a été pressé hors du jeu. */
export const forget = () => {
  down.clear();
  tapped.clear();
  touch = touchTapped = 0;
};
