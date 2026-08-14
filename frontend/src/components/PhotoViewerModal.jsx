import React from 'react';
import { X } from 'lucide-react';

export default function PhotoViewerModal({ photoUrl, title, onClose }) {
  if (!photoUrl) return null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        style={{
          position: 'relative',
          maxWidth: '90vw',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="action-btn"
          style={{
            position: 'absolute',
            top: '-40px',
            right: '0',
            background: 'rgba(255, 255, 255, 0.2)'
          }}
          onClick={onClose}
        >
          <X size={20} />
        </button>

        <img
          src={photoUrl}
          alt={title}
          style={{
            maxWidth: '100%',
            maxHeight: '80vh',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.9)',
            objectFit: 'contain'
          }}
        />
        {title && (
          <p style={{ marginTop: '1rem', color: '#fff', fontSize: '1.2rem', fontWeight: '700' }}>
            {title}
          </p>
        )}
      </div>
    </div>
  );
}
