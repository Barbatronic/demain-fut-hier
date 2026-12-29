/** Tous les réglages du jeu, au même endroit. Vitesses en pixels par battement (60 par seconde). */
export const ARENA = { width: 1280, height: 720 } as const;
export const RULES = {
  radius: 26,
  push: 0.9,
  /** Part de la vitesse gardée à chaque battement. */
  glide: 0.86,
  /** Battements entre deux actions. */
  rest: 18,
} as const;
