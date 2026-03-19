'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

interface MapViewProps {
  polyline?: string;
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  className?: string;
  markers?: { lat: number; lng: number; label?: string; color?: string }[];
  coloredPath?: { lat: number; lng: number; color: string }[];
}

const darkMapStyle: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#1a1a1a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a1a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#888888' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c2c2c' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#242424' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e0e0e' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#242424' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#242424' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels', stylers: [{ visibility: 'off' }] },
];

function decodePolyline(encoded: string): { lat: number; lng: number }[] {
  const points: { lat: number; lng: number }[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let b: number;
    let shift = 0;
    let result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }

  return points;
}

export default function MapView({
  polyline,
  center,
  zoom = 13,
  height = '400px',
  className = '',
  markers,
  coloredPath,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      setError('Google Maps API key not configured');
      setIsLoaded(true);
      return;
    }

    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['geometry'],
    });

    loader
      .load()
      .then((google) => {
        if (!mapRef.current) return;

        const map = new google.maps.Map(mapRef.current, {
          center: center || { lat: 37.7749, lng: -122.4194 },
          zoom,
          styles: darkMapStyle,
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        mapInstanceRef.current = map;

        // Draw polyline if provided
        if (polyline) {
          const path = decodePolyline(polyline);
          if (path.length > 0) {
            const routeLine = new google.maps.Polyline({
              path,
              geodesic: true,
              strokeColor: '#FF4D00',
              strokeOpacity: 0.9,
              strokeWeight: 3,
            });
            routeLine.setMap(map);

            // Fit bounds
            const bounds = new google.maps.LatLngBounds();
            path.forEach((p) => bounds.extend(p));
            map.fitBounds(bounds, 40);

            // Start marker
            new google.maps.Marker({
              position: path[0],
              map,
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 7,
                fillColor: '#00CC6A',
                fillOpacity: 1,
                strokeColor: '#0F0F0F',
                strokeWeight: 2,
              },
            });

            // End marker
            new google.maps.Marker({
              position: path[path.length - 1],
              map,
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 7,
                fillColor: '#FF4D00',
                fillOpacity: 1,
                strokeColor: '#0F0F0F',
                strokeWeight: 2,
              },
            });
          }
        }

        // Draw colored path segments if provided
        if (coloredPath && coloredPath.length > 1) {
          for (let i = 0; i < coloredPath.length - 1; i++) {
            new google.maps.Polyline({
              path: [coloredPath[i], coloredPath[i + 1]],
              geodesic: true,
              strokeColor: coloredPath[i].color,
              strokeOpacity: 0.9,
              strokeWeight: 3,
              map,
            });
          }

          const bounds = new google.maps.LatLngBounds();
          coloredPath.forEach((p) => bounds.extend(p));
          map.fitBounds(bounds, 40);
        }

        // Add markers
        if (markers) {
          markers.forEach((m) => {
            new google.maps.Marker({
              position: { lat: m.lat, lng: m.lng },
              map,
              label: m.label
                ? { text: m.label, color: '#F5F5F5', fontSize: '11px', fontWeight: '600' }
                : undefined,
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 6,
                fillColor: m.color || '#FF4D00',
                fillOpacity: 1,
                strokeColor: '#0F0F0F',
                strokeWeight: 2,
              },
            });
          });
        }

        setIsLoaded(true);
      })
      .catch((err) => {
        console.error('Google Maps load error:', err);
        setError('Failed to load Google Maps');
        setIsLoaded(true);
      });
  }, [polyline, center, zoom, markers, coloredPath]);

  return (
    <div className={`map-container relative ${className}`} style={{ height }}>
      {!isLoaded && (
        <div className="absolute inset-0 bg-[#1A1A1A] flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-2 border-[#2C2C2C] border-t-[#FF4D00] rounded-full animate-spin" />
            <p className="text-[#888888] text-xs">Loading map...</p>
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 bg-[#1A1A1A] flex items-center justify-center z-10">
          <div className="text-center px-4">
            <div className="w-12 h-12 bg-[#2C2C2C] rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl">🗺️</span>
            </div>
            <p className="text-[#888888] text-sm">{error}</p>
          </div>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
}

export { decodePolyline };
