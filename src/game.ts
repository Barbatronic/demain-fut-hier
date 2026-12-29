import { clock } from './clock';
import type { Player } from './players/player';
import { GameEvent, World, newWorld, step } from './world';

/** Quelqu'un qui regarde la partie : l'écran d'ici, ou celui de l'ami. */
export interface Audience {
  state(world: World, events: GameEvent[]): void;
}

/** La partie : elle relie des joueurs à des spectateurs. En ligne, elle tourne chez celui qui invite. */
export class Game {
  readonly world: World;
  paused = false;

  constructor(private players: Player[], private audiences: Audience[]) {
    this.world = newWorld(players.length);
    clock.beats.add(this.beat);
  }

  stop() {
    clock.beats.delete(this.beat);
  }

  private beat = () => {
    if (this.paused) return;
    const events = step(this.world, this.players.map((p, i) => p.keys(this.world, i)));
    for (const a of this.audiences) a.state(this.world, events);
  };
}
