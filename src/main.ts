import './style.css';
import { halt, listenForGesture, toggleSound } from './audio';
import { clock } from './clock';
import { Guest } from './duo/guest';
import type { Wire } from './duo/link';
import type { FromGuest, FromHost } from './duo/messages';
import { Remote } from './duo/remote';
import { Game } from './game';
import { forget, listen } from './input';
import { journal } from './journal';
import { Menu } from './menu';
import { Human } from './players/human';
import { Screen } from './screen';
import { settings } from './settings';

const $ = (id: string) => document.getElementById(id)!;

/** Assemble les pièces, et rien d'autre : qui joue avec qui. */
await settings.load();
const screen = new Screen($('stage') as HTMLCanvasElement);
/** Ce qu'il faut ranger en quittant la partie en cours. */
let leave = () => {};
/** La partie qu'on peut mettre en pause : jamais en ligne, où l'autre continue. */
let local: Game | null = null;

function start(stop: () => void, game: Game | null = null) {
  forget();
  leave = stop;
  local = game;
  $('quit').hidden = false;
  $('pause').hidden = !game;
  document.body.classList.add('playing');
}

function home(words = '') {
  leave();
  leave = () => {};
  pause(false);
  local = null;
  menu.closeDoor();
  screen.clear();
  $('quit').hidden = $('pause').hidden = true;
  document.body.classList.remove('playing');
  menu.open(words);
}

function pause(on: boolean) {
  if (!local || local.paused === on) return;
  local.paused = on;
  $('paused').hidden = !on;
  forget();
  halt(on);
}

function online(wire: Wire, stop: () => void) {
  wire.onClose = () => home('Ton ami est parti.');
  start(() => {
    stop();
    wire.onClose = () => {};
    wire.close();
  });
}

const menu = new Menu({
  alone() {
    const game = new Game([new Human('alone')], [screen]);
    start(() => game.stop(), game);
  },
  together() {
    const game = new Game([new Human('first'), new Human('second')], [screen]);
    start(() => game.stop(), game);
  },
  host(wire) {
    const friend = new Remote(wire), game = new Game([new Human('alone'), friend], [screen, friend]);
    wire.onMessage = (message) => friend.receive(message as FromGuest);
    online(wire, () => game.stop());
  },
  guest(wire) {
    const guest = new Guest(wire, screen, new Human('alone'));
    wire.onMessage = (message) => guest.receive(message as FromHost);
    online(wire, () => guest.stop());
  },
});

listen($('pad'));
listenForGesture();
$('quit').onclick = () => home();
$('pause').onclick = () => pause(true);
$('resume').onclick = () => pause(false);
addEventListener('keydown', (e) => {
  if ((e.code === 'KeyP' || e.code === 'Escape') && local && !e.repeat) pause(!local.paused);
});
document.addEventListener('visibilitychange', () => document.hidden && pause(true));
// Espace agit dans le jeu, il ne rappuie pas sur le dernier bouton cliqué.
document.addEventListener('click', (e) => (e.target as Element).closest<HTMLElement>('nav button, #menu button')?.blur());

const tellSound = () => ($('sound').textContent = settings.data.sound ? 'Son : oui' : 'Son : non');
$('sound').onclick = () => {
  toggleSound();
  tellSound();
};
tellSound();
$('version').textContent = `proto ${__VERSION__}`;
journal.onNote = () => ($('version').textContent = `proto ${__VERSION__}, erreur notée`);
clock.start();
