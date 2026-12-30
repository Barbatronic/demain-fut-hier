import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACCIDENTS, BUTS, ECHOS, EVENEMENTS, TIMELINES } from '../src/regles/contenu';
import { ameliorer, bonne, chance, derouler, moyenne, partie } from '../src/regles/sim';
import type { Choix } from '../src/regles/sim';

const suite = (seed: number, choix: Choix = {}) => derouler(partie(seed), choix);
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);

describe('une partie', () => {
  it('se rejoue à l\'identique avec le même numéro', () => {
    for (const n of [1, 50, 99999]) {
      expect(partie(n).buts).toEqual(partie(n).buts);
      expect(suite(n)).toEqual(suite(n));
    }
    expect(suite(50)).not.toEqual(suite(51));
  });

  it('ne change pas de contenu sans qu\'on le veuille', () => {
    // Si ce test casse, les numéros de partie déjà partagés ne donnent plus la même histoire.
    expect(partie(50).buts.map((b) => b.id)).toMatchInlineSnapshot(`
      [
        "nuages",
        "usine",
        "regne",
      ]
    `);
    expect(suite(50).pas.map((x) => `${x.an} ${x.acte}`)).toMatchInlineSnapshot(`
      [
        "1811 Fouilles sous la ville",
        "1842 Victoire du ballon",
        "1850 Premier automate",
        "1878 Rues soulevées",
        "1882 Fin du dernier bois",
        "1916 Port militaire",
        "1960 Guerre perdue",
        "1973 Machine du général",
        "1977 Arrachage du lierre",
        "2016 Ville aux canards",
        "2063 Passage au vent",
        "2080 Usines noyées",
        "2088 Métal du ciel",
      ]
    `);
  });

  it('a trois cartes différentes, jamais les deux doctrines contraires', () => {
    for (const n of seeds) {
      const ids = partie(n).buts.map((b) => b.id);
      expect(new Set(ids).size).toBe(3);
      for (const b of partie(n).buts) expect(b.contre?.some((c) => ids.includes(c)) ?? false).toBe(false);
    }
  });

  it('se déroule dans l\'ordre des années, dans les bornes', () => {
    for (let n = 1; n <= 400; n++) {
      const ans = suite(n).pas.map((x) => x.an);
      expect(ans).toEqual([...new Set(ans)].sort((a, b) => a - b));
      expect(ans[0]).toBeGreaterThanOrEqual(1800);
      expect(ans[ans.length - 1]).toBeLessThanOrEqual(2100);
    }
  });
});

describe('une timeline', () => {
  it('a ses trois étapes dans chaque partie, à trois places libres de la ville', () => {
    for (const n of seeds) {
      const p = partie(n), etapes = TIMELINES.find((t) => t.id === p.timelines[0])!.etapes;
      expect(p.frise.filter((e) => 'timeline' in e).map((e) => e.id)).toEqual(etapes);
      const lieux = p.frise.flatMap((e) => ('lieu' in e ? [e.lieu] : []));
      expect(new Set(lieux).size).toBe(lieux.length);
      for (const l of lieux) expect(EVENEMENTS.find((e) => e.id === l && !e.timeline)).toBeDefined();
    }
  });

  it('suit ce qui s\'est passé à l\'étape précédente', () => {
    const n = seeds.find((n) => partie(n).timelines[0] === 'tubes')!;
    const deuxieme = [0, 1, 2].map((c) => suite(n, { tube1: { f: 0, c } }).pas.find((x) => x.id === 'tube2')!.fi);
    expect(deuxieme).toEqual([0, 1, 2]);
  });
});

describe('changer le passé', () => {
  it('ne touche pas à ce qui précède, et change la suite', () => {
    const avant = suite(50).pas, x = avant.filter((y) => y.fi !== null)[4];
    const apres = suite(50, { [x.id]: { f: x.fi!, c: (x.c! + 1) % 3 } }).pas;
    const i = avant.indexOf(x);
    expect(apres.slice(0, i)).toEqual(avant.slice(0, i));
    expect(apres[i].acte).not.toBe(x.acte);
  });

  it('garde chaque grandeur entre 0 et 10, et chaque chance entre 0 et 100', () => {
    for (const n of seeds) for (const x of suite(n).pas) {
      for (const v of Object.values(x.ap)) expect(v >= 0 && v <= 10).toBe(true);
      for (const b of BUTS) expect(chance(b, x.ap) >= 0 && chance(b, x.ap) <= 100).toBe(true);
    }
  });

  it('laisse une vraie marge aux bonnes parties', () => {
    const bonnes = seeds.filter((n) => bonne(partie(n)));
    expect(bonnes.length).toBeGreaterThan(10);
    for (const n of bonnes) {
      const p = partie(n), { suite: s, ch } = ameliorer(p, 3);
      expect(s[0]).toBeLessThanOrEqual(55);
      expect(moyenne(p, derouler(p, ch).fin)).toBeGreaterThanOrEqual(78);
    }
  });
});

it('chaque événement a son image', () => {
  const mods = [
    ...EVENEMENTS.flatMap((e) => e.formes.flatMap((f) => f.choix.map((c) => c.mod))),
    ...ACCIDENTS.flatMap((a) => [a.haut.mod, a.bas.mod]),
    ...ECHOS.map((e) => e.mod),
    ...BUTS.map((b) => b.id),
  ];
  expect([...new Set(mods)].filter((m) => !existsSync(`public/cartes/${m}.svg`))).toEqual([]);
});
