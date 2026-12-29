import { describe, expect, it } from 'vitest';
import { isCode, newCode, readCode, spell } from '../src/duo/link';
import { readKeys } from '../src/duo/messages';
import { ARENA, RULES } from '../src/rules';
import { KEY, World, newWorld, step } from '../src/world';

const play = (world: World, ticks: number, ...keys: number[]) => Array.from({ length: ticks }, () => step(world, keys)).flat();

describe('un battement', () => {
  it('déplace seulement celui qui appuie', () => {
    const world = newWorld(2), before = structuredClone(world);
    play(world, 30, KEY.right);
    expect(world.bodies[0].x).toBeGreaterThan(before.bodies[0].x);
    expect(world.bodies[1].x).toBe(before.bodies[1].x);
  });
  it('ne va pas plus vite en diagonale', () => {
    const straight = newWorld(1), across = newWorld(1);
    play(straight, 20, KEY.right);
    play(across, 20, KEY.right | KEY.down);
    expect(Math.hypot(across.bodies[0].vx, across.bodies[0].vy)).toBeCloseTo(straight.bodies[0].vx);
  });
  it("reste dans l'arène", () => {
    const world = newWorld(1);
    play(world, 600, KEY.left | KEY.up);
    expect(world.bodies[0]).toMatchObject({ x: RULES.radius, y: RULES.radius });
    play(world, 600, KEY.right | KEY.down);
    expect(world.bodies[0]).toMatchObject({ x: ARENA.width - RULES.radius, y: ARENA.height - RULES.radius });
  });
  it("n'agit qu'une fois par appui, même en gardant la touche", () => {
    expect(play(newWorld(1), 120, KEY.act)).toHaveLength(1);
  });
});

it('une partie copiée puis rejouée avec les mêmes commandes donne le même résultat', () => {
  const world = newWorld(2), keys = Array.from({ length: 200 }, (_, i) => [(i * 7) & 63, (i * 13) & 63]);
  for (const k of keys.slice(0, 100)) step(world, k);
  const copy: World = JSON.parse(JSON.stringify(world));
  for (const k of keys.slice(100)) expect(step(copy, k)).toEqual(step(world, k));
  expect(copy).toEqual(world);
});

describe('jeu en ligne', () => {
  it('relit un code dicté ou un lien collé', () => {
    const code = newCode();
    expect(isCode(code)).toBe(true);
    expect(readCode(spell(code))).toBe(code);
    expect(readCode(`https://exemple.fr/jeu/?ami=${code}`)).toBe(code);
  });
  it('ne garde que les touches connues', () => {
    expect(readKeys(1023)).toBe(63);
    expect(readKeys('63')).toBe(0);
  });
});
