'use client';

import dynamic from 'next/dynamic';

// Use dynamic import for the Leaflet component to disable SSR
// because Leaflet depends on the window object.
const LeafletMap = dynamic(() => import('@/components/maps/LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-[#0F0F0F] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-3 border-[#2C2C2C] border-t-[#FF4D00] rounded-full animate-spin" />
        <p className="font-outfit text-[#888888] text-sm font-medium tracking-wide">
          Initializing Map Engine...
        </p>
      </div>
    </div>
  ),
});

interface MapViewProps {
  polyline?: string;
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  className?: string;
  markers?: { lat: number; lng: number; label?: string; color?: string }[];
  coloredPath?: { lat: number; lng: number; color: string }[];
}

export default function MapView(props: MapViewProps) {
  return (
    <div 
      className={`map-view-wrapper relative overflow-hidden ${props.className || ''}`} 
      style={{ height: props.height || '400px' }}
    >
      <LeafletMap {...props} />
    </div>
  );
}
