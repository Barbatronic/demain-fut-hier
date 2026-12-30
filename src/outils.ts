/** Petits outils partagés par la ville, les cartes, la frise et le déroulé. */
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
/** Le joueur a demandé moins de mouvement à son système : les voyages et les retournements sont immédiats. */
export const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const borne = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const doux = (x: number) => ((x = borne(x)), x * x * (3 - 2 * x));
export const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
