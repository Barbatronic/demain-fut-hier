import { SaveStore } from '@shared/save';

/** Ce que ce navigateur retient. Augmenter `version` et remplir `migrate` si la forme change. */
export interface Saved {
  sound: boolean;
  /** Meilleur score par partie et niveau, par exemple « 50/normal ». */
  records: Record<string, number>;
}

const store = new SaveStore<Saved>({ game: 'demain-fut-hier', version: 1, defaults: () => ({ sound: true, records: {} }) });

export const settings = {
  data: store.defaults(),
  async load() {
    this.data = await store.load();
  },
  change(part: Partial<Saved>) {
    Object.assign(this.data, part);
    void store.save(this.data);
  },
};
