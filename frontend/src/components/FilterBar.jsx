import React from 'react';
import { Search, Filter, Star } from 'lucide-react';

export default function FilterBar({
  searchQuery,
  onSearchChange,
  selectedFormat,
  onFormatChange,
  minRating,
  onRatingChange
}) {
  return (
    <div className="filter-bar">
      <div className="search-input-group">
        <Search size={18} />
        <input
          type="text"
          className="search-input"
          placeholder="Rechercher une bière, un lieu, un auteur..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Filter size={16} style={{ color: 'var(--text-muted)' }} />
          <select
            className="filter-select"
            value={selectedFormat}
            onChange={(e) => onFormatChange(e.target.value)}
          >
            <option value="all">Tous les formats</option>
            <option value="bouteille">Bouteille 🍾</option>
            <option value="canette">Canette 🥫</option>
            <option value="pression">Pression 🍺</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Star size={16} style={{ color: 'var(--star-gold)' }} />
          <select
            className="filter-select"
            value={minRating}
            onChange={(e) => onRatingChange(e.target.value)}
          >
            <option value="0">Toutes les notes</option>
            <option value="5">5 Étoiles (Parfait)</option>
            <option value="4">4+ Étoiles</option>
            <option value="3">3+ Étoiles</option>
          </select>
        </div>
      </div>
    </div>
  );
}
