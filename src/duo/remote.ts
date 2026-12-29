import type { Audience } from '../game';
import type { Player } from '../players/player';
import type { GameEvent, World } from '../world';
import type { Wire } from './link';
import { FromGuest, FromHost, readKeys } from './messages';

/** Au-delà, les commandes en retard sont oubliées plutôt que rejouées trop tard. */
const MOST_WAITING = 5;

/** Chez l'hôte : l'ami, vu à la fois comme un joueur et comme un spectateur. */
export class Remote implements Player, Audience {
  private waiting: { seq: number; keys: number }[] = [];
  private last = { seq: 0, keys: 0 };
  private events: GameEvent[] = [];

  constructor(private wire: Wire) {}

  receive(message: FromGuest) {
    if (message?.kind !== 'touches') return;
    this.waiting.push({ seq: Number(message.seq) || 0, keys: readKeys(message.keys) });
    if (this.waiting.length > MOST_WAITING) this.waiting.shift();
  }

  keys() {
    this.last = this.waiting.shift() ?? this.last;
    return this.last.keys;
  }

  state(world: World, events: GameEvent[]) {
    this.events.push(...events);
    if (world.tick % 2) return;
    this.wire.send({ kind: 'etat', world, events: this.events, ack: this.last.seq } satisfies FromHost);
    this.events = [];
  }
}
