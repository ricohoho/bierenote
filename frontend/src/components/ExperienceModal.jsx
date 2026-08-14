import React, { useState, useEffect } from 'react';
import { X, Upload, Camera, Sparkles, GlassWater, Disc3, Beer, Calendar, MapPin, Users, User, MessageSquare } from 'lucide-react';
import exifr from 'exifr';
import StarRating from './StarRating';

export default function ExperienceModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  apiBaseUrl = 'http://localhost:5000'
}) {
  const isEdit = !!initialData;

  const [brand, setBrand] = useState('');
  const [rating, setRating] = useState(5);
  const [format, setFormat] = useState('bouteille');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [companions, setCompanions] = useState('');
  const [author, setAuthor] = useState('');
  const [comment, setComment] = useState('');
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [exifStatus, setExifStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setBrand(initialData.brand || '');
        setRating(initialData.rating || 5);
        setFormat(initialData.format || 'bouteille');
        setDate(initialData.date ? initialData.date.slice(0, 16) : '');
        setLocation(initialData.location || '');
        setCompanions(initialData.companions || '');
        setAuthor(initialData.author || '');
        setComment(initialData.comment || '');
        const resolvePhotoUrl = (url) => {
          if (!url) return null;
          if (url.startsWith('http://') || url.startsWith('https://')) return url;
          return `${apiBaseUrl}${url}`;
        };
        setPreviewUrl(resolvePhotoUrl(initialData.photo_url));
        setSelectedFile(null);
      } else {
        // Reset form for creation
        setBrand('');
        setRating(5);
        setFormat('bouteille');
        const nowStr = new Date().toISOString().slice(0, 16);
        setDate(nowStr);
        setLocation('');
        setCompanions('');
        setAuthor(localStorage.getItem('biereNote_author') || '');
        setComment('');
        setSelectedFile(null);
        setPreviewUrl(null);
      }
      setExifStatus(null);
    }
  }, [isOpen, initialData, apiBaseUrl]);

  if (!isOpen) return null;

  const handleFileChange = async (file) => {
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setExifStatus('Analyse des métadonnées EXIF en cours...');

    try {
      // Client-side EXIF extraction using exifr
      const exif = await exifr.parse(file, { gps: true, exif: true, pick: ['DateTimeOriginal', 'CreateDate', 'latitude', 'longitude'] });
      let extractedDate = null;
      let extractedLocation = null;

      if (exif) {
        const rawDate = exif.DateTimeOriginal || exif.CreateDate;
        if (rawDate) {
          const d = new Date(rawDate);
          if (!isNaN(d.getTime())) {
            extractedDate = d.toISOString().slice(0, 16);
            setDate(extractedDate);
          }
        }
      }

      // Also call backend metadata extractor to get reverse geocoded location if GPS available
      const formData = new FormData();
      formData.append('photo', file);

      const res = await fetch(`${apiBaseUrl}/api/extract-metadata`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const meta = await res.json();
        if (meta.location) {
          extractedLocation = meta.location;
          setLocation(extractedLocation);
        }
        if (!extractedDate && meta.date) {
          setDate(meta.date);
          extractedDate = meta.date;
        }
      }

      if (extractedDate || extractedLocation) {
        const details = [
          extractedDate ? 'Date détectée' : null,
          extractedLocation ? 'Lieu GPS détecté' : null
        ].filter(Boolean).join(' et ');
        setExifStatus(`✨ EXIF extrait : ${details} !`);
      } else {
        setExifStatus('Aucune donnée EXIF de date/lieu trouvée dans cette photo.');
      }
    } catch (err) {
      console.warn('Exif reading error:', err);
      setExifStatus('Impossible d\'extraire les métadonnées EXIF.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!brand.trim()) {
      alert('Veuillez saisir la marque de la bière.');
      return;
    }

    setLoading(true);

    if (author.trim()) {
      localStorage.setItem('biereNote_author', author.trim());
    }

    const formData = new FormData();
    formData.append('brand', brand.trim());
    formData.append('rating', rating);
    formData.append('format', format);
    formData.append('date', date);
    formData.append('location', location);
    formData.append('companions', companions);
    formData.append('author', author);
    formData.append('comment', comment);

    if (selectedFile) {
      formData.append('photo', selectedFile);
    }

    try {
      await onSave(formData, isEdit ? initialData.id : null);
      onClose();
    } catch (err) {
      console.error(err);
      alert('Une erreur est survenue lors de l\'enregistrement.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <Beer size={24} />
            {isEdit ? 'Modifier l\'expérience' : 'Nouvelle dégustation'}
          </h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {/* Photo Dropzone */}
          <div className="form-group">
            <label className="form-label">Photo de la dégustation</label>
            <div
              className="photo-dropzone"
              onClick={() => document.getElementById('photoInput').click()}
            >
              <input
                id="photoInput"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleFileChange(e.target.files[0])}
              />

              {previewUrl ? (
                <div>
                  <img src={previewUrl} alt="Preview" className="photo-preview" />
                  <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Cliquez pour changer la photo
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                  <Camera size={36} style={{ color: 'var(--amber-primary)' }} />
                  <p><strong>Glissez une photo</strong> ou cliquez pour parcourir</p>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                    La date et le lieu seront extraits automatiquement si présents (EXIF)
                  </span>
                </div>
              )}
            </div>

            {exifStatus && (
              <div className="exif-banner">
                <Sparkles size={16} />
                <span>{exifStatus}</span>
              </div>
            )}
          </div>

          {/* Marque & Rating */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Marque de la bière *</label>
              <input
                type="text"
                className="form-input"
                placeholder="ex: Chouffe, Westmalle, Punk IPA..."
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Note (Étoiles)</label>
              <div style={{ paddingTop: '0.4rem' }}>
                <StarRating rating={rating} onChange={setRating} size={28} />
              </div>
            </div>
          </div>

          {/* Format selector */}
          <div className="form-group">
            <label className="form-label">Format de dégustation</label>
            <div className="format-options">
              <button
                type="button"
                className={`format-btn ${format === 'bouteille' ? 'active' : ''}`}
                onClick={() => setFormat('bouteille')}
              >
                <GlassWater size={18} /> Bouteille
              </button>
              <button
                type="button"
                className={`format-btn ${format === 'canette' ? 'active' : ''}`}
                onClick={() => setFormat('canette')}
              >
                <Disc3 size={18} /> Canette
              </button>
              <button
                type="button"
                className={`format-btn ${format === 'pression' ? 'active' : ''}`}
                onClick={() => setFormat('pression')}
              >
                <Beer size={18} /> Pression
              </button>
            </div>
          </div>

          {/* Date & Lieu */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                <Calendar size={14} style={{ display: 'inline', marginRight: '4px' }} />
                Date & Heure
              </label>
              <input
                type="datetime-local"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <MapPin size={14} style={{ display: 'inline', marginRight: '4px' }} />
                Lieu
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="ex: Bar Le Moeder Lambic, Paris, chez Julien..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          {/* Compagnons & Auteur */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                <Users size={14} style={{ display: 'inline', marginRight: '4px' }} />
                Avec qui ?
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="ex: Thomas et Sophie"
                value={companions}
                onChange={(e) => setCompanions(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <User size={14} style={{ display: 'inline', marginRight: '4px' }} />
                Qui fait la saisie ?
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="ex: Eric"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </div>
          </div>

          {/* Commentaire */}
          <div className="form-group">
            <label className="form-label">
              <MessageSquare size={14} style={{ display: 'inline', marginRight: '4px' }} />
              Commentaires / Notes de dégustation
            </label>
            <textarea
              className="form-textarea"
              rows="3"
              placeholder="Amertume prononcée, notes d'agrumes, mousse onctueuse..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            ></textarea>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Enregistrement...' : isEdit ? 'Mettre à jour' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
