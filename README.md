# Demain fut hier

Nous sommes en 2100, dans une ville posée sur une île volante. Le gouvernement voudrait qu'elle ait une autre allure, alors il t'envoie changer son passé.

**[Jouer dans le navigateur](https://barbatronic.fr/demain-fut-hier/)** : sur ordinateur ou sur téléphone. Rien à installer.

[![La ville sur son île volante en 1960, avec la carte « La guerre de l'heure », ses trois issues possibles et la frise qui bifurque en 1973](public/partage.jpg)](https://barbatronic.fr/demain-fut-hier/)

> **Prototype de game jam**, sur le thème « Demain fut hier ». Tout peut encore changer.

## Une partie

1. Tu retournes trois cartes de tarot. Elles disent à quoi la ville de 2100 doit ressembler : plus de charbon, un trône vide, des maisons volantes...
2. L'histoire de la ville défile toute seule, de 1800 à 2100, telle qu'elle se passe sans toi.
3. Tu retournes dans le passé et tu changes un événement. La suite de l'histoire change avec lui.
4. En 2100, tu vois si tu as fait mieux ou moins bien, puis tu repars s'il te reste des voyages.

| Niveau | Voyages | Changements par voyage | Temps |
| --- | --- | --- | --- |
| Facile | 8 | 1 | 8 minutes |
| Normal | 3 | 1 | 5 minutes |
| Difficile | 1 | 2 | 3 minutes |

Le temps ne commence à compter qu'au premier retour dans le passé. Les pourcentages sous les cartes montrent si la ville s'en approche. Chaque pour cent rapporte 10 points, chaque carte à 100 % en rapporte 500 de plus, et chaque seconde restante un point. Seul le meilleur bilan compte.

Chaque partie a un code, à entrer sur la page d'ouverture pour la rejouer. À la fin, « Revoir la partie » permet de se promener dans toutes les versions de l'histoire, sans pouvoir y toucher, et « Copier le défi » donne un lien qui ouvre la même partie chez un ami, avec les mêmes cartes et les mêmes événements.

## Lancer le projet

```bash
npm install
npm run dev      # version de travail
npm test         # tests des règles
npm run build    # version à publier, dans dist/
```

Chaque envoi sur `main` lance les tests, construit le site et le met en ligne (**Settings > Pages**, source **GitHub Actions**).

## Où modifier Demain fut hier

| Pour changer… | Fichier |
| --- | --- |
| Les textes, les effets, les événements, les cartes, l'équilibrage | `src/regles/contenu.json` |
| La page d'ouverture, l'aide et le bandeau de la première lecture | `src/regles/aide.ts` |
| Les règles et le hasard d'une partie | `src/regles/sim.ts` |
| Les niveaux, le temps, le score, le déroulé, le menu | `src/jeu.ts` |
| Les cartes à l'écran | `src/cartes.ts` |
| La frise | `src/frise.ts` |
| La ville en 3D et les bâtiments | `src/ville/ville.js`, `futur.js` pour les lieux d'après 2000 et `timelines.js` pour ceux des histoires en trois étapes |
| Le rendu crayon et aquarelle, les couleurs par époque | `src/ville/dessin.js` |
| L'habillage | `src/style.css`, `public/deco/` |
| Les illustrations | `public/cartes/`, dessinées par `node dessins/illustrations.mjs public/cartes` |
| Les cadres, boutons et dos de carte | `node dessins/deco.mjs public/deco` |
| L'image du README et des liens partagés | `public/partage.jpg` |
| Les sons | `src/audio.ts` |
| Ce que le navigateur retient | `src/settings.ts` |
| Les outils communs aux jeux (hasard, sauvegarde, calcul) | `shared/` |

## Comment ça s'emboîte

- **`partie(numéro)`** (`src/regles/sim.ts`) tire les cartes, les événements et leurs dates. Le même numéro donne toujours la même partie : `?partie=50` dans l'adresse ouvre la n° 50.
- **Les timelines** sont des histoires en trois étapes, où chaque étape dépend de la précédente. Chaque partie en tire une, en plus de huit événements.
- **`derouler(partie, choix)`** rejoue toute l'Histoire avec les changements du joueur. Ces deux fonctions ne connaissent ni l'écran ni le temps réel.
- **`src/jeu.ts`** tient l'état de la partie. Les cartes, la frise et la ville le lisent, lui seul y écrit.
- `x.mod` choisit à la fois le bâtiment (`MODELES` dans `ville.js`) et l'image `public/cartes/<mod>.svg`.
- `test/textes.test.ts` vérifie les règles d'écriture sur chaque texte. `test/regles.test.ts` prévient si les numéros de partie déjà partagés changent d'histoire.

Le socle vient de [Vert-de-gris](https://github.com/Barbatronic/vert-de-gris) et de [Paper Fighter](https://github.com/Barbatronic/paper-fighter). 3D : [three.js](https://threejs.org) (MIT). Polices : Limelight, Josefin Sans et Figtree (OFL).
