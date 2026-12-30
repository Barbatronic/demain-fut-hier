/** La frise : des dates, des points, et seulement ce qui a été vécu. */
import { alt, branches, ici, libre, lu, p, t, visibles } from './jeu';
import { $, borne } from './outils';
import type { Pas } from './regles/sim';

export const F = $('frise');
export const X = (an: number) => 34 + ((F.clientWidth - 68) * (an - p.debut)) / (p.fin - p.debut);
const regle = document.createElement('canvas').getContext('2d')!,
  large = (s: string) => {
    regle.font = '600 13px Josefin Sans, sans-serif';
    return regle.measureText(s).width;
  };
function couper(s: string): [string[], number] {
  const m = s.split(' ');
  let b = [s],
    l = large(s);
  for (let i = 1; i < m.length; i++) {
    const q = [m.slice(0, i).join(' '), m.slice(i).join(' ')],
      k = Math.max(...q.map(large));
    if (k < l) {
      l = k;
      b = q;
    }
  }
  return [b, l];
}
// Frise classique : une ligne, des dates, des points, et seulement ce qui a été vécu.
// Changer le passé fait bifurquer la ligne : l'ancienne réalité continue en pointillé pâle au-dessus, la nouvelle descend d'un cran, en rouge
export const anciennes: Record<number, Pas[]> = {};
let niveauDe = (_an: number) => 0;
export function frise() {
  if (!p) return;
  const w = F.clientWidth,
    h = F.clientHeight,
    grand = h > 150,
    Y0 = grand ? 44 : 40,
    // Quand on revoit la partie, une bifurcation n'apparaît qu'une fois atteinte
    vues = branches.filter((b) => b <= lu),
    br = vues.slice(-3),
    n = br.length,
    pas = n ? Math.min(grand ? 17 : 13, (grand ? 42 : 30) / n) : 0,
    niv = (an: number) => {
      let i = 0;
      br.forEach((b, j) => {
        if (an > b) i = j + 1;
      });
      return i;
    },
    Y = (an: number) => Y0 + niv(an) * pas,
    act = libre() ? ici() : visibles().find((x) => x.an === lu),
    Yn = Y0 + n * pas;
  niveauDe = Y;
  let o = `<clipPath id="su"><rect id="connu" x="0" y="0" height="400" width="0"/></clipPath>`;
  for (let a = Math.ceil(p.debut / 10) * 10; a <= p.fin; a += 10) {
    const g = a % 50 === 0 || a === p.debut || a === p.fin;
    o += `<path d="M${X(a)} ${Y0 - (g ? 14 : 10)}V${Y0 - 6}" stroke="#c4a86c" stroke-width="1.5"/>`;
    if (w > 620 ? a % 20 === 0 : g) o += `<text x="${X(a)}" y="${Y0 - 17}" text-anchor="middle" style="font-size:12px">${a}</text>`;
  }
  // Les réalités abandonnées
  br.forEach((b, j) => {
    const y = Y0 + j * pas;
    o += `<path d="M${X(b)} ${y}H${X(p.fin)}" stroke="#a99a78" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>`;
    for (const x of anciennes[b] || [])
      if (x.an > b)
        o += `<circle cx="${X(x.an)}" cy="${y}" r="4" fill="#fff" stroke="#a99a78" stroke-width="2"><title>Dans l'autre réalité : ${x.an}, ${x.acte}</title></circle>`;
  });
  // La réalité en cours : un tronçon par bifurcation
  const de = vues.length ? X(vues[0]) : Infinity,
    bouts = [X(p.debut), ...br.map(X), X(p.fin)];
  let fait = '',
    vide = '';
  for (let j = 0; j <= n; j++) {
    const y = Y0 + j * pas,
      a = bouts[j],
      c = bouts[j + 1],
      d = j ? `M${a} ${y - pas}C${a + 9} ${y - pas} ${a + 3} ${y} ${a + 13} ${y}H${Math.max(c, a + 13)}` : `M${a} ${y}H${c}`;
    if (j === n) vide = `<path d="${d}" fill="none" stroke="#d9cba9" stroke-width="4" stroke-linecap="round"/>`;
    fait += `<path d="${d}" fill="none" stroke="${a >= de ? 'var(--vif)' : 'var(--encre)'}" stroke-width="4" stroke-linecap="round"/>`;
  }
  o += vide + `<g clip-path="url(#su)">${fait}</g>`;
  const pts = visibles(),
    pris: [number, number][][] = [[], []],
    rangs = 2,
    y1 = Yn + 27;
  let mots = '',
    points = '';
  [...pts]
    .sort((a, b) => +(b === act) - +(a === act) || +!!alt[b.id] - +!!alt[a.id] || +a.echo - +b.echo || b.an - a.an)
    .forEach((x) => {
      const a = X(x.an),
        [l, la] = couper(x.acte),
        g = borne(a - la / 2, 4, w - la - 4),
        r = pris.slice(0, rangs).findIndex((z) => z.every(([u, v]) => g > v + 8 || g + la + 8 < u));
      if (r < 0) return;
      pris[r].push([g, g + la]);
      const c = alt[x.id] ? 'var(--vif)' : x === act ? 'var(--encre)' : 'var(--gris)';
      mots += `<path d="M${a} ${Y(x.an) + 9}V${y1 + r * 30 - 12}" stroke="${c}" opacity=".35"/><text style="font-size:13px;font-weight:${x === act || alt[x.id] ? 700 : 500};fill:${c};stroke:#fbf6ea;stroke-width:4px;paint-order:stroke" text-anchor="middle">${l.map((s, i) => `<tspan x="${g + la / 2}" y="${y1 + r * 30 + i * 13}">${s}</tspan>`).join('')}</text>`;
    });
  for (const x of pts) {
    const a = X(x.an),
      y = Y(x.an);
    points += x.echo
      ? `<circle cx="${a}" cy="${y}" r="5.5" fill="#fff" stroke="var(--encre)" stroke-width="2.5"/>`
      : x.acc
        ? `<path d="M${a} ${y - 10}L${a + 10} ${y + 8}H${a - 10}Z" fill="#ffc83d" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`
        : `<circle cx="${a}" cy="${y}" r="8.5" fill="${alt[x.id] ? 'var(--vif)' : 'var(--encre)'}" stroke="#fbf6ea" stroke-width="2"/><circle cx="${a}" cy="${y}" r="5" fill="none" stroke="#e3c27c" stroke-width="1.3"/>`;
  }
  o +=
    mots +
    points +
    `<g id="tete" style="pointer-events:none"><path id="tige" stroke="#1b7f84" stroke-width="2.5"/><circle id="anneau" cx="0" r="12" fill="none" stroke="#1b7f84" stroke-width="3"/><path d="M-7 0H7V6L0 13L-7 6Z" fill="#1b7f84"/></g>`;
  F.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
  tete();
}
export function tete() {
  const y = niveauDe(t);
  $('tete').setAttribute('transform', `translate(${X(t)} 0)`);
  $('tige').setAttribute('d', `M0 4V${y + 12}`);
  $('anneau').setAttribute('cy', String(y));
  $('connu').setAttribute('width', String(X(Math.max(t, lu)) + (Math.max(t, lu) >= p.fin ? 9 : 0)));
  $('an').textContent = String(Math.round(t));
  F.className = libre() ? 'libre' : '';
  F.setAttribute('aria-valuemin', String(p.debut));
  F.setAttribute('aria-valuemax', String(p.fin));
  F.setAttribute('aria-valuenow', String(Math.round(t)));
}
