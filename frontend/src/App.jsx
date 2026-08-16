import React, { useState, useEffect, useCallback } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import StatsSummary from './components/StatsSummary';
import FilterBar from './components/FilterBar';
import ExperienceCard from './components/ExperienceCard';
import ExperienceModal from './components/ExperienceModal';
import PhotoViewerModal from './components/PhotoViewerModal';
import BeerMap from './components/BeerMap';
import { Beer, PlusCircle, RefreshCw } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL !== undefined
  ? import.meta.env.VITE_API_URL
  : (import.meta.env.DEV ? 'http://localhost:5000' : '');

export default function App() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('all');
  const [minRating, setMinRating] = useState('0');
  const [viewMode, setViewMode] = useState('both'); // 'both', 'map', 'grid'

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);

  // Photo viewer lightbox state
  const [activePhoto, setActivePhoto] = useState(null);
  const [activePhotoTitle, setActivePhotoTitle] = useState('');

  const fetchExperiences = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery.trim());
      if (selectedFormat !== 'all') params.append('format', selectedFormat);
      if (minRating !== '0') params.append('minRating', minRating);

      const res = await fetch(`${API_BASE_URL}/api/experiences?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Erreur lors du chargement des dégustations.');
      }
      const data = await res.json();
      setExperiences(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedFormat, minRating]);

  useEffect(() => {
    fetchExperiences();
  }, [fetchExperiences]);

  const handleOpenAddModal = () => {
    setEditingExperience(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (experience) => {
    setEditingExperience(experience);
    setIsModalOpen(true);
  };

  const handleSaveExperience = async (formData, id) => {
    const url = id
      ? `${API_BASE_URL}/api/experiences/${id}`
      : `${API_BASE_URL}/api/experiences`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      body: formData
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Erreur lors de la sauvegarde.');
    }

    await fetchExperiences();
  };

  const handleDeleteExperience = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette expérience de dégustation ?')) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/experiences/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        throw new Error('Erreur lors de la suppression.');
      }
      await fetchExperiences();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const handleViewPhoto = (url, title) => {
    setActivePhoto(url);
    setActivePhotoTitle(title);
  };

  return (
    <div className="app-container">
      <Navbar onOpenAddModal={handleOpenAddModal} />

      <StatsSummary experiences={experiences} />

      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedFormat={selectedFormat}
        onFormatChange={setSelectedFormat}
        minRating={minRating}
        onRatingChange={setMinRating}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={32} className="spin" style={{ marginBottom: '1rem', color: 'var(--amber-primary)' }} />
          <p>Chargement de la cave à dégustations...</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <Beer size={48} style={{ color: '#ef4444' }} />
          <h3>Connexion au serveur impossible</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={fetchExperiences}>
            Réessayer
          </button>
        </div>
      ) : experiences.length === 0 ? (
        <div className="empty-state">
          <Beer size={56} />
          <h3>Aucune dégustation trouvée</h3>
          <p>
            {searchQuery || selectedFormat !== 'all' || minRating !== '0'
              ? 'Aucune expérience ne correspond à vos filtres actuels.'
              : 'Votre bièrothèque est vide. Ajoutez votre première dégustation dès maintenant !'}
          </p>
          <button className="btn-primary" onClick={handleOpenAddModal}>
            <PlusCircle size={20} />
            <span>Ajouter une expérience</span>
          </button>
        </div>
      ) : (
        <>
          {(viewMode === 'both' || viewMode === 'map') && (
            <BeerMap
              experiences={experiences}
              onViewPhoto={handleViewPhoto}
              onEdit={handleOpenEditModal}
              apiBaseUrl={API_BASE_URL}
            />
          )}

          {(viewMode === 'both' || viewMode === 'grid') && (
            <div className="experience-grid">
              {experiences.map((exp) => (
                <ExperienceCard
                  key={exp.id}
                  experience={exp}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteExperience}
                  onViewPhoto={handleViewPhoto}
                  apiBaseUrl={API_BASE_URL}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Experience Add/Edit Modal */}
      <ExperienceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveExperience}
        initialData={editingExperience}
        apiBaseUrl={API_BASE_URL}
      />

      {/* Photo Lightbox Viewer */}
      <PhotoViewerModal
        photoUrl={activePhoto}
        title={activePhotoTitle}
        onClose={() => setActivePhoto(null)}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
