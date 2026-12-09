PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS plantes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nom TEXT NOT NULL,
  profil TEXT NOT NULL CHECK (profil IN ('grasse','interieur','aromatique')),
  seuil_humidite REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS mesures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  horodatage TEXT NOT NULL,
  humidite_sol REAL,
  temperature REAL,
  humidite_air REAL,
  pluie_prevue REAL
);
CREATE INDEX IF NOT EXISTS idx_mesures_horodatage ON mesures(horodatage);

CREATE TABLE IF NOT EXISTS arrosages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  horodatage TEXT NOT NULL,
  duree_s INTEGER NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('regle','ia','manuel'))
);

CREATE TABLE IF NOT EXISTS commandes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK (type IN ('ouvrir','fermer')),
  statut TEXT NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente','executee')),
  cree_le TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mesure_id INTEGER NOT NULL REFERENCES mesures(id),
  avis TEXT NOT NULL CHECK (avis IN ('trop_tot','trop_tard'))
);

INSERT INTO plantes (nom, profil, seuil_humidite)
SELECT * FROM (VALUES ('Cactus','grasse',15), ('Monstera','interieur',40), ('Basilic','aromatique',35))
WHERE NOT EXISTS (SELECT 1 FROM plantes);
