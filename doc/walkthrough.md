# Walkthrough - biereNote Application

L'application **biereNote** est un journal de dégustation de bières complet avec frontend React (Vite) et backend Node.js (Express + SQLite). Elle intègre l'extraction automatique des métadonnées EXIF (date & lieu GPS) à partir des photos téléversées.

---

## 🌟 Fonctionnalités Implémentées

1. **Champs de dégustation complets** :
   - 📸 **Photo de la bière** : Stockée sur disque dans le dossier `backend/uploads/`.
   - 🏷️ **Marque** : Nom de la bière ou de la brasserie.
   - ⭐ **Note (1 à 5 étoiles)** : Sélecteur d'étoiles interactif ambré.
   - 🍺 **Format de dégustation** : Badges distincts pour **Bouteille 🍾**, **Canette 🥫**, ou **Pression 🍺**.
   - 📅 **Date & Heure** : Remplissage manuel ou **détection automatique via EXIF**.
   - 📍 **Lieu** : Saisie libre ou **géolocalisation GPS inversée depuis la photo**.
   - 👥 **Compagnons** : Avec qui la bière a été dégustée.
   - ✍️ **Auteur** : Nom de la personne effectuant la saisie (sauvegardé en mémoire locale).
   - 📝 **Commentaires** : Notes gustatives (amertume, arômes, robe, mousse...).

2. **Extraction EXIF Automatique** (client-side + backend fallback) :
   - Dès la sélection d'une photo dans le formulaire, `exifr` lit `DateTimeOriginal` et les coordonnées `latitude` / `longitude`.
   - Si des coordonnées GPS sont trouvées, une géolocalisation inversée (via Nominatim) convertit la latitude/longitude en nom de ville/pays (ex: *Paris, France*).

3. **Tableau de Bord & Statistiques** :
   - Indicateurs en haut de page : nombre de bières dégustées, note moyenne, format favori et lieux uniques explorés.
   - Barre de recherche instantanée (filtrage par marque, lieu, auteur, compagnons, commentaires).
   - Filtre par format de dégustation (Bouteille / Canette / Pression) et par note d'étoiles.

---

## 📁 Structure du Projet

Le projet a été créé dans votre VM Ubuntu WSL2 sous **`~/perso/biereNote`** (`/home/efassel/perso/biereNote`) :

```
~/perso/biereNote/
├── backend/
│   ├── database.js          # Connexion SQLite & requêtes asynchrones
│   ├── exifHelper.js        # Extraction EXIF & reverse geocoding
│   ├── server.js            # API REST Express & upload Multer
│   ├── uploads/             # Stockage local des photos
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Composant racine React
│   │   ├── index.css        # Design System ambré / mode sombre
│   │   └── components/
│   │       ├── Navbar.jsx
│   │       ├── StatsSummary.jsx
│   │       ├── FilterBar.jsx
│   │       ├── ExperienceCard.jsx
│   │       ├── ExperienceModal.jsx
│   │       ├── StarRating.jsx
│   │       └── PhotoViewerModal.jsx
│   ├── index.html
│   └── package.json
└── doc/
    ├── implementation_plan.md
    └── walkthrough.md
```

---

## 🚀 Comment Lancer l'Application

Dans votre terminal WSL (Ubuntu VM) :

### 1. Démarrer le Backend Express (Port 5000)
```bash
cd ~/perso/biereNote/backend
npm start
```
*Le serveur s'exécute sur `http://localhost:5000` et crée automatiquement la base de données `biere_experiences.db`.*

### 2. Démarrer le Frontend React Vite (Port 5173)
Dans un second terminal WSL :
```bash
cd ~/perso/biereNote/frontend
npm run dev
```
*Ouvrez votre navigateur sur `http://localhost:5173`.*

---

## 🧪 Tests de Vérification Effectués

- [x] Initialisation SQLite & création de la table `experiences`.
- [x] Insertion d'expériences de test via API REST (`Chimay Bleue`, `BrewDog Punk IPA`, `Duvel 6,66%`).
- [x] Filtrage dynamique par format (`canette`, `pression`, `bouteille`) et par note.
- [x] Validation du build de production Vite sans avertissements ni erreurs (`npm run build`).
