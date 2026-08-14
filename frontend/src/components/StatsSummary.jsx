import React from 'react';
import { Beer, Star, MapPin, Award } from 'lucide-react';

export default function StatsSummary({ experiences = [] }) {
  const totalCount = experiences.length;

  const avgRating = totalCount > 0
    ? (experiences.reduce((sum, item) => sum + (item.rating || 5), 0) / totalCount).toFixed(1)
    : '0.0';

  // Find favorite format
  const formatCounts = experiences.reduce((acc, item) => {
    const fmt = item.format || 'bouteille';
    acc[fmt] = (acc[fmt] || 0) + 1;
    return acc;
  }, {});

  let favoriteFormat = 'Aucun';
  let maxFormatCount = 0;
  Object.entries(formatCounts).forEach(([fmt, cnt]) => {
    if (cnt > maxFormatCount) {
      maxFormatCount = cnt;
      favoriteFormat = fmt.charAt(0).toUpperCase() + fmt.slice(1);
    }
  });

  // Unique locations count
  const uniqueLocations = new Set(
    experiences.map(e => e.location).filter(l => l && l.trim() !== '')
  ).size;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon">
          <Beer size={24} />
        </div>
        <div className="stat-info">
          <h4>Bières Goutées</h4>
          <div className="stat-value">{totalCount}</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">
          <Star size={24} />
        </div>
        <div className="stat-info">
          <h4>Note Moyenne</h4>
          <div className="stat-value">{avgRating} / 5</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">
          <Award size={24} />
        </div>
        <div className="stat-info">
          <h4>Format Favori</h4>
          <div className="stat-value">{favoriteFormat}</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">
          <MapPin size={24} />
        </div>
        <div className="stat-info">
          <h4>Lieux Explorés</h4>
          <div className="stat-value">{uniqueLocations}</div>
        </div>
      </div>
    </div>
  );
}
