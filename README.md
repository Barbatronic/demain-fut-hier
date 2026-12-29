# Demain fut hier

Jeu de game jam, dans le navigateur. Rien à installer.

> **Le jeu n'existe pas encore.** Ce dépôt contient le moteur, et un banc d'essai où des ronds se déplacent.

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
| Les réglages (taille, vitesses) | `src/rules.ts` |
| Les règles du jeu | `src/world.ts` |
| L'image | `src/screen.ts` |
| Les sons | `src/audio.ts` |
| Les touches, la manette, les boutons au doigt | `src/input.ts` |
| Ce que le navigateur retient | `src/settings.ts` |
| L'accueil | `index.html`, `src/menu.ts`, `src/style.css` |
| Le jeu en ligne | `src/duo/` : `link.ts` relie les navigateurs, `messages.ts` dit ce qu'on s'envoie, `remote.ts` est l'ami vu de l'hôte, `guest.ts` la partie vue de l'invité |
| Les outils communs aux jeux (hasard, sauvegarde, calcul) | `shared/` |

## Comment ça s'emboîte

- **`step()`** (`src/world.ts`) avance le jeu d'un battement, 60 fois par seconde, sans écran ni réseau. L'état est fait de simples nombres : il se copie, s'envoie et se rejoue à l'identique.
- **`Player`** : quelqu'un qui joue, au clavier ou à distance.
- **`Audience`** (`src/game.ts`) : quelqu'un qui regarde, l'écran d'ici ou celui de l'ami.
- **`Game`** relie les joueurs aux spectateurs. En ligne, il tourne chez celui qui invite.

Il n'y a pas de serveur de jeu : en ligne, les deux navigateurs se parlent directement, et chacun peut techniquement voir l'adresse internet de l'autre.

Le socle vient de [Vert-de-gris](https://github.com/Barbatronic/vert-de-gris) et de [Paper Fighter](https://github.com/Barbatronic/paper-fighter). Liaison : [PeerJS](https://peerjs.com) (MIT).
