/** Le déroulé d'une partie : accueil, première lecture, retours dans le passé, bilans, menu, et la boucle d'image. */
import { sound, toggleSound } from './audio';
import { accueillir, cartes, fermerCarte, lame, majCartes, NEUFS, ouvrirEvenement, ranger, tarot } from './cartes';
import { anciennes, F, frise, tete, X } from './frise';
import { journal } from './journal';
import { $, borne, calme, doux, mel, pluriel } from './outils';
import { CHAPITRES, DEPART, EVENEMENTS, MISSION } from './regles/contenu';
import type { Etat, Grandeur } from './regles/contenu';
import { bonne, chance, derouler, partie } from './regles/sim';
import type { Choix, Partie, Pas, Tire } from './regles/sim';
import { settings } from './settings';
import { dessiner, poser } from './ville/ville';
import './ville/futur';
import './ville/timelines';

const GR = Object.keys(DEPART) as Grandeur[];
const boite = (id: string) => $<HTMLDialogElement>(id);
// Une modification consomme une charge de la machine. chg : modifications possibles à chaque voyage. temps : secondes, à partir du premier retour
export const NIVEAUX = {
  facile: { nom: 'Facile', retours: 8, chg: 1, temps: 480, dit: '8 voyages, 8 minutes' },
  normal: { nom: 'Normal', retours: 3, chg: 1, temps: 300, dit: '3 voyages, 5 minutes' },
  difficile: { nom: 'Difficile', retours: 1, chg: 2, temps: 180, dit: '1 voyage, 2 changements, 3 minutes' },
};
// phase : accueil, histoire (première lecture, sans aucune décision), rejeu (l'Histoire se réécrit), retour (on choisit quoi changer), bilan, fin, revue (à la fin, on revoit l'histoire sans pouvoir y toucher)
type Phase = 'accueil' | 'histoire' | 'rejeu' | 'retour' | 'bilan' | 'fin' | 'revue';
export type Niveau = keyof typeof NIVEAUX;

// Ce que les cartes, la frise et la ville lisent. Seul ce fichier y écrit.
export let p: Partie,
  phase: Phase = 'accueil',
  courant: { pas: Pas[]; fin: Etat },
  /** Les événements changés par le voyageur. */
  alt: Record<string, true> = {},
  /** Les années où l'Histoire a bifurqué. */
  branches: number[] = [],
  /** L'année affichée, et la dernière année lue. */
  t = 1800,
  lu = 1800,
  /** Les cinq grandeurs telles que la ville les montre : elles rejoignent doucement l'état réel. */
  affiche: Etat;

let niveau: Niveau = 'normal',
  choix: Choix = {},
  vecus = new Set<string>(),
  reste = 0,
  retours = 0,
  chg = 0,
  meilleur = 0,
  moyMax = 0,
  moyAvant: number | null = null,
  avantC: number[] = [],
  chap = -1,
  voyage: { de: number; a: number; k: number; duree: number; puis: () => void } | null = null,
  finAnnonce = 0,
  ouvert = '';
export const visibles = () => courant.pas.filter((x) => x.an >= p.debut && x.an <= lu);
/** L'histoire avance toute seule, sans décision. */
const seule = () => phase === 'histoire' || phase === 'revue';
export const libre = () => phase === 'retour';
const tire = (id: string) => p.frise.find((e) => e.id === id) as Tire;
const images = new Map<string, HTMLImageElement>();
const recalculer = () => {
  courant = derouler(p, choix);
  for (const x of courant.pas) {
    x.mod = NEUFS[x.id + x.fi + x.c] || x.mod;
    // L'histoire défile vite : ses images arrivent avant elle
    if (!images.has(x.mod)) {
      const i = new Image();
      i.src = `cartes/${x.mod}.svg`;
      images.set(x.mod, i);
    }
  }
  alt = {};
  for (const x of courant.pas) if (choix[x.id]?.f === x.fi && x.c !== tire(x.id).ordre[x.fi!][0]) alt[x.id] = true;
  poser();
};
// L'effet d'un événement se fait sentir en deux ans
function etat(an: number) {
  const s = { ...DEPART };
  for (const x of courant.pas) {
    if (x.an > an) break;
    const k = an >= p.fin ? 1 : doux((an - x.an) / 2);
    for (const g of GR) s[g] = mel(x.av[g], x.ap[g], k);
  }
  return s;
}
export const chances = () => {
  const s = etat(t);
  return p.buts.map((b) => Math.round(chance(b, s)));
};

export const ici = () =>
  visibles()
    .filter((x) => !x.acc)
    .find((x) => Math.abs(x.an - t) < 0.5);
export function maj() {
  tete();
  majCartes();
  $('droits').parentElement!.hidden = $('tarots').hidden = phase === 'accueil';
  const n = retours * NIVEAUX[niveau].chg + chg;
  $('droits').textContent = seule() ? 'Lecture' : `Énergie : ${pluriel(n, 'charge')}`;
}
const chrono = () => {
  const s = Math.max(0, Math.ceil(reste));
  $('temps').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  $('temps').className = s <= 30 ? 'court' : '';
};
function annoncer(m: string) {
  $('annonce').textContent = m;
  $('annonce').style.opacity = '1';
  finAnnonce = performance.now() + 1500;
}

// Déroulé. La première lecture avance seule, plus ou moins vite selon la longueur du texte, avec Suivant, Pause et Passer
const lecture = (x: Pas) => 0.7 + 0.06 * `${x.f.recit} ${x.dit} ${x.txt}`.split(' ').length;
let auto = 0,
  pause = false;
function voyager(an: number, duree: number, puis: () => void) {
  if (calme || an <= t) {
    t = an;
    voyage = null;
    maj();
    puis();
    return;
  }
  voyage = { de: t, a: an, k: 0, duree, puis };
}
// Les trois cartes sont face cachée. La seed fixe l'ordre du tirage : la première carte retournée est la première tirée, quelle que soit sa place
function preparer(seed: number) {
  p = partie(seed);
  choix = {};
  alt = {};
  branches = [];
  vecus = new Set();
  meilleur = moyMax = 0;
  moyAvant = null;
  auto = 0;
  pause = false;
  fige = false;
  chap = -1;
  phase = 'accueil';
  voyage = null;
  t = lu = p.debut;
  recalculer();
  affiche = etat(t);
  cartes();
  $('bas').innerHTML = '';
  reste = NIVEAUX[niveau].temps;
  chrono();
  frise();
  maj();
  accueillir();
  for (const d of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) d.close();
  boite('daccueil').showModal();
}
function commencer(n: Niveau) {
  niveau = n;
  const N = NIVEAUX[n];
  reste = N.temps;
  chrono();
  retours = N.retours;
  chg = 0;
  const l = [...document.querySelectorAll('.pioche')].map((b) => b.getBoundingClientRect());
  phase = 'histoire';
  boite('daccueil').close();
  maj();
  ranger(l);
  avancer();
}
function avancer() {
  $('bas').innerHTML = '';
  const x = courant.pas.find((x) => x.an > lu && x.an >= p.debut),
    vite = phase === 'rejeu';
  if (x) {
    voyager(x.an, vite ? 0.5 : 0.35, () => {
      lu = x.an;
      frise();
      if (vite && vecus.has(x.acte)) {
        annoncer(`${x.an}, ${x.acte}`);
        voyager(apres(x), 0.35, avancer);
      } else consequence(x);
    });
  } else
    voyager(p.fin, 1.3, () => {
      lu = p.fin;
      if (phase === 'revue') finRevue();
      else bilan();
    });
}
const apres = (x: Pas) => Math.min(x.an + 2, (courant.pas.find((y) => y.an > x.an) || { an: p.fin }).an);
function titreChapitre(an: number) {
  let i = 0;
  CHAPITRES.forEach(([a], k) => {
    if (an >= a) i = k;
  });
  if (i <= chap) return '';
  chap = i;
  return `<p class="chap">${CHAPITRES[i][1]}</p>`;
}
function consequence(x: Pas) {
  sound.evenement();
  vecus.add(x.acte);
  $('bas').innerHTML =
    `${titreChapitre(x.an)}<div id="recit">${lame(x, x.f.nom)}<div><small>${x.an}</small><h2>${x.f.nom}</h2><p>${x.f.recit}</p><p><b>${x.dit}</b> ${x.txt}</p>${phase === 'revue' && alt[x.id] ? '<p><i>Tu as changé ce moment.</i></p>' : ''}</div></div><div class="rang"><button class="fort" id="continuer">${seule() ? 'Suivant' : 'Continuer'}</button>${seule() ? `<button id="pause">${pause ? 'Reprendre' : 'Pause'}</button><button id="passer">Passer</button>` : ''}</div>`;
  auto = seule() ? lecture(x) : 0;
  $('bas').querySelector<HTMLElement>('.lame')!.onclick = (ev) => ouvrirEvenement(x, ev.currentTarget as HTMLElement);
  if ($('pause')) {
    $('pause').onclick = () => {
      pause = !pause;
      $('pause').textContent = pause ? 'Reprendre' : 'Pause';
    };
    $('passer').onclick = () => {
      auto = 0;
      for (const y of courant.pas) vecus.add(y.acte);
      chap = CHAPITRES.length;
      voyage = null;
      $('bas').innerHTML = '';
      t = lu = p.fin;
      frise();
      if (phase === 'revue') finRevue();
      else bilan();
    };
  }
  $('continuer').focus({ preventScroll: true });
  let parti = false;
  $('continuer').onclick = () => {
    if (parti) return;
    parti = true;
    auto = 0;
    t = Math.max(t, apres(x));
    voyage = null;
    avancer();
  };
  voyager(apres(x), seule() ? 0.9 : 1.4, () => {});
}
// Retour dans le passé
function revenir() {
  if (!chg) {
    retours--;
    chg = NIVEAUX[niveau].chg;
  }
  boite('dbilan').close();
  phase = 'retour';
  sound.voyage();
  ouvert = '';
  frise();
  maj();
  panneau();
}
function panneau() {
  const x = ici(),
    cle = x ? x.id + x.c : '-';
  if (cle === ouvert) return;
  ouvert = cle;
  frise();
  const B = $('bas');
  if (!x) {
    B.innerHTML =
      '<h2>Que veux-tu changer ?</h2><p>Choisis un événement sur la frise ou dans la ville.</p><div class="rang"><button id="avant" class="fort">Événement précédent</button><button id="retourb">Revoir le bilan</button></div>';
    $('avant').onclick = () => saut(-1);
    $('retourb').onclick = () => {
      aller(p.fin);
      bilan();
    };
    return;
  }
  const f = EVENEMENTS.find((e) => e.id === x.id)!.formes[x.fi!],
    ordre = tire(x.id).ordre[x.fi!];
  B.innerHTML = `<div id="recit" class="petit">${lame(x, x.f.nom)}<div><small>${x.an}</small><h2>${x.f.nom}</h2><p>${x.f.recit}</p></div></div><div id="choix">${ordre.map((c) => `<button data-c="${c}" aria-pressed="${c === x.c}"><small>${c === x.c ? "Ce qui s'est passé" : 'Et si...'}</small>${f.choix[c].dit}</button>`).join('')}</div>`;

  $('bas').querySelector<HTMLElement>('.lame')!.onclick = (ev) => ouvrirEvenement(x, ev.currentTarget as HTMLElement);
  for (const b of $('choix').querySelectorAll('button'))
    b.onclick = () => {
      const c = +b.dataset.c!;
      if (c === x.c) return;
      chg--;
      sound.changer();
      anciennes[x.an] = courant.pas;
      branches = branches.filter((b) => b < x.an).concat(x.an);
      choix[x.id] = { f: x.fi!, c };
      fige = false;
      phase = 'rejeu';
      recalculer();
      lu = t = x.an;
      frise();
      consequence(courant.pas.find((y) => y.id === x.id)!);
    };
}
export function aller(n: number) {
  t = borne(n, p.debut, p.fin);
  maj();
  panneau();
}
function saut(d: number) {
  const l = visibles()
    .filter((x) => !x.acc)
    .map((x) => x.an);
  aller((d < 0 ? l.filter((a) => a < t - 0.5).pop() : l.find((a) => a > t + 0.5)) ?? (d < 0 ? t : p.fin));
}
const lire = (ev: PointerEvent) => {
  const w = F.clientWidth;
  let n = p.debut + ((ev.clientX - F.getBoundingClientRect().left - 34) / (w - 68)) * (p.fin - p.debut),
    b: number | null = null;
  for (const x of visibles()) if (!x.acc && Math.abs(X(x.an) - X(n)) < (b ? Math.abs(X(b) - X(n)) : 13)) b = x.an;
  return b ?? n;
};
let prise = false;
F.onpointerdown = (ev) => {
  if (!libre()) return;
  prise = true;
  F.setPointerCapture(ev.pointerId);
  aller(lire(ev));
};
F.onpointermove = (ev) => {
  if (prise && libre()) aller(lire(ev));
};
F.onpointerup = F.onpointercancel = () => {
  prise = false;
};
F.onkeydown = (ev) => {
  const k = ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowRight' ? 1 : 0;
  if (k && libre()) {
    ev.preventDefault();
    saut(k);
  }
};

let fige = false; // le bilan rouvert sans modification garde le même résultat
// Score : 10 points par pour cent, 500 par carte à 100 %, 1 par seconde restante. La meilleure version de la ville est gardée
function bilan(force = false) {
  phase = 'bilan';
  if (fige && !force) {
    maj();
    boite('dbilan').showModal();
    return;
  }
  fige = true;
  const c = chances(),
    plein = c.filter((x) => x >= 100).length,
    som = c.reduce((a, b) => a + b),
    m = Math.round(som / c.length),
    s = som * 10 + plein * 500 + Math.floor(Math.max(0, reste)),
    premier = moyAvant === null;
  const fin = force || (!retours && !chg);
  if (fin) phase = 'fin';
  $('titreb').textContent = force ? 'Temps écoulé' : premier ? `${p.fin}, sans toi` : `${p.fin}, après ton voyage`;
  $('futurs').innerHTML = p.buts
    .map(
      (b, i) =>
        `<div class="fut">${tarot(b)}<b>${c[i]} %</b>${premier ? '' : `<small>${avantC[i]} % avant</small>`}<p>${b.fin[c[i] >= 80 ? 2 : c[i] >= 40 ? 1 : 0]}</p></div>`,
    )
    .join('');
  // Dire clairement si ce voyage a fait mieux ou moins bien que le précédent
  $('compar').textContent = moyAvant === null
    ? `Mission accomplie à ${m} %`
    : (m > moyAvant
        ? `Mieux ! ${m} %, contre ${moyAvant} % avant.`
        : m < moyAvant
          ? `Raté... ${m} %, contre ${moyAvant} % avant.`
          : `Rien de mieux : toujours ${m} %.`) + (m < moyMax ? ` Ton record : ${moyMax} %.` : '');
  $('compar').className = moyAvant === null ? '' : m > moyAvant ? 'mieux' : m < moyAvant ? 'moins' : '';
  if (!premier || fin) sound.bilan(moyAvant === null || m >= moyAvant);
  avantC = c;
  moyAvant = m;
  moyMax = Math.max(moyMax, m);
  meilleur = Math.max(meilleur, s);
  maj();
  $('score').textContent = `${s} points`;
  $('note').textContent = '';
  $('suite').innerHTML = fin
    ? ''
    : `<button class="fort" id="rev">${chg ? `Encore ${pluriel(chg, 'changement')}` : `Retourner dans le passé (${pluriel(retours, 'voyage')})`}</button><button id="garder">M'arrêter là</button>`;
  if (fin) conclure();
  else {
    $('rev').onclick = revenir;
    $('garder').onclick = () => {
      phase = 'fin';
      conclure();
    };
  }
  if (!boite('dbilan').open) boite('dbilan').showModal();
}
// Le meilleur score de chaque partie, à chaque niveau, reste dans ce navigateur
const cle = () => `${p.seed}/${niveau}`;
function garderRecord() {
  const records = settings.data.records;
  if (meilleur > (records[cle()] ?? 0)) settings.change({ records: { ...records, [cle()]: meilleur } });
}
/** L'adresse qui ouvre cette même partie chez un ami. */
const lien = () => `${location.origin}${location.pathname}?partie=${p.seed}`;
function conclure() {
  garderRecord();
  $('score').textContent = `Score final : ${meilleur} points`;
  $('note').textContent = MISSION.verdicts.find((v) => moyMax >= v[0])![1];
  $('suite').innerHTML =
    '<button class="fort" id="defi">Copier le défi</button><button id="revoir">Revoir la partie</button><button id="encore">Rejouer cette partie</button><button id="neuf">Nouvelle partie</button>';
  $('defi').onclick = async () => {
    const m = `Demain fut hier, partie n° ${p.seed}, niveau ${NIVEAUX[niveau].nom.toLowerCase()} : j'ai fait ${meilleur} points. À toi ! ${lien()}`;
    try {
      await navigator.clipboard.writeText(m);
      $('defi').textContent = 'Copié';
    } catch {
      $('note').textContent = m;
    }
  };
  $('revoir').onclick = revoir;
  $('encore').onclick = () => preparer(p.seed);
  $('neuf').onclick = tirer;
}
// La dernière version de l'histoire repasse depuis le début, avec Pause et Passer. L'écran de fin attend, intact, derrière
function revoir() {
  boite('dbilan').close();
  phase = 'revue';
  pause = false;
  chap = -1;
  t = lu = p.debut;
  sound.voyage();
  frise();
  maj();
  avancer();
}
function finRevue() {
  phase = 'fin';
  frise();
  maj();
  boite('dbilan').showModal();
}
function tempsFini() {
  voyage = null;
  $('bas').innerHTML = '';
  t = lu = p.fin;
  reste = 0;
  chrono();
  for (const d of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) d.close();
  frise();
  bilan(true);
}
const tirer = () => {
  let s: number;
  do s = 1 + Math.floor(Math.random() * 99999);
  while (!bonne(partie(s)));
  preparer(s);
};

// Menu
$('niveaux').innerHTML = Object.entries(NIVEAUX)
  .map(([k, n]) => `<button data-n="${k}"><b>${n.nom}</b>${n.dit}</button>`)
  .join('');
for (const b of $('niveaux').querySelectorAll('button')) b.onclick = () => commencer(b.dataset.n as Niveau);
for (const i of ['daccueil', 'dbilan']) $(i).oncancel = (ev) => ev.preventDefault();
$('fcarte').onclick = fermerCarte;
$('dcarte').oncancel = (ev) => {
  ev.preventDefault();
  fermerCarte();
};
$('fmenu').onclick = () => boite('dmenu').close();
for (const i of ['dcarte', 'dmenu'])
  $(i).onclick = (ev) => {
    if (i === 'dcarte') {
      if (!(ev.target as Element).closest('#plaque')) fermerCarte();
    } else if (ev.target === $(i)) boite(i).close();
  };
$('menu').onclick = () => {
  $<HTMLInputElement>('seed').value = String(p.seed);
  direSon();
  $('msg').textContent = '';
  const li = (l: Pas[]) => l.map((x) => `${x.an}, ${x.acte}`).join('<br>');
  $('infos').innerHTML = [
    ['Période', `${p.debut} à ${p.fin}`],
    ['Niveau', NIVEAUX[niveau].nom],
    ['Meilleur score', Math.max(meilleur, settings.data.records[cle()] ?? 0) || "Aucun pour l'instant"],
    ...(courant.pas[0]?.an < p.debut ? [['Avant le début', li(courant.pas.filter((x) => x.an < p.debut))]] : []),
    ['Événements', li(visibles()) || "Aucun pour l'instant"],
  ]
    .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`)
    .join('');
  boite('dmenu').showModal();
};
$('autre').onclick = tirer;
const dire = (m: string) => void ($('msg').textContent = m);
$('aller').onclick = () => {
  const s = +$<HTMLInputElement>('seed').value;
  if (!Number.isInteger(s) || s < 1 || s > 999999) return dire('Entre un nombre de 1 à 999999.');
  if (!bonne(partie(s))) return dire("Cette partie n'existe pas. Essaie un autre numéro.");
  preparer(s);
};

const direSon = () => ($('son').textContent = settings.data.sound ? 'Son : oui' : 'Son : non');
$('son').onclick = () => {
  toggleSound();
  direSon();
  sound.retourner();
};
$('version').textContent = `Version ${__VERSION__}`;
journal.onNote = () => ($('version').textContent = `Version ${__VERSION__}, erreur notée`);

let avantMs = 0;
function image(ms: number) {
  const reel = Math.min(2, (ms - avantMs) / 1000),
    dt = Math.min(0.05, reel);
  avantMs = ms;
  if (phase === 'rejeu' || phase === 'retour') {
    reste -= reel;
    chrono();
    if (reste <= 0) tempsFini();
  }
  if (auto > 0 && !pause && !document.querySelector('dialog[open]') && (auto -= reel) <= 0) $('continuer')?.click();
  if (voyage) {
    const v = voyage;
    v.k = Math.min(1, v.k + dt / v.duree);
    t = mel(v.de, v.a, doux(v.k));
    maj();
    if (v.k >= 1) {
      t = v.a;
      voyage = null;
      v.puis();
    }
  }
  if (ms > finAnnonce) $('annonce').style.opacity = '0';
  const c = etat(t);
  for (const k of GR) affiche[k] = mel(affiche[k], c[k], calme ? 1 : Math.min(1, dt * 7));
  dessiner(ms, dt);
  requestAnimationFrame(image);
}
new ResizeObserver(() => frise()).observe(F);

// Un lien « ?partie=50 » ouvre la partie d'un ami ; sinon, on en tire une au hasard
const demandee = Number(new URLSearchParams(location.search).get('partie'));
if (Number.isInteger(demandee) && demandee >= 1 && demandee <= 999999 && bonne(partie(demandee))) preparer(demandee);
else tirer();
requestAnimationFrame(image);
