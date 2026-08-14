const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config({ path: path.join(__dirname, '../.env') });

let dbAsync;

const useTurso = Boolean(process.env.TURSO_DATABASE_URL);

if (useTurso) {
  console.log('⚡ Utilisation de la base de données Turso Cloud:', process.env.TURSO_DATABASE_URL);
  const { createClient } = require('@libsql/client');
  const client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
  });

  dbAsync = {
    all: async (sql, params = []) => {
      const res = await client.execute({ sql, args: params });
      return res.rows.map(row => ({ ...row }));
    },

    get: async (sql, params = []) => {
      const res = await client.execute({ sql, args: params });
      if (!res.rows || res.rows.length === 0) return null;
      return { ...res.rows[0] };
    },

    run: async (sql, params = []) => {
      const res = await client.execute({ sql, args: params });
      return {
        id: res.lastInsertRowid !== undefined ? Number(res.lastInsertRowid) : 0,
        changes: res.rowsAffected
      };
    }
  };
} else {
  const sqlite3 = require('sqlite3').verbose();
  const dbPath = path.join(__dirname, 'biere_experiences.db');

  const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Erreur lors de la connexion à la base SQLite locale :', err.message);
    } else {
      console.log('📁 Connexion à la base SQLite locale :', dbPath);
    }
  });

  dbAsync = {
    all: (sql, params = []) => {
      return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      });
    },

    get: (sql, params = []) => {
      return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
    },

    run: (sql, params = []) => {
      return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, changes: this.changes });
        });
      });
    }
  };
}

// Initialisation de la table d'expériences
async function initDatabase() {
  const createSql = `
    CREATE TABLE IF NOT EXISTS experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand TEXT NOT NULL,
      photo_url TEXT,
      date TEXT,
      location TEXT,
      latitude REAL,
      longitude REAL,
      comment TEXT,
      companions TEXT,
      rating INTEGER DEFAULT 5,
      format TEXT DEFAULT 'bouteille',
      author TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;
  try {
    await dbAsync.run(createSql);
    // Align columns for existing database
    try { await dbAsync.run('ALTER TABLE experiences ADD COLUMN latitude REAL'); } catch (e) {}
    try { await dbAsync.run('ALTER TABLE experiences ADD COLUMN longitude REAL'); } catch (e) {}
    console.log('Table experiences prête (avec support géolocalisation latitude/longitude).');
  } catch (err) {
    console.error('Erreur lors de l initialisation de la table experiences :', err.message || err);
  }
}

initDatabase();

module.exports = dbAsync;
