# Implementation Plan - Beer Tasting Experience App (biereNote)

Création d'une application web complète (React frontend + Node.js/Express backend) pour enregistrer, consulter, modifier et supprimer des expériences de dégustation de bières. L'application extrait automatiquement la date et la localisation depuis les métadonnées EXIF des photos téléversées.

## User Review Required

> [!NOTE]
> - **Emplacement du projet** : Le projet est créé sous WSL2 Ubuntu dans le dossier `~/perso/biereNote` (`/home/efassel/perso/biereNote`).
> - **Environnement Execution** : Node v22.20.0 sous WSL2 (Ubuntu).
> - **Base de données** : Utilisation de SQLite (`sqlite3`), une base de données fichier légère sans installation de serveur externe nécessaire.
> - **Stockage d'images** : Sauvegarde locale dans un dossier `uploads/` côté backend, servi de manière statique vers le frontend.
> - **Extraction EXIF** : Utilisation du package `exifr` pour lire la date d'origine (`DateTimeOriginal`) et les coordonnées GPS (`latitude`, `longitude`) au moment du choix de l'image pour pré-remplir le formulaire.

---

## Proposed Architecture

### Backend (Node.js / Express / SQLite)
- **Serveur Express** : REST API sur le port 5000.
- **Base de données SQLite** : Fichier `biere_experiences.db` contenant la table `experiences` :
  - `id` (INTEGER PRIMARY KEY)
  - `brand` (TEXT - Marque de bière)
  - `photo_url` (TEXT - Chemin relatif de la photo stockée)
  - `date` (TEXT - Date de dégustation)
  - `location` (TEXT - Lieu)
  - `comment` (TEXT - Commentaire / Notes de dégustation)
  - `companions` (TEXT - Avec qui la bière a été dégustée)
  - `rating` (INTEGER - Note de 1 à 5 étoiles)
  - `format` (TEXT - Bouteille, Canette, Pression)
  - `author` (TEXT - Personne effectuant la saisie)
  - `created_at` (TIMESTAMP)
- **Multer** : Middleware de gestion d'upload d'images vers `backend/uploads/`.
- **Extraction EXIF / Reverse Geocoding** : Endpoint helper `/api/extract-metadata` et client-side fallback via `exifr`.

### Frontend (React + Vite + Vanilla CSS Premium)
- **Design System** : Thème ambré/chaleureux moderne "Craft Beer", mode sombre raffiné, effets glassmorphism, micro-animations, cartes d'expériences interactives, sélecteur d'étoiles interactif et badges (Bouteille / Canette / Pression).
- **Formulaire d'ajout / modification (Modal)** :
  - Zone de dépôt d'image (Drag & Drop + file picker) avec aperçu direct.
  - Détection automatique EXIF (Alerte et pré-remplissage auto de la Date et du Lieu dès l'import de la photo).
  - Champ de note par étoiles interactif (1 à 5).
  - Boutons de choix de format (Bouteille 🍾, Canette 🥫, Pression 🍺).
  - Saisie auteur, compagnons, lieu, date, commentaire et marque.
- **Tableau de bord & Liste** :
  - Statistiques rapides en haut (Nombre total de bières dégustées, note moyenne, format préféré).
  - Filtres par mot-clé (marque, lieu, auteur), par note (ex. 4+ étoiles) et par format.
  - Cartes de dégustation élégantes avec vue plein écran de la photo, badge de format, étoiles dorées, lieu et date.

---

## Verification Plan

### Automated / Syntax Tests
1. Vérification du démarrage du serveur Express backend.
2. Validation du build Vite / React frontend sans erreur.

### Manual Verification
1. **Création d'une expérience** avec photo (test de l'extraction EXIF automatique date & lieu).
2. **Consultation de la liste** et filtrage par recherche / note / format.
3. **Modification d'une expérience** existante (changement de note, de texte ou d'image).
4. **Suppression d'une expérience** (vérification du nettoyage du fichier photo et du statut DB).
