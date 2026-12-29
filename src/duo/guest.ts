import { clock } from '../clock';
import type { Audience } from '../game';
import type { Player } from '../players/player';
import { World, step } from '../world';
import type { Wire } from './link';
import type { FromGuest, FromHost } from './messages';

/**
 * Chez l'invité. L'hôte arbitre ; ici, on joue tout de suite ses propres commandes sans attendre
 * sa réponse, puis on recale la partie à chaque état reçu.
 */
export class Guest {
  private seq = 0;
  /** Commandes envoyées, pas encore jouées par l'hôte. */
  private pending: { seq: number; keys: number }[] = [];
  private world: World | null = null;

  constructor(private wire: Wire, private screen: Audience, private me: Player) {
    clock.beats.add(this.beat);
  }

  stop() {
    clock.beats.delete(this.beat);
  }

  receive(message: FromHost) {
    if (message?.kind !== 'etat') return;
    this.world = message.world;
    this.pending = this.pending.filter((p) => p.seq > message.ack);
    for (const { keys } of this.pending) this.guess(keys);
    this.screen.state(this.world, message.events);
  }

  private beat = () => {
    if (!this.world) return;
    const keys = this.me.keys(this.world, 1);
    this.wire.send({ kind: 'touches', seq: ++this.seq, keys } satisfies FromGuest);
    this.pending.push({ seq: this.seq, keys });
    if (this.pending.length > 40) this.pending.shift();
    this.guess(keys);
  };

  /** Ce qui arrive ici n'est que supposé : seuls les événements de l'hôte se voient et s'entendent. */
  private guess(keys: number) {
    step(this.world!, [this.world!.bodies[0].keys, keys]);
  }
}
