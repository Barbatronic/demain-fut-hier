import { settings } from './settings';

/** Tous les sons sont fabriqués ici, sans fichier. */
let context: AudioContext | null = null, master: GainNode;

function wake() {
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.connect(context.destination);
    level();
  }
  if (context.state === 'suspended') void context.resume();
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
  /** Une carte se retourne ou vient au milieu. */
  retourner: () => note(520, 0.07, 0.12, 0, 'triangle', 1.7),
  /** Un événement s'inscrit sur la frise : un tic d'horloge. */
  evenement: () => note(1500, 0.05, 0.04, 0, 'square', 0.6),
  /** On remonte le temps. */
  voyage: () => note(620, 0.14, 0.7, 0, 'sine', 0.25),
  /** Le passé vient de changer. */
  changer: () => [330, 415, 554].forEach((f, i) => note(f, 0.1, 0.35, i * 0.07, 'triangle')),
  /** Bilan d'un voyage : trois notes qui montent, ou deux qui descendent. */
  bilan: (mieux: boolean) => (mieux ? [392, 494, 659] : [330, 247]).forEach((f, i) => note(f, 0.12, 0.5, i * 0.13, 'triangle')),
};
