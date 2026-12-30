import { ACCIDENTS, BUTS, DEPART, ECHOS, EVENEMENTS, REGLAGES, TIMELINES } from './contenu';
import type { Accident, But, Echo, Etat, Evenement, Grandeur, Issue } from './contenu';

/** Un événement tel qu'il tombe dans une partie. ordre[forme][0] est ce qui arrive sans le voyageur. */
export type Tire = Evenement & { ordre: number[][]; lieu: string };
export interface Partie { seed: number; debut: number; fin: number; acc: AccidentDate[]; buts: But[]; timelines: string[]; frise: (Tire | AccidentDate)[] }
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
// Près de 0 ou de 10, un effet est amorti au lieu d'être perdu : chaque acte continue de compter
const add = (s: Etat, d: Partial<Etat>) => {
  for (const k of Object.keys(d) as Grandeur[]) {
    const place = d[k]! > 0 ? 10 - s[k] : s[k];
    s[k] += d[k]! * Math.min(1, place / 4);
  }
};
const ok = (s: Etat, c?: Partial<Record<Grandeur, [number, number]>>) =>
  !c || Object.entries(c).every(([k, [a, b]]) => {
    const v = Math.round(s[k as Grandeur]);
    return v >= a && v <= b;
  });
// Probabilité d'une carte, de 0 à 100, dans un état du monde donné
export const chance = (b: But, s: Etat) => {
  let x = 0;
  for (const k in b.v) {
    const v = b.v[k as Grandeur]!, n = s[k as Grandeur];
    x += v > 0 ? (v * n) / 10 : -v * (1 - n / 10);
  }
  x = (x - REGLAGES.bas) / (REGLAGES.haut - REGLAGES.bas);
  // Les bords sont adoucis, pour qu'une carte ne reste pas bloquée à 0 ou à 100
  const m = 0.05;
  if (x < m) x = m * Math.exp((x - m) / m);
  else if (x > 1 - m) x = 1 - m * Math.exp((1 - m - x) / m);
  return 100 * x;
};
const BASE = EVENEMENTS.filter((e) => !e.timeline);
export function partie(seed: number): Partie {
  const r = rng(seed * 7919),
    debut = 1800,
    fin = 2100;
  // Des événements de base répartis sur les trois siècles, et une histoire en trois étapes. ordre[forme][0] est ce qui arrive sans le voyageur
  const tires = REGLAGES.base.flatMap(([a, b, n]) => melanger(r, BASE.slice(a, b)).slice(0, n)),
    tl = melanger(r, TIMELINES).slice(0, REGLAGES.timelines);
  const evs: Tire[] = tires.map((e) => ({
    ...e,
    an: e.an + (e.an < 1810 ? 0 : (Math.floor(r() * 9) - 4) * +(e.id !== 'robots')),
    lieu: '',
    ordre: [],
  }));
  const pris = evs.map((e) => e.an),
    loin = (an: number) => pris.every((x) => Math.abs(x - an) >= 4);
  for (const id of tl.flatMap((t) => t.etapes)) {
    // L'année libre la plus proche de celle qui était prévue
    const e = EVENEMENTS.find((e) => e.id === id)!,
      prevu = e.an + Math.floor(r() * 9) - 4;
    let an = prevu;
    for (let d = 1; !loin(an); d++) an = prevu + (d % 2 ? 1 : -1) * Math.ceil(d / 2);
    pris.push(an);
    evs.push({ ...e, an, lieu: '', ordre: [] });
  }
  for (const e of evs) e.ordre = e.formes.map(() => melanger(r, [0, 1, 2]));
  // Une étape de timeline prend dans la ville la place d'un événement non tiré
  const vides = BASE.map((e) => e.id).filter((i) => !evs.some((e) => e.id === i));
  for (const e of evs) e.lieu = e.timeline ? vides.shift()! : e.id;
  const acc = melanger(r, ACCIDENTS)
    .slice(0, REGLAGES.accidents)
    .map((x) => {
      let an: number;
      do an = debut + 8 + Math.floor(r() * (fin - debut - 14));
      while (!loin(an));
      pris.push(an);
      return { ...x, an };
    });
  const buts: But[] = [];
  for (const b of melanger(r, BUTS)) if (buts.length < 3 && !buts.some((x) => b.contre?.includes(x.id) || x.contre?.includes(b.id))) buts.push(b);
  return { seed, debut, fin, acc, buts, timelines: tl.map((t) => t.id), frise: [...evs, ...acc].filter((e) => e.an < fin - 3).sort((x, y) => x.an - y.an) };
}
// Déroule toute l'Histoire. choix[id] = {f: forme, c: issue} pour les événements modifiés par le voyageur ; le reste suit son cours
export function derouler(p: Partie, choix: Choix) {
  const s = { ...DEPART },
    pas: Pas[] = [],
    faits = new Set<string>(),
    echo: { e: Echo; an: number }[] = [];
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
      detail: r.detail,
      mod: r.mod,
      acte: r.acte,
      av,
      ap: { ...s },
    });
    faits.add(r.id);
    if (!x.echo)
      for (const e of ECHOS)
        if (e.si.includes(r.id) && e.si.every((a) => faits.has(a))) echo.push({ e, an: Math.max(an + 2, (echo.at(-1)?.an ?? 0) + 1) });
  };
  const vider = (an: number) => {
    while (echo.length && echo[0].an <= an) {
      const { e, an: a } = echo.shift()!;
      noter(e.id, a, e.nom, e, { echo: true, acc: true });
    }
  };
  for (const e of p.frise) {
    vider(e.an - 1);
    if ('cle' in e) {
      noter(e.id, e.an, e.nom, Math.round(s[e.cle]) >= e.seuil ? e.haut : e.bas, { acc: true });
      continue;
    }
    const fi = e.formes.findIndex((f) => ok(s, f.si) && !f.sauf?.some((a) => faits.has(a)) && (!f.apres || f.apres.some((a) => faits.has(a)))),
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
  const { suite: q } = ameliorer(p, 3),
    b = REGLAGES.bonne;
  return q[0] <= b.depart && q[1] <= b.un && q[3] >= b.trois;
};
