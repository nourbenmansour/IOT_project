# PlantAqua — Site web (tableau de bord)

Tableau de bord React + Vite + TypeScript : état de la plante, vanne, courbes, historique des arrosages, seuils par plante, maquette du scanner de plante.

## Prérequis

- [Node.js LTS](https://nodejs.org) (vérifier : `node -v` et `npm -v`)
- Python 3 (seulement pour la base de données et le simulateur)

## Lancer le site seul (le plus simple)

```bash
cd web
npm install      # une seule fois
npm run dev
```

Ouvrir http://localhost:5173

Si l'API n'est pas lancée, le site passe automatiquement en **données simulées** : tout fonctionne pour une démonstration.

> Lancer les commandes `npm` **dans le dossier `web/`**, pas à la racine du projet (il n'y a pas de `package.json` à la racine).

## Lancer avec les vraies données (site + API + simulateur)

Ouvrir trois terminaux, à partir de la racine du projet.

**0. Créer la base (une seule fois)**

```bash
python -c "import sqlite3; c=sqlite3.connect('plantaqua.db'); c.executescript(open('ia/schema.sql').read()); c.commit()"
```

**1. API NestJS** — http://localhost:3000

```bash
cd api
npm install      # une seule fois
npm run start:dev
```

**2. Site** — http://localhost:5173

```bash
cd web
npm install      # une seule fois
npm run dev
```

**3. Données** — au choix :

```bash
# sans carte : faux Arduino qui écrit dans la base
pip install pyserial        # une seule fois (inutile pour le simulateur seul)
python ia/simuler.py

# avec la vraie carte Arduino branchée en USB
python ia/serie.py COM3     # remplacer COM3 par le port de la carte
```

## Utilisation

| Page | Contenu |
|---|---|
| Tableau de bord | Humidité du sol, température, humidité de l'air, pluie prévue, vanne, décision du système, alertes, retour « trop tôt / trop tard » |
| Courbes | Historique 6 h à 7 jours, seuil, moments d'arrosage |
| Arrosages | Historique et origine (règle, IA, manuel) |
| Plantes | Réglage du seuil d'arrosage de chaque plante |
| Scanner | Maquette de l'identification de plante par photo (modèle IA non branché) |

- **Arroser** : maintenir le bouton « Maintenir pour arroser » environ 1 seconde.
- **Thème** : bouton ☀️ / 🌙 en haut à droite.
- **Palette de commandes** : `Ctrl + K`.

## Configuration

Les paramètres sont regroupés dans `src/config.ts` :

- URL de l'API : variable `VITE_API_URL` (par défaut `http://localhost:3000`)
- Durée max d'arrosage et délai minimum (affichage des garde-fous)
- Fréquence de rafraîchissement (5 s)



