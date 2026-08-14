const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const db = require('./database');
const { extractMetadata } = require('./exifHelper');

require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Setup Cloudinary if credentials are configured
const useCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (useCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log('☁️ Stockage des images Cloudinary activé.');
} else {
  console.log('📁 Stockage des images local (uploads/) activé.');
}

// Local uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Memory storage for Multer
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB max file size
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// Helper: Save photo (Cloudinary if configured, local disk otherwise)
async function savePhoto(file) {
  if (!file) return null;

  if (useCloudinary) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'biereNote' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      );
      uploadStream.end(file.buffer);
    });
  } else {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname) || '.jpg';
    const filename = 'beer-' + uniqueSuffix + ext;
    const filePath = path.join(uploadsDir, filename);
    await fs.promises.writeFile(filePath, file.buffer);
    return '/uploads/' + filename;
  }
}

// Helper: Delete photo (Cloudinary if configured, local disk otherwise)
async function deletePhoto(photoUrl) {
  if (!photoUrl) return;

  if (photoUrl.includes('cloudinary.com') && useCloudinary) {
    try {
      const parts = photoUrl.split('/upload/');
      if (parts.length >= 2) {
        let pathAfterUpload = parts[1].replace(/^v\d+\//, '');
        const dotIndex = pathAfterUpload.lastIndexOf('.');
        if (dotIndex !== -1) {
          pathAfterUpload = pathAfterUpload.substring(0, dotIndex);
        }
        await cloudinary.uploader.destroy(pathAfterUpload);
      }
    } catch (err) {
      console.error('Erreur suppression Cloudinary:', err.message);
    }
  } else if (photoUrl.startsWith('/uploads/')) {
    const localPath = path.join(__dirname, photoUrl);
    if (fs.existsSync(localPath)) {
      try {
        fs.unlinkSync(localPath);
      } catch (err) {
        console.error('Erreur suppression fichier local:', err.message);
      }
    }
  }
}

// Helper: Geocode location name via Nominatim OpenStreetMap
async function geocodeLocation(locationStr) {
  if (!locationStr || !locationStr.trim()) return null;
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationStr.trim())}&limit=1`, {
      headers: { 'User-Agent': 'BeerTastingApp/1.0 (biere-note-app)' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.length > 0) {
        return {
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon)
        };
      }
    }
  } catch (err) {
    console.warn('Geocoding warning for:', locationStr, err.message);
  }
  return null;
}

// API 1: Extract EXIF metadata from photo prior to submission
app.post('/api/extract-metadata', upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier photo fourni.' });
    }
    const metadata = await extractMetadata(req.file.buffer);
    res.json(metadata);
  } catch (err) {
    console.error('Error extracting metadata:', err);
    res.status(500).json({ error: 'Erreur lors de la lecture EXIF.' });
  }
});

// API 2: List experiences (with search query filtering)
app.get('/api/experiences', async (req, res) => {
  try {
    const { q, format, minRating } = req.query;
    let sql = 'SELECT * FROM experiences WHERE 1=1';
    const params = [];

    if (q) {
      sql += ' AND (brand LIKE ? OR location LIKE ? OR author LIKE ? OR companions LIKE ? OR comment LIKE ?)';
      const term = '%' + q + '%';
      params.push(term, term, term, term, term);
    }

    if (format && format !== 'all') {
      sql += ' AND format = ?';
      params.push(format);
    }

    if (minRating) {
      sql += ' AND rating >= ?';
      params.push(parseInt(minRating, 10));
    }

    sql += ' ORDER BY date DESC, id DESC';

    const rows = await db.all(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching experiences:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération.' });
  }
});

// API 3: Get single experience
app.get('/api/experiences/:id', async (req, res) => {
  try {
    const row = await db.get('SELECT * FROM experiences WHERE id = ?', [req.params.id]);
    if (!row) {
      return res.status(404).json({ error: 'Expérience non trouvée.' });
    }
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// API 4: Create experience
app.post('/api/experiences', upload.single('photo'), async (req, res) => {
  try {
    let { brand, date, location, latitude, longitude, comment, companions, rating, format, author } = req.body;

    if (!brand || !brand.trim()) {
      return res.status(400).json({ error: 'La marque de bière est obligatoire.' });
    }

    let photo_url = null;
    let latNum = latitude !== undefined && latitude !== '' ? parseFloat(latitude) : null;
    let lonNum = longitude !== undefined && longitude !== '' ? parseFloat(longitude) : null;

    if (req.file) {
      photo_url = await savePhoto(req.file);

      const metadata = await extractMetadata(req.file.buffer);
      if (!date && metadata.date) date = metadata.date;
      if (!location && metadata.location) location = metadata.location;
      if (latNum === null && metadata.latitude) latNum = metadata.latitude;
      if (lonNum === null && metadata.longitude) lonNum = metadata.longitude;
    }

    // Auto-geocode location text if coordinates not found from EXIF or body
    if ((latNum === null || lonNum === null) && location) {
      const geo = await geocodeLocation(location);
      if (geo) {
        latNum = geo.latitude;
        lonNum = geo.longitude;
      }
    }

    if (!date) {
      const now = new Date();
      date = now.toISOString().slice(0, 16);
    }
    if (!rating) rating = 5;
    if (!format) format = 'bouteille';
    if (!author) author = 'Anonyme';

    const sql = `
      INSERT INTO experiences (brand, photo_url, date, location, latitude, longitude, comment, companions, rating, format, author)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await db.run(sql, [
      brand.trim(),
      photo_url,
      date,
      location || '',
      latNum,
      lonNum,
      comment || '',
      companions || '',
      parseInt(rating, 10),
      format,
      author.trim()
    ]);

    const newExperience = await db.get('SELECT * FROM experiences WHERE id = ?', [result.id]);
    res.status(201).json(newExperience);
  } catch (err) {
    console.error('Error creating experience:', err);
    res.status(500).json({ error: 'Erreur lors de la création de l\'expérience.' });
  }
});

// API 5: Update experience
app.put('/api/experiences/:id', upload.single('photo'), async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await db.get('SELECT * FROM experiences WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Expérience non trouvée.' });
    }

    let { brand, date, location, latitude, longitude, comment, companions, rating, format, author } = req.body;
    let photo_url = existing.photo_url;
    let latNum = latitude !== undefined && latitude !== '' ? parseFloat(latitude) : (existing.latitude || null);
    let lonNum = longitude !== undefined && longitude !== '' ? parseFloat(longitude) : (existing.longitude || null);

    if (req.file) {
      if (existing.photo_url) {
        await deletePhoto(existing.photo_url);
      }
      photo_url = await savePhoto(req.file);

      const metadata = await extractMetadata(req.file.buffer);
      if (!date && metadata.date) date = metadata.date;
      if (!location && metadata.location) location = metadata.location;
      if (latNum === null && metadata.latitude) latNum = metadata.latitude;
      if (lonNum === null && metadata.longitude) lonNum = metadata.longitude;
    }

    // Auto-geocode location text if coordinates missing
    if ((latNum === null || lonNum === null) && (location || existing.location)) {
      const targetLoc = location !== undefined ? location : existing.location;
      const geo = await geocodeLocation(targetLoc);
      if (geo) {
        latNum = geo.latitude;
        lonNum = geo.longitude;
      }
    }

    const sql = `
      UPDATE experiences
      SET brand = ?, photo_url = ?, date = ?, location = ?, latitude = ?, longitude = ?, comment = ?, companions = ?, rating = ?, format = ?, author = ?
      WHERE id = ?
    `;

    await db.run(sql, [
      brand ? brand.trim() : existing.brand,
      photo_url,
      date || existing.date,
      location !== undefined ? location : existing.location,
      latNum,
      lonNum,
      comment !== undefined ? comment : existing.comment,
      companions !== undefined ? companions : existing.companions,
      rating ? parseInt(rating, 10) : existing.rating,
      format || existing.format,
      author ? author.trim() : existing.author,
      id
    ]);

    const updated = await db.get('SELECT * FROM experiences WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    console.error('Error updating experience:', err);
    res.status(500).json({ error: 'Erreur lors de la modification.' });
  }
});

// API 6: Delete experience
app.delete('/api/experiences/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await db.get('SELECT * FROM experiences WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Expérience introuvable.' });
    }

    if (existing.photo_url) {
      await deletePhoto(existing.photo_url);
    }

    await db.run('DELETE FROM experiences WHERE id = ?', [id]);
    res.json({ success: true, message: 'Expérience supprimée avec succès.' });
  } catch (err) {
    console.error('Error deleting experience:', err);
    res.status(500).json({ error: 'Erreur lors de la suppression.' });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🍺 Backend biereNote running on http://localhost:${PORT}`);
  });
}

module.exports = app;
