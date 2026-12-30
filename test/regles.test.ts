import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACCIDENTS, BUTS, DEPART, ECHOS, EVENEMENTS } from '../src/regles/contenu';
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
        "vole",
        "libre",
        "genie",
      ]
    `);
    expect(suite(50).pas.map((x) => `${x.an} ${x.acte}`)).toMatchInlineSnapshot(`
      [
        "1805 Découverte du minerai léger",
        "1836 Taxe sur les ballons",
        "1856 Premier automate",
        "1881 Forêt sur les toits",
        "1896 Université détruite",
        "1898 École des automates",
        "1913 Port militaire",
        "1915 Descente du port",
        "1959 Guerre gagnée",
        "1982 Maisons dans le lierre",
        "2024 Armée en ville",
        "2036 Ministres sur la Lune",
        "2066 Fin du charbon",
        "2083 Ballons détruits",
        "2091 Marais sauvé",
      ]
    `);
  });

  it('a trois cartes différentes, jamais les deux doctrines contraires', () => {
    for (const n of seeds) {
      const ids = partie(n).buts.map((b) => b.id);
      expect(new Set(ids).size).toBe(3);
      expect(ids.includes('regne') && ids.includes('libre')).toBe(false);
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
  const extremes = [0, 10].map((v) => ({ ...DEPART, charbon: v, ciel: v, nature: v, empire: v, savoir: v }));
  const mods = [
    ...EVENEMENTS.flatMap((e) => e.formes.flatMap((f) => f.choix.map((c) => c.mod))),
    ...ACCIDENTS.flatMap((a) => extremes.map((s) => a.effet(s).mod)),
    ...ECHOS.map((e) => e.r.mod),
    ...BUTS.map((b) => b.id),
  ];
  expect([...new Set(mods)].filter((m) => !existsSync(`public/cartes/${m}.svg`))).toEqual([]);
});
