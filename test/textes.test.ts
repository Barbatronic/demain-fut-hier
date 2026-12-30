import { expect, it } from 'vitest';
import { ACCIDENTS, BUTS, ECHOS, EVENEMENTS } from '../src/regles/contenu';
import type { Issue } from '../src/regles/contenu';

/** Les règles d'écriture d'Adrien, vérifiées sur chaque texte. Un échec nomme le texte fautif. */
const TICS = /comme si|non pas|pas seulement|plus qu'un|n'est autre|au-delà de|véritable symbole|tisser|danse|murmur|à jamais|le temps d'un|et si |plus jamais comme|témoin silencieux|—|;/i;
// Le texte doit nommer ce que l'effet caché modifie.
const MOTS: Record<string, RegExp> = {charbon:/charbon|chaudi|usine|mine|vapeur|combustible/i,ciel:/ballon|vol|aéri|nacelle|cerf-volant|fusée|Lune|port|suspend|passerelle|pilote|atterri|branches|maisons|quartier|décoll|soulèv|en l'air|ciel|nuage/i,nature:/arbre|forêt|parc|bois|champ|pré|prairie|verger|colline|campagne|plante|herbe|jardin|troupeau|vallée|graine|terres|marais|végétation|éléphant|pâtur|cerf|étang|désert|oies/i,empire:/Empereur|État|gouverne|palais|pouvoir|impérial|police|armée|soldat|élections|trône|ministre|colonel|général|comité|chef|maire|démission/i,savoir:/école|ingénieu|savan|appren|étud|recherch|chimist|physicien|laboratoire|université|instruit|invent|élève|cours|former|formé|techni|plans|biblioth|journaux|calcul|professeur|mécanicien|savoir|métaux|automate|rapports|répar|comprendre|perfection|horlog|diplôme|théorie|leçon/i};

/** Chaque issue, avec tout ce que le joueur lit sur sa carte. */
const issues: { r: Issue; lu: string }[] = [
  ...EVENEMENTS.flatMap((e) => e.formes.flatMap((f) => f.choix.map((r) => ({ r, lu: `${f.recit} ${r.dit} ${r.suite}` })))),
  ...ACCIDENTS.flatMap((a) => [a.haut, a.bas].map((r) => ({ r, lu: `${r.recit} ${r.suite}` }))),
  ...ECHOS.map((r) => ({ r, lu: `${r.recit} ${r.suite}` })),
];
const recits = issues.map(({ r }): [string, string] => [r.acte, r.detail]);
const actes = issues.map(({ r }) => r.acte);
const phrases: [string, string][] = [
  ...EVENEMENTS.flatMap((e) => e.formes.map((f): [string, string] => [f.nom, f.recit])),
  ...issues.flatMap(({ r }) => [r.dit, r.recit, r.suite].filter(Boolean).map((t): [string, string] => [r.acte, t!])),
  ...BUTS.flatMap((b) => [b.article, b.texte, ...b.fin].map((t): [string, string] => [b.nom, t])),
];
const mots = (t: string) => t.split(/\s+/).filter((m) => /[\p{L}\d]/u.test(m)).length;

it('chaque texte est bien ponctué, court et sans tournure toute faite', () => {
  expect(phrases.filter(([, t]) => !/[.?!]( »)?$/.test(t))).toEqual([]);
  expect(phrases.filter(([, t]) => / {2}| [.,]/.test(t))).toEqual([]);
  expect([...phrases, ...recits].filter(([, t]) => TICS.test(t))).toEqual([]);
  expect(phrases.filter(([, t]) => t.split(/(?<=[.?!]) /).some((p) => mots(p) > 27))).toEqual([]);
});

it('une carte tient en 35 mots, un acte en 28 lettres, un récit long en 65 mots', () => {
  expect(issues.filter((i) => mots(i.lu) > 35).map((i) => i.r.acte)).toEqual([]);
  expect(actes.filter((a) => a.length > 28)).toEqual([]);
  expect(recits.filter(([, t]) => mots(t) > 65).map(([a]) => a)).toEqual([]);
});

it('chaque acte est unique, a son récit long, et les contrecoups citent de vrais actes', () => {
  expect(new Set(actes).size).toBe(actes.length);
  expect(recits.filter(([, t]) => !t)).toEqual([]);
  const ids = issues.map(({ r }) => r.id), cites = EVENEMENTS.flatMap((e) => e.formes.flatMap((f) => [...(f.apres ?? []), ...(f.sauf ?? [])]));
  expect(new Set(ids).size).toBe(ids.length);
  expect([...ECHOS.flatMap((e) => e.si), ...cites].filter((a) => !ids.includes(a))).toEqual([]);
});

it('le texte laisse deviner ce que l\'issue change', () => {
  const muets = issues.filter(({ r, lu }) => {
    const fort = Math.max(...Object.values(r.eff).map(Math.abs));
    return !Object.entries(r.eff).some(([k, v]) => Math.abs(v) === fort && MOTS[k].test(lu));
  });
  expect(muets.map(({ r }) => r.acte)).toEqual([]);
});
