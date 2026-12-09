// MAQUETTE de la partie IA (non développée ici, à brancher par l'équipe IA).
// Contrat prévu : POST /ia/identifier (image) -> { espece, confiance, arrosage: { niveau, seuilHumidite } }
//  - identification : modèle Hugging Face "oo2223/PlantID-Recognizer" (~500 espèces)
//  - besoins en eau : base de règles ou API Perenual (https://perenual.com/docs/api)
export type Espece = { nom: string; emoji: string; niveau: 'faible' | 'modéré' | 'élevé'; seuilHumidite: number; conseil: string };

export const ESPECES: Espece[] = [
  { nom: 'Cactus', emoji: '🌵', niveau: 'faible', seuilHumidite: 15, conseil: 'Arroser rarement, laisser sécher complètement.' },
  { nom: 'Aloe vera', emoji: '🪴', niveau: 'faible', seuilHumidite: 18, conseil: 'Substrat sec entre deux arrosages.' },
  { nom: 'Sansevieria', emoji: '🪴', niveau: 'faible', seuilHumidite: 20, conseil: 'Très tolérante à la sécheresse.' },
  { nom: 'Monstera', emoji: '🌿', niveau: 'modéré', seuilHumidite: 40, conseil: 'Garder légèrement humide, sans excès.' },
  { nom: 'Pothos', emoji: '🌿', niveau: 'modéré', seuilHumidite: 38, conseil: 'Arroser quand le dessus du substrat sèche.' },
  { nom: 'Ficus', emoji: '🌳', niveau: 'modéré', seuilHumidite: 40, conseil: 'Arrosage régulier, éviter l’eau stagnante.' },
  { nom: 'Orchidée', emoji: '🌸', niveau: 'modéré', seuilHumidite: 45, conseil: 'Arrosages espacés mais complets.' },
  { nom: 'Basilic', emoji: '🌱', niveau: 'élevé', seuilHumidite: 55, conseil: 'Substrat toujours frais.' },
  { nom: 'Menthe', emoji: '🌱', niveau: 'élevé', seuilHumidite: 60, conseil: 'Aime l’humidité constante.' },
  { nom: 'Lavande', emoji: '💜', niveau: 'faible', seuilHumidite: 22, conseil: 'Sol drainé, peu d’eau.' },
];

/** Simule l'identification (déterministe selon le fichier). Remplacer par l'appel API réel. */
export async function identifier(file: File): Promise<{ espece: Espece; confiance: number }> {
  await new Promise((r) => setTimeout(r, 1400));
  const h = [...file.name].reduce((a, c) => a + c.charCodeAt(0), file.size);
  return { espece: ESPECES[h % ESPECES.length], confiance: 78 + (h % 19) };
}
