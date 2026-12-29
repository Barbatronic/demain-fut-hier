import { clamp } from '@shared/math';
import { ARENA, RULES } from './rules';

/** Les commandes tiennent dans un nombre : facile à envoyer, à enregistrer et à rejouer. */
export const KEY = { left: 1, right: 2, up: 4, down: 8, act: 16, alt: 32 } as const;
export const ALL_KEYS = 63;

export interface Body { x: number; y: number; vx: number; vy: number; keys: number; rest: number }
/** Tout l'état du jeu, en simples nombres : il s'envoie, se copie et se rejoue. */
export interface World { tick: number; bodies: Body[] }
/** Ce qui vient de se passer, pour l'image et le son. */
export type GameEvent = { kind: 'act' | 'alt'; who: number; x: number; y: number };

export const newWorld = (players: number): World => ({
  tick: 0,
  bodies: Array.from({ length: players }, (_, i) => ({ x: (ARENA.width * (i + 1)) / (players + 1), y: ARENA.height / 2, vx: 0, vy: 0, keys: 0, rest: 0 })),
});

/** Un battement de jeu, sans écran ni réseau. Rien d'autre ne change `world`, et il n'y a ni horloge ni hasard caché. */
export function step(world: World, keys: readonly number[]): GameEvent[] {
  const events: GameEvent[] = [];
  world.tick++;
  world.bodies.forEach((b, who) => {
    const now = keys[who] ?? 0, pressed = now & ~b.keys;
    const x = Number(!!(now & KEY.right)) - Number(!!(now & KEY.left)), y = Number(!!(now & KEY.down)) - Number(!!(now & KEY.up));
    // En diagonale, on ne va pas plus vite.
    const push = x && y ? RULES.push * Math.SQRT1_2 : RULES.push;
    b.keys = now;
    b.vx = (b.vx + x * push) * RULES.glide;
    b.vy = (b.vy + y * push) * RULES.glide;
    b.x = clamp(b.x + b.vx, RULES.radius, ARENA.width - RULES.radius);
    b.y = clamp(b.y + b.vy, RULES.radius, ARENA.height - RULES.radius);
    if (b.rest > 0) b.rest--;
    else if (pressed & (KEY.act | KEY.alt)) {
      b.rest = RULES.rest;
      events.push({ kind: pressed & KEY.act ? 'act' : 'alt', who, x: b.x, y: b.y });
    }
  });
  return events;
}
