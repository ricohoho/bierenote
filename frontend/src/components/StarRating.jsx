import React from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating = 5, onChange = null, size = 18, readOnly = false }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className={`stars-display ${!readOnly ? 'star-rating-input' : ''}`}>
      {stars.map((starVal) => {
        const isFilled = starVal <= rating;
        return (
          <Star
            key={starVal}
            size={size}
            className={isFilled ? 'star-icon' : 'star-empty'}
            fill={isFilled ? 'var(--star-gold)' : 'none'}
            onClick={() => {
              if (!readOnly && onChange) {
                onChange(starVal);
              }
            }}
          />
        );
      })}
    </div>
  );
}
