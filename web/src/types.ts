export type Mesure = {
  id: number;
  horodatage: string;
  humiditeSol: number | null;
  temperature: number | null;
  humiditeAir: number | null;
  pluiePrevue: number | null;
};

export type Arrosage = {
  id: number;
  horodatage: string;
  dureeS: number;
  source: 'regle' | 'ia' | 'manuel';
};

export type Plante = {
  id: number;
  nom: string;
  profil: 'grasse' | 'interieur' | 'aromatique';
  seuilHumidite: number;
};

export type Commande = { id: number; type: 'ouvrir' | 'fermer'; statut: 'en_attente' | 'executee' };
