/** Les textes et les événements sont dans contenu.json. Ce fichier dit comment ils sont rangés et les donne au jeu. */
import contenu from './contenu.json';

export type Grandeur = 'charbon' | 'ciel' | 'nature' | 'empire' | 'savoir';
/** Grandeurs cachées, de 0 à 10. */
export type Etat = Record<Grandeur, number>;
/** Ce qui arrive : effets cachés, modèle 3D et image, suite, acte écrit sur la frise, récit long. */
export interface Issue { id: string; dit: string; eff: Partial<Etat>; mod: string; suite: string; acte: string; detail: string; recit?: string }
/** La première forme dont les conditions sont remplies a lieu : si (grandeurs), sauf et apres (identifiants d'issues déjà arrivées). */
export interface Forme { nom: string; recit: string; choix: Issue[]; si?: Partial<Record<Grandeur, [number, number]>>; sauf?: string[]; apres?: string[] }
export interface Evenement { id: string; an: number; timeline?: string; formes: Forme[] }
/** Une histoire en trois étapes, où chaque étape dépend de la précédente. */
export interface Timeline { id: string; nom: string; resume: string; etapes: string[] }
/** Un accident tourne autrement selon qu'une grandeur atteint ou non le seuil. */
export interface Accident { id: string; nom: string; cle: Grandeur; seuil: number; haut: Issue; bas: Issue }
/** Contrecoup : quand toutes les issues de « si » ont eu lieu, il arrive deux ans après la dernière. */
export interface Echo extends Issue { si: string[]; nom: string; recit: string }
/** Une carte de doctrine. Un poids négatif veut dire « le moins possible ». Jamais tirée avec celles de « contre ». */
export interface But { id: string; num: string; nom: string; v: Partial<Etat>; contre?: string[]; article: string; texte: string; fin: string[] }
export interface Reglages {
  /** Groupes d'événements de base : [du rang, au rang, nombre tiré]. */
  base: [number, number, number][];
  timelines: number;
  accidents: number;
  /** Entre ces deux seuils, une carte passe de 0 à 100 %. */
  bas: number;
  haut: number;
  /** Une partie est proposée si ses moyennes respectent ces limites : au départ, après un bon changement, après trois. */
  bonne: { depart: number; un: number; trois: number };
}
interface Contenu {
  depart: Etat; reglages: Reglages; timelines: Timeline[]; evenements: Evenement[]; accidents: Accident[]; echos: Echo[]; buts: But[];
  chapitres: [number, string][]; mission: { accueil: string; tirage: string; suite: string; verdicts: [number, string][] };
}
const K = contenu as unknown as Contenu;

export const DEPART = K.depart;
export const REGLAGES = K.reglages;
export const TIMELINES = K.timelines;
export const EVENEMENTS = K.evenements;
export const ACCIDENTS = K.accidents;
export const ECHOS = K.echos;
export const BUTS = K.buts;
export const CHAPITRES = K.chapitres;
export const MISSION = {
  accueil: (p: { fin: number }) => K.mission.accueil.replace('{fin}', String(p.fin)),
  tirage: K.mission.tirage,
  suite: () => K.mission.suite,
  verdicts: K.mission.verdicts,
};
