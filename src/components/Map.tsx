import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';

interface Cafe {
  id: number;
  name: string;
  lat: number;
  lng: number;
  tags?: string[];
  rating: number;
}

interface MapProps {
  cafes: Cafe[];
  userLocation: { lat: number; lng: number } | null;
  selectedCafe: number | null;
}

// Custom coffee cup icon SVG
const coffeeCupSvg = `
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 8h1a4 4 0 1 1 0 8h-1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="6" y1="2" x2="6" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <line x1="10" y1="2" x2="10" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <line x1="14" y1="2" x2="14" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>
`;

// Custom user location pin SVG
const userPinSvg = `
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" fill="currentColor" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="10" r="3" fill="white"/>
  </svg>
`;

export const Map = ({ cafes, userLocation, selectedCafe }: MapProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: number]: L.Marker }>({});
  const userMarkerRef = useRef<L.Marker | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const clusterGroupRef = useRef<L.MarkerClusterGroup | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView([40.7128, -74.0060], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    // Initialize marker cluster group
    const clusterGroup = L.markerClusterGroup({
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
    });
    clusterGroupRef.current = clusterGroup;
    map.addLayer(clusterGroup);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update user location marker with custom blue pin
  useEffect(() => {
    if (!mapRef.current || !userLocation) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const userIcon = L.divIcon({
      className: 'custom-user-marker',
      html: `
        <div style="
          color: #3B82F6;
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
          transform-origin: center bottom;
        ">
          ${userPinSvg}
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { 
      icon: userIcon,
      zIndexOffset: 1000 
    })
      .addTo(mapRef.current)
      .bindPopup('<strong>📍 You are here!</strong>');

    mapRef.current.setView([userLocation.lat, userLocation.lng], 14);
  }, [userLocation]);

  // Update cafe markers with custom coffee cup icons and clustering
  useEffect(() => {
    if (!mapRef.current || !clusterGroupRef.current) return;

    // Clear existing markers
    clusterGroupRef.current.clearLayers();
    markersRef.current = {};

    // Add new markers to cluster group
    cafes.forEach(cafe => {
      const cafeIcon = L.divIcon({
        className: 'custom-cafe-marker',
        html: `
          <div class="cafe-marker-wrapper" style="
            color: hsl(var(--primary));
            filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
            transform-origin: center bottom;
          ">
            ${coffeeCupSvg}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      // Generate star rating display
      const fullStars = Math.floor(cafe.rating);
      const hasHalfStar = cafe.rating % 1 >= 0.5;
      const starsHtml = `
        <div style="display: flex; align-items: center; gap: 2px; margin-top: 4px;">
          ${[...Array(5)].map((_, i) => {
            if (i < fullStars) {
              return '⭐';
            } else if (i === fullStars && hasHalfStar) {
              return '⭐';
            }
            return '☆';
          }).join('')}
          <span style="margin-left: 4px; font-size: 12px; font-weight: 600;">${cafe.rating.toFixed(1)}</span>
        </div>
      `;

      const tagsHtml = cafe.tags 
        ? `<div style="margin-top: 8px; display: flex; flex-wrap: wrap; gap: 4px;">
            ${cafe.tags.map(tag => 
              `<span style="
                background: hsl(var(--secondary));
                color: hsl(var(--secondary-foreground));
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 500;
              ">${tag}</span>`
            ).join('')}
          </div>`
        : '';

      const marker = L.marker([cafe.lat, cafe.lng], { icon: cafeIcon })
        .bindPopup(`
          <div style="min-width: 150px;">
            <strong style="font-size: 14px; color: hsl(var(--foreground));">☕ ${cafe.name}</strong>
            ${starsHtml}
            ${tagsHtml}
          </div>
        `);

      clusterGroupRef.current!.addLayer(marker);
      markersRef.current[cafe.id] = marker;
    });
  }, [cafes]);

  // Handle selected cafe with visual pulse feedback
  useEffect(() => {
    if (!mapRef.current || selectedCafe === null) return;

    const marker = markersRef.current[selectedCafe];
    if (marker) {
      mapRef.current.flyTo(marker.getLatLng(), 16, {
        duration: 1,
        easeLinearity: 0.5
      });
      
      // Add pulse animation
      const markerElement = marker.getElement();
      if (markerElement) {
        markerElement.querySelector('.cafe-marker-wrapper')?.classList.add('marker-pulse');
        setTimeout(() => {
          markerElement.querySelector('.cafe-marker-wrapper')?.classList.remove('marker-pulse');
        }, 600);
      }

      setTimeout(() => {
        marker.openPopup();
      }, 1000);
    }
  }, [selectedCafe]);

  return (
    <div 
      ref={mapContainerRef} 
      className="map-container w-full h-full"
      style={{ minHeight: '400px' }}
    />
  );
};
