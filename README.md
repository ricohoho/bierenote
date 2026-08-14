# 🍺 biereNote - Journal de Dégustation de Bières

**biereNote** est une application web complète (React frontend + Node.js/Express backend) permettant d'enregistrer, consulter, modifier et supprimer vos dégustations de bières avec **extraction automatique des métadonnées EXIF (date et géolocalisation GPS)** à partir des photos.

---

## 🚀 Démarrage Rapide

### Prérequis
- Node.js (v18+) & npm (sur Linux/WSL Ubuntu ou macOS/Windows)

### 1. Démarrer le Backend (API Express + SQLite)
```bash
cd backend
npm install   # Si ce n'est pas déjà fait
npm start
```
*Le serveur REST écoute sur `http://localhost:5000` et crée le fichier SQLite `biere_experiences.db`.*

### 2. Démarrer le Frontend (React + Vite)
Dans une autre fenêtre de terminal :
```bash
cd frontend
npm install   # Si ce n'est pas déjà fait
npm run dev
```
*L'application web est accessible sur `http://localhost:5173`.*

---

## ✨ Fonctionnalités Principales

- 📸 **Photo & Extraction EXIF automatique** : Importez une photo de votre bière ; la date de prise de vue et la localisation géographique (ville/pays via GPS) sont automatiquement détectées et pré-remplies.
- ⭐ **Évaluation par étoiles** : Notez chaque bière de 1 à 5 étoiles.
- 🍺 **Format de dégustation** : Distinguez le type d'emballage : **Bouteille 🍾**, **Canette 🥫**, ou **Pression 🍺**.
- 👥 **Informations sociales & Auteur** : Saisissez qui effectue la saisie et avec quels compagnons vous partagiez la bière.
- 📍 **Date & Lieu** : Horodatage précis et lieu de dégustation.
- 📝 **Notes gustatives** : Espace pour vos commentaires et impressions.
- 📊 **Tableau de bord & Filtres** : Statistiques instantanées (note moyenne, format préféré) et filtres par mot-clé, format ou note minimales.
- 💾 **Base de données légère & Stockage local** : Données conservées dans SQLite et images stockées dans `backend/uploads/`.

---

## 📚 Documentation du Projet

La documentation technique détaillée se trouve dans le sous-dossier [`doc/`](./doc/) :

- 📋 [Plan d'Implémentation (`doc/implementation_plan.md`)](./doc/implementation_plan.md) : Choix d'architecture, structure de la base de données SQLite et composants.
- 📖 [Guide & Walkthrough (`doc/walkthrough.md`)](./doc/walkthrough.md) : Manuel d'utilisation, détails des endpoints API REST et résultats de vérification.
- 🌐 [Guide d'Hébergement (`doc/hebergement.md`)](./doc/hebergement.md) : Comparatif des options d'hébergement (VPS, Render/Railway, Serverless Cloud).

---

## 🛠️ Stack Technique

- **Frontend** : React 18, Vite, Lucide React (icônes), `exifr` (client-side EXIF), Vanilla CSS moderne avec thème sombres et ambré.
- **Backend** : Node.js, Express, Multer (gestion des fichiers multipart/form-data), SQLite (`sqlite3`), `exifr` (server-side EXIF), OpenStreetMap Nominatim (géocodage inverse).
