import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import '@fontsource/josefin-sans/500.css';
import '@fontsource/josefin-sans/600.css';
import '@fontsource/josefin-sans/700.css';
import '@fontsource/limelight/400.css';
import './style.css';
import { listenForGesture } from './audio';
import { journal } from './journal';
import { settings } from './settings';

listenForGesture();
// La frise mesure ses mots : il faut les polices avant de l'écrire. Une connexion lente n'attend pas plus de deux secondes.
const polices = ['600 13px "Josefin Sans"', '500 16px Figtree', '400 40px Limelight'].map((f) => document.fonts.load(f));
await Promise.all([settings.load(), Promise.race([Promise.allSettled(polices), new Promise((fini) => setTimeout(fini, 2000))])]);
try {
  await import('./jeu');
} catch (erreur) {
  journal.note(erreur, 'démarrage');
  document.body.innerHTML = '<p class="panne">Le jeu n\'a pas pu démarrer. Il a besoin de la 3D (WebGL), que ce navigateur ne permet pas ou a désactivée.</p>';
}
