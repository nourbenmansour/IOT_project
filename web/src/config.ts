// Paramètres regroupés (cf. cahier des charges, maintenabilité).
// Les limites F5 sont celles du firmware : ici elles servent seulement à l'affichage.
export const CONFIG = {
  apiBase: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  refreshMs: 5000,
  dureeMaxS: 30, // F5 : durée max d'un arrosage
  delaiMinMin: 60, // F5 : délai minimum entre deux arrosages
  mesureEveryMin: 5, // F1
  capteurSilencieuxMin: 15, // F10 : alerte si aucune mesure depuis X min
};

export const PROFILES = {
  grasse: { label: 'Plante grasse', emoji: '🌵', min: 5, max: 40 },
  interieur: { label: "Plante d'intérieur", emoji: '🪴', min: 20, max: 70 },
  aromatique: { label: 'Aromatique', emoji: '🌿', min: 20, max: 65 },
} as const;

export const SOURCES = {
  regle: { label: 'Règle', color: 'var(--c-regle)' },
  ia: { label: 'IA', color: 'var(--c-ia)' },
  manuel: { label: 'Manuel', color: 'var(--c-manuel)' },
} as const;
