/** Les cartes : tarots du futur en haut à gauche, carte de l'événement, carte agrandie au milieu, tirage de l'accueil. */
import { sound } from './audio';
import { chances, maj, p, phase } from './jeu';
import { $, calme } from './outils';
import { MISSION } from './regles/contenu';
import type { But } from './regles/contenu';
import type { Pas } from './regles/sim';

// Les cartes d'événement prennent la couleur de leur époque
const patine = (an: number) => {
  const u = (an - p.debut) / (p.fin - p.debut);
  return u < 0.26
    ? 'grayscale(1) contrast(1.05)'
    : u < 0.5
      ? 'sepia(.85) saturate(.8)'
      : u < 0.71
        ? 'saturate(.8)'
        : u < 0.92
          ? 'saturate(1.7) hue-rotate(-14deg)'
          : 'none';
};
// Événements d'après 2000 : une image par issue
export const NEUFS: Record<string, string> = {
  eau00: 'elephants',
  eau01: 'elephantcage',
  eau02: 'elephantram',
  eau10: 'envolee',
  eau11: 'mur',
  lune00: 'ascenseur',
  lune02: 'ascenseur',
  lune10: 'radar',
  lune11: 'radar',
  arbres11: 'arbrecable',
  arbres12: 'arbreoeil',
  dernier00: 'chefmachine',
  dernier01: 'urne',
  dernier12: 'grandroue',
};
export const carte = (img: string, an = 0, b?: But) =>
  `<span class="carte${b ? ' futur' : ''}"${an ? ` style="filter:${patine(an)}"` : ''}><span class="vue"><img src="cartes/${img}.svg" alt=""></span><img class="cadre" src="deco/${b ? 'tarot' : 'evenement'}.svg" alt="">${b ? `<span class="num">${b.num}</span><span class="nom${b.nom.length > 17 ? ' long' : ''}">${b.nom}</span>` : ''}</span>`;
export const tarot = (b: But) => carte(b.id, 0, b);
const DOS = '<img class="dos-carte" src="deco/dos.svg" alt="">';

// Carte du futur : elle quitte sa place en tournant sur elle-même, se pose au milieu, et son explication apparaît
let volee: { el: HTMLElement; r: HTMLElement; tour: number } | null = null;
function trajet(el: Element, tour: number) {
  const a = el.getBoundingClientRect(),
    b = $('retourne').getBoundingClientRect();
  return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width}) rotateY(${tour}deg)`;
}
// Le court reste à l'écran ; le récit entier s'ouvre avec la carte de l'événement
export const lame = (x: Pas, titre: string) => `<button class="lame" aria-label="Lire le récit : ${titre}">${carte(x.mod, x.an)}<i>Le récit</i></button>`;
export function ouvrirEvenement(x: Pas, el: HTMLElement) {
  poserAuMilieu(el, carte(x.mod, x.an), `<small>${x.an}</small><h2>${x.f.nom}</h2><p>${x.detail}</p>`, 0);
}
function ouvrirCarte(i: number) {
  const c = chances()[i],
    q = p.buts[i],
    el = $('tarots').children[i] as HTMLElement,
    vue = el.matches(':hover,:focus-visible') && matchMedia('(hover:hover)').matches;
  poserAuMilieu(el, tarot(q), `<h2>${q.nom}</h2><strong>${c} %</strong><p><b>${q.article}</b></p><p>${q.texte}</p>`, vue ? 0 : 180);
}
function poserAuMilieu(el: HTMLElement, face: string, texte: string, tour: number) {
  sound.retourner();
  $('grande').innerHTML = `<div id="retourne">${DOS}${face}</div><div id="plaque">${texte}</div>`;
  const place = el.firstElementChild!;
  $<HTMLDialogElement>('dcarte').showModal();
  const r = $('retourne'),
    de = trajet(place, tour);
  el.classList.add('partie');
  volee = { el, r, tour: el.className === 'lame partie' ? 0 : 180 };
  if (!calme) {
    r.animate([{ transform: de }, { transform: 'translate(0,0) scale(1) rotateY(360deg)' }], { duration: 750, easing: 'cubic-bezier(.3,.7,.2,1)' });
    $('plaque').animate(
      [
        { opacity: 0, transform: 'translateX(-24px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 350, delay: 450, fill: 'backwards', easing: 'ease-out' },
    );
  }
}
export function fermerCarte() {
  const v = volee,
    boite = $<HTMLDialogElement>('dcarte');
  if (!v) return boite.close();
  volee = null;
  const fin = () => {
    v.el.blur();
    if (boite.open) boite.close();
  };
  if (calme) return fin();
  $('plaque').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
  v.r.animate([{ transform: 'translate(0,0) scale(1) rotateY(360deg)' }, { transform: trajet(v.el.firstElementChild!, v.tour) }], {
    duration: 420,
    easing: 'ease-in',
    fill: 'forwards',
  }).onfinish = fin;
}
$('dcarte').addEventListener('close', () => {
  volee = null;
  for (const e of document.querySelectorAll('.partie')) e.classList.remove('partie');
});
// Accueil : les trois cartes sont de dos. Un clic tire la carte et la retourne : la première retournée est la première du tirage, quelle que soit sa place
export function accueillir() {
  const tirees: But[] = [],
    places: But[] = [],
    Z = $('tirage');
  $('mission').textContent = MISSION.accueil(p);
  $('consigne').textContent = MISSION.tirage;
  $('niveaux').hidden = true;
  for (const b of p.buts) new Image().src = `cartes/${b.id}.svg`;
  Z.innerHTML = [0, 1, 2]
    .map(
      (i) =>
        `<div><button class="pioche" aria-label="Carte ${i + 1}, face cachée"><span class="pivot">${DOS}</span></button><p aria-live="polite"></p></div>`,
    )
    .join('');
  [...Z.children].forEach((d, i) => {
    const b = d.firstElementChild as HTMLButtonElement;
    b.onclick = () => {
      if (places[i]) return;
      const c = p.buts[tirees.length];
      tirees.push(c);
      places[i] = c;
      sound.retourner();
      b.firstElementChild!.insertAdjacentHTML('beforeend', tarot(c));
      b.setAttribute('aria-label', c.nom);
      b.classList.add('vue');
      d.lastElementChild!.textContent = c.article;
      if (tirees.length === 3) {
        p.buts = places;
        cartes();
        maj();
        setTimeout(
          () => {
            $('consigne').textContent = MISSION.suite();
            $('niveaux').hidden = false;
            $('niveaux').scrollIntoView({ block: 'end', behavior: calme ? 'auto' : 'smooth' });
          },
          calme ? 0 : 700,
        );
      }
    };
  });
}
// Au départ, les cartes tirées filent se ranger en haut à gauche, de dos
export function ranger(l: DOMRect[]) {
  if (calme) return;
  [...$('tarots').children].forEach((e, i) => {
    const a = l[i],
      b = e.firstElementChild!.getBoundingClientRect();
    if (!a?.width) return;
    e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transform: 'none' }], {
      duration: 700,
      delay: i * 90,
      fill: 'backwards',
      easing: 'cubic-bezier(.3,.7,.2,1)',
    });
  });
}
let dernier: number[] = [];
const repos: number[] = [];
export function cartes() {
  dernier = [];
  $('tarots').innerHTML = p.buts.map((b) => `<button class="tarot"><div></div><span>${b.nom}</span><b></b></button>`).join('');
  [...$('tarots').children].forEach((b, i) => ((b as HTMLElement).onclick = () => ouvrirCarte(i)));
}
export function majCartes() {
  chances().forEach((c, i) => {
    const av = dernier[i];
    if (av === c) return;
    dernier[i] = c;
    const el = $('tarots').children[i],
      n = el.lastElementChild!;
    el.firstElementChild!.innerHTML = DOS + tarot(p.buts[i]);
    n.textContent = c + ' %';
    el.setAttribute('aria-label', `${p.buts[i].nom}, ${c} %. Agrandir`);
    if (av != null && phase !== 'retour' && phase !== 'revue') {
      n.className = c > av ? 'monte' : 'baisse';
      clearTimeout(repos[i]);
      repos[i] = window.setTimeout(() => (n.className = ''), 1300);
    }
  });
}
