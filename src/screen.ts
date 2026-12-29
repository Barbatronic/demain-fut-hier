import { sound } from './audio';
import { clock } from './clock';
import type { Audience } from './game';
import { ARENA, RULES } from './rules';
import type { GameEvent, World } from './world';

const COLORS = ['#f0a04b', '#7cc4b8'];
interface Ring { x: number; y: number; who: number; age: number }

/**
 * L'écran de ce navigateur. Il lit le monde et ne le change jamais.
 * Pour passer en 3D, c'est le seul fichier à remplacer.
 */
export class Screen implements Audience {
  private world: World | null = null;
  private rings: Ring[] = [];
  private brush: CanvasRenderingContext2D;

  constructor(private canvas: HTMLCanvasElement) {
    this.brush = canvas.getContext('2d')!;
    const fit = () => {
      const scale = Math.min(innerWidth / ARENA.width, innerHeight / ARENA.height), sharp = Math.min(devicePixelRatio, 2);
      canvas.style.width = `${ARENA.width * scale}px`;
      canvas.style.height = `${ARENA.height * scale}px`;
      canvas.width = Math.max(1, Math.round(ARENA.width * scale * sharp));
      canvas.height = Math.max(1, Math.round(ARENA.height * scale * sharp));
    };
    fit();
    addEventListener('resize', fit);
    clock.beats.add(() => {
      for (const r of this.rings) r.age++;
      this.rings = this.rings.filter((r) => r.age < 40);
    });
    clock.frames.add(() => this.draw());
  }

  state(world: World, events: GameEvent[]) {
    this.world = world;
    for (const { kind, who, x, y } of events) {
      sound[kind]();
      this.rings.push({ x, y, who, age: 0 });
    }
  }

  clear() {
    this.world = null;
    this.rings = [];
  }

  private draw() {
    const { brush, canvas, world } = this, scale = canvas.width / ARENA.width;
    brush.setTransform(scale, 0, 0, scale, 0, 0);
    brush.fillStyle = '#22343c';
    brush.fillRect(0, 0, ARENA.width, ARENA.height);
    brush.strokeStyle = '#2d444e';
    brush.lineWidth = 2;
    brush.beginPath();
    for (let x = 80; x < ARENA.width; x += 80) brush.moveTo(x, 0), brush.lineTo(x, ARENA.height);
    for (let y = 80; y < ARENA.height; y += 80) brush.moveTo(0, y), brush.lineTo(ARENA.width, y);
    brush.stroke();
    if (!world) return;
    for (const { x, y, who, age } of this.rings) {
      brush.globalAlpha = 1 - age / 40;
      brush.strokeStyle = COLORS[who];
      brush.lineWidth = 6;
      brush.beginPath();
      brush.arc(x, y, RULES.radius + age * 3, 0, Math.PI * 2);
      brush.stroke();
    }
    brush.globalAlpha = 1;
    world.bodies.forEach((b, i) => {
      brush.fillStyle = COLORS[i];
      brush.beginPath();
      brush.arc(b.x, b.y, RULES.radius, 0, Math.PI * 2);
      brush.fill();
    });
  }
}
