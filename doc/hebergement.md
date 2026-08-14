# 🌐 Guide d'Hébergement de biereNote

Ce document présente les différentes stratégies d'hébergement adaptées au projet **biereNote** (React frontend + Express backend + SQLite + stockage d'images local ou Cloudinary).

---

## 🔍 Spécificités & Architecture Hybride (Local & Cloud)

L'application **biereNote** est conçue avec une **architecture hybride** :

- 🏠 **En mode Local (Développement & Test)** :
  - **Base de données** : SQLite locale (`backend/biere_experiences.db`).
  - **Stockage photos** : Fichiers stockés sur le disque dans `backend/uploads/`.
  - **Serveur** : Express écoutant sur `http://localhost:5000` + Vite sur `http://localhost:5173`.
  - **Avantage** : Fonctionne instantanément sans aucune variable d'environnement ni inscription cloud !

- ⚡ **En mode Cloud Serverless (Option 3 - Production)** :
  - **Base de données** : **Turso** (SQLite cloud serverless distribué haute disponibilité).
  - **Stockage photos** : **Cloudinary** (CDN d'images cloud).
  - **Hébergement** : **Vercel** (Frontend React + API Serverless via `api/index.js`).
  - **Avantage** : Infrastructure **100% gratuite**, aucun serveur à gérer, persistance absolue.

---

## ⚡ Option 3 : Cloud Serverless (Vercel + Cloudinary + Turso) — *Guide de Déploiement Pas à Pas*

Cette solution permet d'héberger l'application gratuitement sur Vercel tout en conservant SQLite grâce à **Turso** et la gestion des médias via **Cloudinary**.

### 1. Configuration de Turso (SQLite Cloud)
1. Téléchargez la CLI Turso : `curl -sL https://get.tur.so | bash`
2. Connectez-vous ou créez un compte : `turso auth signup` / `turso auth login`
3. Créez une base de données : `turso db create biere-note-db`
4. Obtenez l'URL de la base : `turso db show biere-note-db --url` (ex: `libsql://biere-note-db-username.turso.io`)
5. Générez un jeton d'authentification : `turso db tokens create biere-note-db`

### 2. Configuration de Cloudinary (Stockage d'Images Cloud)
1. Créez un compte gratuit sur [Cloudinary](https://cloudinary.com/).
2. Dans le Dashboard, récupérez vos identifiants :
   - `Cloud Name`
   - `API Key`
   - `API Secret`

### 3. Déploiement sur Vercel
1. Poussez votre projet sur un dépôt Git (GitHub, GitLab, ou Bitbucket).
2. Connectez-vous sur [Vercel](https://vercel.com/) et cliquez sur **Add New Project**.
3. Importez votre dépôt **biereNote**.
4. Configurez les **Environment Variables** dans l'interface Vercel :
   - `TURSO_DATABASE_URL` = `libsql://biere-note-db-username.turso.io`
   - `TURSO_AUTH_TOKEN` = `<votre_token_turso>`
   - `CLOUDINARY_CLOUD_NAME` = `<votre_cloud_name>`
   - `CLOUDINARY_API_KEY` = `<votre_api_key>`
   - `CLOUDINARY_API_SECRET` = `<votre_api_secret>`
5. Cliquez sur **Deploy**. Vercel construira le frontend Vite et déploiera l'API serverless sur `/api/*`.

---

## 🚀 Option 1 : VPS Linux (OVHcloud, Hetzner, Scaleway, DigitalOcean)

Option classique pour exécuter en mode local/serveur privé avec SQLite fichier et dossiers `uploads/`.

- **Coût estimé** : ~3 € - 5 € / mois.
- **Environnement** : Serveur Linux privé virtuel (Ubuntu LTS).
- **Stack** : Docker Compose ou PM2 + Nginx reverse proxy + SSL Let's Encrypt.

---

## ☁️ Option 2 : PaaS Clé en main (Render ou Railway)

Pour héberger sur Render ou Railway avec un disque persistant attaché.

- **Frontend** : Déploiement en *Static Site* gratuit.
- **Backend** : Service Node.js avec **Persistent Volume** monté sur `/uploads` et le dossier SQLite.

---

## 📊 Tableau Comparatif

| Option | Coût mensuel | Complexité | Configuration requise | Persistance des données |
| :--- | :--- | :--- | :--- | :--- |
| **Local (Dev / Test)** | 0 € | Nulle | ❌ Aucune variable env | ✅ SQLite local (`.db`) + `uploads/` |
| **1. VPS Linux (OVH/Hetzner)** | ~3 € - 5 € | Moyenne | Configuration Nginx/PM2 | ✅ Native sur disque VPS |
| **2. Render / Railway** | ~5 $ | Faible | Attacher un volume persistant | ✅ Via disque virtuel attaché |
| **3. Serverless (Vercel + Cloudinary + Turso)** | **0 €** | Faible | Set 5 variables d'environnement | ✅ Déléguée au Cloud (Turso + Cloudinary) |
