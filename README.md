# Demain fut hier

Jeu de game jam, dans le navigateur. Rien à installer.

Retourne dans le passé d'une ville volante et change son histoire. À jouer sur https://barbatronic.fr/demain-fut-hier/

## Lancer le projet

```bash
npm install
npm run dev      # version de travail
npm test         # tests des règles
npm run build    # version à publier, dans dist/
```

Chaque envoi sur `main` lance les tests, construit le site et le met en ligne. À faire une seule fois : dans **Settings > Pages**, choisir **GitHub Actions** comme source.

## Où modifier

| Pour changer… | Fichier |
| --- | --- |
| Les textes, les événements, les cartes | `src/regles/contenu.ts` |
| Les règles et le hasard d'une partie | `src/regles/sim.ts` |
| Les niveaux, le temps, le score, le déroulé, le menu | `src/jeu.ts` |
| Les cartes à l'écran | `src/cartes.ts` |
| La frise | `src/frise.ts` |
| La ville en 3D et les bâtiments | `src/ville/ville.js`, et `futur.js` pour les lieux d'après 2000 |
| Le rendu crayon et aquarelle, les couleurs par époque | `src/ville/dessin.js` |
| L'habillage | `src/style.css`, `public/deco/` |
| Les illustrations | `public/cartes/`, dessinées par `node dessins/illustrations.mjs public/cartes` |
| Les cadres, boutons et dos de carte | `node dessins/deco.mjs public/deco` |
| Les sons | `src/audio.ts` |
| Ce que le navigateur retient | `src/settings.ts` |
| Les outils communs aux jeux (hasard, sauvegarde, calcul) | `shared/` |

## Comment ça s'emboîte

- **`partie(numéro)`** (`src/regles/sim.ts`) tire les cartes, les événements et leurs dates. Le même numéro donne toujours la même partie : `?partie=50` dans l'adresse ouvre la n° 50.
- **`derouler(partie, choix)`** rejoue toute l'Histoire avec les changements du joueur. Ces deux fonctions ne connaissent ni l'écran ni le temps réel.
- **`src/jeu.ts`** tient l'état de la partie. Les cartes, la frise et la ville le lisent, lui seul y écrit.
- `x.mod` choisit à la fois le bâtiment (`MODELES` dans `ville.js`) et l'image `public/cartes/<mod>.svg`.
- `test/textes.test.ts` vérifie les règles d'écriture sur chaque texte. `test/regles.test.ts` prévient si les numéros de partie déjà partagés changent d'histoire.

Le socle vient de [Vert-de-gris](https://github.com/Barbatronic/vert-de-gris) et de [Paper Fighter](https://github.com/Barbatronic/paper-fighter). 3D : [three.js](https://threejs.org) (MIT). Polices : Limelight, Josefin Sans et Figtree (OFL).
