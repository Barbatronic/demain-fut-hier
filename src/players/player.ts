import type { World } from '../world';

/** Quelqu'un qui joue : au clavier, à distance, ou un robot. */
export interface Player {
  /** Ses commandes pour ce battement. */
  keys(world: World, me: number): number;
}
