import { DEPART, EVENEMENTS, ACCIDENTS, ECHOS, BUTS, DETAILS } from './contenu';
import type { Accident, But, Etat, Evenement, Grandeur, Issue } from './contenu';

/** Un événement tel qu'il tombe dans une partie. ordre[forme][0] est ce qui arrive sans le voyageur. */
export type Tire = Evenement & { ordre: number[][]; lieu: string };
export interface Partie { seed: number; debut: number; fin: number; acc: AccidentDate[]; buts: But[]; frise: (Tire | AccidentDate)[] }
export type AccidentDate = Accident & { an: number };
/** Les événements changés par le voyageur : f la forme, c l'issue choisie. */
export type Choix = Record<string, { f: number; c: number }>;
/** Un moment de l'Histoire, avec l'état du monde avant (av) et après (ap). */
export interface Pas {
  id: string; an: number; f: { nom: string; recit: string }; c: number | null; fi: number | null; lieu: string | null;
  acc: boolean; echo: boolean; dit: string; txt: string; detail: string; mod: string; acte: string; av: Etat; ap: Etat;
}

const rng = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const melanger = <T>(r: () => number, l: T[]): T[] => {
  l = [...l];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
};
const add = (s: Etat, d: Partial<Etat>) => {
  for (const k in d) s[k as Grandeur] = Math.max(0, Math.min(10, s[k as Grandeur] + d[k as Grandeur]!));
};
const ok = (s: Etat, c?: Partial<Record<Grandeur, [number, number]>>) => !c || Object.entries(c).every(([k, [a, b]]) => s[k as Grandeur] >= a && s[k as Grandeur] <= b);
// Probabilité d'une carte, de 0 à 100, dans un état du monde donné
export const chance = (b: But, s: Etat) => {
  let x = 0;
  for (const k in b.v) {
    const v = b.v[k as Grandeur]!, n = s[k as Grandeur];
    x += v > 0 ? (v * n) / 10 : -v * (1 - n / 10);
  }
  x = Math.max(0, Math.min(1, (x - 0.37) / 0.47));
  return 100 * x;
};
export function partie(seed: number): Partie {
  const r = rng(seed * 7919);
  const debut = 1800,
    fin = 2100;
  // 11 événements sur 17, répartis sur les trois siècles. ordre[forme][0] est ce qui arrive sans le voyageur
  const tires = [
    [0, 3, 2],
    [3, 6, 2],
    [6, 9, 2],
    [9, 12, 2],
    [12, 17, 3],
  ].flatMap(([a, b, n]) => melanger(r, EVENEMENTS.slice(a, b)).slice(0, n));
  const evs: Tire[] = tires.map((e) => ({
    ...e,
    an: e.an + (e.an < 1810 ? 0 : (Math.floor(r() * 9) - 4) * +(e.id !== 'robots')),
    lieu: '',
    ordre: e.formes.map(() => melanger(r, [0, 1, 2])),
  }));
  // La ville a douze emplacements, au nom des douze premiers événements : les événements du futur prennent les places libres
  const places = EVENEMENTS.slice(0, 12).map((e) => e.id),
    vides = places.filter((i) => !evs.some((e) => e.id === i));
  for (const e of evs) e.lieu = places.includes(e.id) ? e.id : vides.shift()!;
  const pris = new Set(evs.map((e) => e.an)),
    acc = melanger(r, ACCIDENTS)
      .slice(0, 2)
      .map((x) => {
        let an: number;
        do an = debut + 8 + Math.floor(r() * (fin - debut - 14));
        while ([-3, -2, -1, 0, 1, 2, 3].some((d) => pris.has(an + d)));
        pris.add(an);
        return { ...x, an };
      });
  const buts: But[] = [];
  for (const b of melanger(r, BUTS))
    if (buts.length < 3 && !(b.id === 'regne' && buts.some((x) => x.id === 'libre')) && !(b.id === 'libre' && buts.some((x) => x.id === 'regne')))
      buts.push(b);
  return { seed, debut, fin, acc, buts, frise: [...evs, ...acc].filter((e) => e.an < fin - 3).sort((x, y) => x.an - y.an) };
}
// Déroule toute l'Histoire. choix[id] = {f: forme, c: issue} pour les événements modifiés par le voyageur ; le reste suit son cours
export function derouler(p: Partie, choix: Choix) {
  const s = { ...DEPART },
    pas: Pas[] = [],
    actes = new Set<string>(),
    echo: { e: (typeof ECHOS)[number]; an: number }[] = [];
  const noter = (id: string, an: number, nom: string, r: Issue, x: { recit?: string; c?: number; fi?: number; lieu?: string; acc?: boolean; echo?: boolean }) => {
    const av = { ...s };
    add(s, r.eff);
    pas.push({
      id,
      an,
      f: { nom, recit: x.recit ?? r.recit ?? '' },
      c: x.c ?? null,
      fi: x.fi ?? null,
      lieu: x.lieu ?? null,
      acc: !!x.acc,
      echo: !!x.echo,
      dit: r.dit,
      txt: r.suite,
      detail: DETAILS[r.acte],
      mod: r.mod,
      acte: r.acte,
      av,
      ap: { ...s },
    });
    actes.add(r.acte);
    if (!x.echo) for (const e of ECHOS) if (e.si.includes(r.acte) && e.si.every((a) => actes.has(a))) echo.push({ e, an: an + 2 });
  };
  const vider = (an: number) => {
    while (echo.length && echo[0].an <= an) {
      const { e, an: a } = echo.shift()!;
      noter('echo-' + ECHOS.indexOf(e), a, e.nom, e.r, { echo: true, acc: true });
    }
  };
  for (const e of p.frise) {
    vider(e.an - 1);
    if ('effet' in e) {
      noter(e.id, e.an, e.nom, e.effet(s), { acc: true });
      continue;
    }
    const fi = e.formes.findIndex((f) => ok(s, f.si) && !f.sauf?.some((a) => actes.has(a))),
      f = e.formes[fi],
      c = choix[e.id]?.f === fi ? choix[e.id].c : e.ordre[fi][0];
    noter(e.id, e.an, f.nom, f.choix[c], { c, fi, recit: f.recit, lieu: e.lieu });
  }
  vider(9999);
  return { pas, fin: { ...s } };
}
export const moyenne = (p: Partie, s: Etat) => p.buts.reduce((n, b) => n + chance(b, s), 0) / p.buts.length;
// Meilleure suite de n modifications, trouvée une par une
export function ameliorer(p: Partie, n: number) {
  let ch: Choix = {},
    m = moyenne(p, derouler(p, ch).fin);
  const suite = [m];
  for (let k = 0; k < n; k++) {
    let best: { v: number; h: Choix } | null = null;
    for (const x of derouler(p, ch).pas)
      if (x.fi !== null && x.an >= p.debut)
        for (let c = 0; c < 3; c++)
          if (c !== x.c) {
            const h = { ...ch, [x.id]: { f: x.fi, c } },
              v = moyenne(p, derouler(p, h).fin);
            if (!best || v > best.v) best = { v, h };
          }
    if (best && best.v > m) {
      m = best.v;
      ch = best.h;
    }
    suite.push(m);
  }
  return { suite, ch };
}
// Une bonne partie commence loin de la doctrine et peut s'en approcher en trois modifications
export const bonne = (p: Partie) => {
  const { suite: q } = ameliorer(p, 3);
  return q[0] <= 55 && q[1] <= 88 && q[3] >= 78;
};
