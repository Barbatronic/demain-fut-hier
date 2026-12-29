import { ALL_KEYS, GameEvent, World } from '../world';

/** À augmenter dès qu'un message change de forme : deux versions différentes ne se comprennent pas. */
export const PROTOCOL = 1;

export type FromHost =
  | { kind: 'accueil'; protocol: number }
  | { kind: 'complet' }
  /** `ack` : le dernier battement de tes commandes déjà joué. */
  | { kind: 'etat'; world: World; events: GameEvent[]; ack: number };

export type FromGuest =
  | { kind: 'bonjour'; protocol: number }
  | { kind: 'touches'; seq: number; keys: number };

/** Un message vient d'un autre ordinateur : on n'y prend que ce qu'on attend. */
export const readKeys = (raw: unknown) => (typeof raw === 'number' ? raw & ALL_KEYS : 0);
