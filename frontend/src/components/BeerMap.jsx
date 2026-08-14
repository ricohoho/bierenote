import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Beer, GlassWater, Disc3, ExternalLink, Edit3, Calendar } from 'lucide-react';

export default function BeerMap({ experiences, onViewPhoto, onEdit, apiBaseUrl }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);

  const resolvePhotoUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${apiBaseUrl}${url}`;
  };

  // Filter experiences with valid latitude and longitude
  const mappedExperiences = experiences.filter(
    (e) => typeof e.latitude === 'number' && typeof e.longitude === 'number' && !isNaN(e.latitude) && !isNaN(e.longitude)
  );

  // Group beers by coordinate to offset markers at the exact same location so they don't hide each other
  const coordGroups = {};
  mappedExperiences.forEach((exp) => {
    const key = `${exp.latitude.toFixed(4)}_${exp.longitude.toFixed(4)}`;
    if (!coordGroups[key]) coordGroups[key] = [];
    coordGroups[key].push(exp);
  });

  const processedBeers = [];
  Object.values(coordGroups).forEach((group) => {
    if (group.length === 1) {
      processedBeers.push({ ...group[0], renderLat: group[0].latitude, renderLng: group[0].longitude });
    } else {
      group.forEach((beer, index) => {
        const angle = (index * 2 * Math.PI) / group.length;
        const radius = 0.00035; // ~35 meters dispersion fan
        const renderLat = beer.latitude + radius * Math.cos(angle);
        const renderLng = beer.longitude + (radius * Math.sin(angle)) / Math.cos((beer.latitude * Math.PI) / 180);
        processedBeers.push({ ...beer, renderLat, renderLng });
      });
    }
  });

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Leaflet Map once
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [46.603354, 1.888334], // Center France default
        zoom: 6,
        zoomControl: true
      });

      // CartoDB Voyager tiles (sleek, high contrast, amber-friendly theme)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(map);

      markersGroupRef.current = L.featureGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    markersGroup.clearLayers();

    if (processedBeers.length > 0) {
      const bounds = [];

      processedBeers.forEach((beer) => {
        const lat = beer.renderLat;
        const lon = beer.renderLng;
        bounds.push([beer.latitude, beer.longitude]);

        const photoFullUrl = resolvePhotoUrl(beer.photo_url);

        // Custom HTML Marker showing the Beer Brand Name directly on the map
        const customIcon = L.divIcon({
          className: 'beer-leaflet-marker-wrapper',
          html: `
            <div class="beer-map-pin-container">
              <div class="beer-map-badge">${beer.brand}</div>
              <div class="beer-map-pin">
                <span>🍺</span>
              </div>
            </div>
          `,
          iconSize: [120, 60],
          iconAnchor: [60, 50],
          popupAnchor: [0, -45]
        });

        const marker = L.marker([lat, lon], { icon: customIcon });

        // Popup HTML content
        const starsHtml = Array.from({ length: 5 }, (_, i) =>
          `<span style="color: ${i < (beer.rating || 5) ? '#fbbf24' : '#4b5563'};">★</span>`
        ).join('');

        const popupContent = document.createElement('div');
        popupContent.className = 'beer-map-popup';
        popupContent.innerHTML = `
          <div class="popup-card">
            ${photoFullUrl ? `<img src="${photoFullUrl}" alt="${beer.brand}" class="popup-photo" />` : ''}
            <div class="popup-body">
              <h4 class="popup-title">${beer.brand}</h4>
              <div class="popup-stars">${starsHtml}</div>
              ${beer.location ? `<p class="popup-meta">📍 ${beer.location}</p>` : ''}
              ${beer.date ? `<p class="popup-meta">📅 ${new Date(beer.date).toLocaleDateString('fr-FR')}</p>` : ''}
              ${beer.comment ? `<p class="popup-comment">"${beer.comment}"</p>` : ''}
              <div class="popup-actions">
                ${photoFullUrl ? `<button class="btn-popup-view" id="btn-photo-${beer.id}">📸 Voir Photo</button>` : ''}
                <button class="btn-popup-edit" id="btn-edit-${beer.id}">✏️ Modifier</button>
              </div>
            </div>
          </div>
        `;

        // Attach event listeners to popup buttons
        setTimeout(() => {
          const btnPhoto = popupContent.querySelector(`#btn-photo-${beer.id}`);
          if (btnPhoto) {
            btnPhoto.onclick = () => {
              if (photoFullUrl) onViewPhoto(photoFullUrl, beer.brand);
            };
          }
          const btnEdit = popupContent.querySelector(`#btn-edit-${beer.id}`);
          if (btnEdit) {
            btnEdit.onclick = () => {
              onEdit(beer);
            };
          }
        }, 50);

        marker.bindPopup(popupContent);
        markersGroup.addLayer(marker);
      });

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
      }
    }

    // Invalidate size to ensure proper rendering inside container
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

  }, [mappedExperiences, apiBaseUrl]);

  const handleRecenter = () => {
    if (mapInstanceRef.current && mappedExperiences.length > 0) {
      const bounds = mappedExperiences.map((e) => [e.latitude, e.longitude]);
      mapInstanceRef.current.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
    }
  };

  return (
    <div className="beer-map-section">
      <div className="map-header">
        <div className="map-title-row">
          <MapPin size={22} className="amber-icon" />
          <h3>Carte des Dégustations ({mappedExperiences.length} géolocalisée{mappedExperiences.length > 1 ? 's' : ''})</h3>
        </div>
        {mappedExperiences.length > 0 && (
          <button className="btn-secondary btn-sm" onClick={handleRecenter}>
            Recentrer la carte
          </button>
        )}
      </div>

      {mappedExperiences.length === 0 ? (
        <div className="empty-map-banner">
          <Beer size={40} style={{ color: 'var(--amber-primary)', marginBottom: '0.5rem' }} />
          <h4>Aucune dégustation géolocalisée pour le moment</h4>
          <p>
            Ajoutez une dégustation avec une photo contenant des coordonnées GPS ou spécifiez une ville dans la localisation pour la voir apparaître sur la carte !
          </p>
        </div>
      ) : null}

      <div className="map-container-wrapper">
        <div ref={mapContainerRef} className="leaflet-beer-map" />
      </div>
    </div>
  );
}
