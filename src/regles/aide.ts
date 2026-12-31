/** Les textes de la page d'ouverture, de l'aide et du bandeau de la première lecture. */
export const ACCROCHE = "Retourne dans le passé d'une ville volante et change son histoire.";

export const BANDEAU = {
  titre: 'Relecture et analyse du flux temporel en cours...',
  texte: 'Regarde ce qui arrive à ta ville sans toi. Tu pourras ensuite changer son passé.',
};

export const AIDE: { titre: string; texte: string }[] = [
  { titre: 'Ton but', texte: "Tu tires trois cartes. Elles disent à quoi ta ville doit ressembler en 2100. Le pourcentage sous chaque carte montre si la ville s'en approche. Fais-les monter le plus haut possible." },
  { titre: 'Regarde', texte: "L'histoire de ta ville défile d'abord toute seule, de 1800 à 2100. Tu n'as rien à faire." },
  { titre: 'Retourne dans le passé', texte: "Choisis un événement sur la frise ou dans la ville, puis décide qu'il s'est passé autre chose. Les accidents, en jaune, ne se changent pas." },
  { titre: 'Vois ce que ça donne', texte: "Un seul changement peut modifier toute la suite. En 2100, un bilan te dit si tu as fait mieux ou moins bien. S'il te reste des voyages, tu peux repartir." },
  { titre: 'Le temps et le score', texte: "Le chrono démarre à ton premier retour dans le passé. Chaque pour cent rapporte 10 points, chaque carte à 100\u00a0% en rapporte 500 de plus, et chaque seconde restante un point. Seul ton meilleur bilan compte." },
  { titre: 'Le code de partie', texte: 'Le même code redonne toujours les mêmes cartes et la même histoire. Donne le tien à un ami pour comparer vos scores.' },
];
