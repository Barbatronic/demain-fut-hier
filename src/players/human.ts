import { Scheme, read } from '../input';
import type { Player } from './player';

/** Un joueur devant cet écran. */
export class Human implements Player {
  constructor(private scheme: Scheme) {}

  keys() {
    return read(this.scheme);
  }
}
