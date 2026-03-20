'use client';

import { MapContainer, TileLayer, Polyline, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';

interface LeafletMapProps {
  polyline?: string;
  center?: { lat: number; lng: number };
  zoom?: number;
  markers?: { lat: number; lng: number; label?: string; color?: string }[];
  coloredPath?: { lat: number; lng: number; color: string }[];
}

function decodePolyline(encoded: string): { lat: number; lng: number }[] {
  const points: { lat: number; lng: number }[] = [];
  let index = 0, lat = 0, lng = 0;

  while (index < encoded.length) {
    let b: number, shift = 0, result = 0;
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

// Center helper component
function RecenterMap({ center }: { center: { lat: number; lng: number } }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng]);
  }, [center, map]);
  return null;
}

export default function LeafletMap({ polyline, center, zoom = 13, markers, coloredPath }: LeafletMapProps) {
  const defaultCenter: [number, number] = center ? [center.lat, center.lng] : [37.7749, -122.4194];
  const points = polyline ? decodePolyline(polyline) : [];

  return (
    <MapContainer 
      center={defaultCenter} 
      zoom={zoom} 
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />

      {center && <RecenterMap center={center} />}

      {/* Main track path */}
      {points.length > 0 && (
        <>
          <Polyline 
            positions={points.map(p => [p.lat, p.lng] as [number, number])} 
            color="#FF4D00" 
            weight={4} 
            opacity={0.9} 
          />
          {/* Start marker */}
          <CircleMarker 
            center={[points[0].lat, points[0].lng]} 
            radius={6} 
            fillColor="#00CC6A" 
            fillOpacity={1} 
            color="#0F0F0F" 
            weight={2} 
          />
          {/* End marker */}
          <CircleMarker 
            center={[points[points.length - 1].lat, points[points.length - 1].lng]} 
            radius={8} 
            fillColor="#FF4D00" 
            fillOpacity={1} 
            color="#0F0F0F" 
            weight={2} 
          />
        </>
      )}

      {/* Segmented speed/colored paths */}
      {coloredPath && coloredPath.length > 1 && (
        coloredPath.map((p, i) => {
          if (i === coloredPath.length - 1) return null;
          return (
            <Polyline 
              key={i}
              positions={[[p.lat, p.lng], [coloredPath[i+1].lat, coloredPath[i+1].lng]]} 
              color={p.color} 
              weight={4}
              opacity={0.9}
            />
          );
        })
      )}

      {/* Manual markers */}
      {markers?.map((m, i) => (
        <CircleMarker 
          key={i}
          center={[m.lat, m.lng]} 
          radius={7} 
          fillColor={m.color || '#FF4D00'} 
          fillOpacity={1} 
          color="#0F0F0F" 
          weight={2} 
        />
      ))}
    </MapContainer>
  );
}
