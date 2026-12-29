import { settings } from './settings';

/** Tous les sons sont fabriqués ici, sans fichier. */
let context: AudioContext | null = null, master: GainNode, halted = false;

function wake() {
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.connect(context.destination);
    level();
  }
  if (!halted && context.state === 'suspended') void context.resume();
}
function level() {
  if (context) master.gain.value = settings.data.sound ? 0.8 : 0;
}
/** Un navigateur ne laisse jouer du son qu'après un premier geste. Sur iPhone, au lever du doigt. */
export const listenForGesture = () => {
  for (const gesture of ['pointerdown', 'keydown', 'touchend']) addEventListener(gesture, wake);
};
export function toggleSound() {
  settings.change({ sound: !settings.data.sound });
  level();
}
/** En pause, plus rien ne s'entend. */
export function halt(on: boolean) {
  halted = on;
  if (context) void (on ? context.suspend() : context.resume());
}

function note(frequency: number, volume: number, long: number, at = 0, type: OscillatorType = 'sine', slide = 1) {
  if (!context) return;
  const t = context.currentTime + at, tone = context.createOscillator(), gain = context.createGain();
  tone.type = type;
  tone.frequency.setValueAtTime(frequency, t);
  tone.frequency.exponentialRampToValueAtTime(frequency * slide, t + long);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
  tone.connect(gain).connect(master);
  tone.start(t);
  tone.stop(t + long);
}

export const sound = {
  act: () => note(330, 0.2, 0.2, 0, 'triangle', 1.6),
  alt: () => note(440, 0.2, 0.3, 0, 'triangle', 0.5),
};
