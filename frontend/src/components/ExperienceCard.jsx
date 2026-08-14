import React from 'react';
import { Calendar, MapPin, Users, User, Edit3, Trash2, Beer, GlassWater, Disc3 } from 'lucide-react';
import StarRating from './StarRating';

export default function ExperienceCard({
  experience,
  onEdit,
  onDelete,
  onViewPhoto,
  apiBaseUrl = 'http://localhost:5000'
}) {
  const {
    id,
    brand,
    photo_url,
    date,
    location,
    comment,
    companions,
    rating,
    format,
    author
  } = experience;

  const formattedDate = date
    ? new Date(date).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : null;

  const getFormatBadge = (fmt) => {
    switch (fmt) {
      case 'canette':
        return (
          <span className="format-badge format-canette">
            <Disc3 size={13} /> Canette
          </span>
        );
      case 'pression':
        return (
          <span className="format-badge format-pression">
            <Beer size={13} /> Pression
          </span>
        );
      case 'bouteille':
      default:
        return (
          <span className="format-badge format-bouteille">
            <GlassWater size={13} /> Bouteille
          </span>
        );
    }
  };

  const resolvePhotoUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${apiBaseUrl}${url}`;
  };

  const photoFullUrl = resolvePhotoUrl(photo_url);

  return (
    <div className="experience-card">
      <div
        className="card-photo-wrapper"
        onClick={() => photoFullUrl && onViewPhoto(photoFullUrl, brand)}
      >
        {photoFullUrl ? (
          <img src={photoFullUrl} alt={brand} className="card-photo" />
        ) : (
          <div className="photo-placeholder">
            <Beer size={48} />
            <span>Aucune Photo</span>
          </div>
        )}

        {getFormatBadge(format)}

        <div className="card-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className="action-btn"
            title="Modifier"
            onClick={() => onEdit(experience)}
          >
            <Edit3 size={16} />
          </button>
          <button
            className="action-btn delete"
            title="Supprimer"
            onClick={() => onDelete(id)}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="card-body">
        <div className="card-header">
          <h3 className="beer-brand">{brand}</h3>
          <StarRating rating={rating || 5} readOnly={true} size={16} />
        </div>

        <div className="meta-row">
          {formattedDate && (
            <div className="meta-item">
              <Calendar size={14} />
              <span>{formattedDate}</span>
            </div>
          )}
          {location && (
            <div className="meta-item">
              <MapPin size={14} />
              <span>{location}</span>
            </div>
          )}
        </div>

        {companions && (
          <div className="meta-item" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <Users size={14} style={{ color: 'var(--amber-primary)' }} />
            <span>Avec : <strong>{companions}</strong></span>
          </div>
        )}

        {comment && <div className="card-comment">{comment}</div>}

        <div className="card-footer">
          <div className="card-author">
            <User size={13} />
            <span>Saisi par : {author || 'Anonyme'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
