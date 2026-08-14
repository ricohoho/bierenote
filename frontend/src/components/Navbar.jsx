import React from 'react';
import { Beer, PlusCircle } from 'lucide-react';

export default function Navbar({ onOpenAddModal }) {
  return (
    <header className="navbar">
      <div className="brand-logo">
        <Beer size={32} />
        <span>biereNote</span>
      </div>
      <button className="btn-primary" onClick={onOpenAddModal}>
        <PlusCircle size={20} />
        <span>Nouvelle Dégustation</span>
      </button>
    </header>
  );
}
