'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useRecordingStore } from '@/store/recordingStore';
import { useAuth } from '@/components/providers/AuthProvider';
import { createActivity } from '@/lib/firebase/firestore';
import { encodePolyline } from '@/lib/gpx/parser';
import { formatDuration, formatDistance, formatPace } from '@/lib/utils';
import { Timestamp } from 'firebase/firestore';
import MapView from '@/components/maps/MapView';
import {
  Play,
  Pause,
  Square,
  ArrowLeft,
  MapPin,
  Navigation,
  Gauge,
  Mountain,
  Clock,
} from 'lucide-react';

export default function RecordPage() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const store = useRecordingStore();
  const watchIdRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [saving, setSaving] = useState(false);
  const [gpsReady, setGpsReady] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const distanceRef = useRef(0);
  const elevGainRef = useRef(0);
  const lastPosRef = useRef<{ lat: number; lng: number; elevation: number } | null>(null);

  // Timer for elapsed time
  useEffect(() => {
    if (store.isRecording && !store.isPaused) {
      timerRef.current = setInterval(() => {
        if (store.startTime) {
          const elapsed = (Date.now() - store.startTime) / 1000;
          useRecordingStore.setState({ elapsedTime: elapsed });
        }
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [store.isRecording, store.isPaused, store.startTime]);

  // GPS Watch
  const startGPS = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsError('Geolocation not supported');
      return;
    }

    setGpsError(''); // Clear previous errors
    
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setGpsReady(true);
        setGpsError('');

        const { latitude: lat, longitude: lng, altitude, speed } = pos.coords;
        const elevation = altitude || 0;

        store.updateCurrentPosition({ lat, lng });

        if (store.isRecording && !store.isPaused) {
          const point = {
            lat,
            lng,
            elevation,
            time: new Date().toISOString(),
            speed: speed || undefined,
          };
          store.addTrackPoint(point);

          if (lastPosRef.current) {
            const R = 6371000;
            const dLat = ((lat - lastPosRef.current.lat) * Math.PI) / 180;
            const dLng = ((lng - lastPosRef.current.lng) * Math.PI) / 180;
            const a =
              Math.sin(dLat / 2) ** 2 +
              Math.cos((lastPosRef.current.lat * Math.PI) / 180) *
                Math.cos((lat * Math.PI) / 180) *
                Math.sin(dLng / 2) ** 2;
            const d = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

            if (d > 3) {
              distanceRef.current += d;
              const elevDiff = elevation - lastPosRef.current.elevation;
              if (elevDiff > 0) elevGainRef.current += elevDiff;
            }
          }

          lastPosRef.current = { lat, lng, elevation };
          store.updateStats(distanceRef.current, elevation, elevGainRef.current);
        }
      },
      (err) => {
        console.warn('GPS Error:', err);
        let msg = 'Unknown GPS error';
        if (err.code === 1) msg = 'Location permission denied';
        else if (err.code === 2) msg = 'Location unavailable';
        else if (err.code === 3) msg = 'GPS signal timeout. Please ensure you have a clear view of the sky.';
        
        setGpsError(msg);
        setGpsReady(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 30000, // Increased to 30s
      }
    );
  }, [store]);

  const stopGPS = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  // Start GPS on mount
  useEffect(() => {
    startGPS();
    return () => stopGPS();
  }, [startGPS, stopGPS]);

  const handleStart = () => {
    distanceRef.current = 0;
    elevGainRef.current = 0;
    lastPosRef.current = null;
    store.startRecording();
  };

  const handlePause = () => store.pauseRecording();
  const handleResume = () => store.resumeRecording();

  const handleStop = async () => {
    store.stopRecording();
    stopGPS();

    if (!user || !profile || store.trackPoints.length < 2) {
      store.reset();
      return;
    }

    setSaving(true);

    try {
      const points = store.trackPoints;
      const polyline = encodePolyline(points.map((p) => ({ lat: p.lat, lng: p.lng })));

      await createActivity({
        userId: user.uid,
        athleteName: profile.displayName,
        athletePhoto: profile.photoURL,
        type: 'run',
        title: `${new Date().toLocaleDateString('en-US', { weekday: 'long' })} Run`,
        description: '',
        startTime: Timestamp.fromDate(new Date(points[0].time)),
        duration: Math.round(store.elapsedTime),
        distance: Math.round(distanceRef.current),
        elevationGain: Math.round(elevGainRef.current),
        elevationLoss: 0,
        avgPace: distanceRef.current > 0 ? store.elapsedTime / (distanceRef.current / 1000) : 0,
        polyline,
        startLatLng: { lat: points[0].lat, lng: points[0].lng },
        endLatLng: { lat: points[points.length - 1].lat, lng: points[points.length - 1].lng },
        splits: [],
        bestEfforts: [],
        kudosCount: 0,
        commentCount: 0,
        isManual: false,
      });

      store.reset();
      router.push('/feed');
    } catch (err) {
      console.error('Failed to save activity:', err);
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F0F0F]/90 backdrop-blur-xl border-b border-[#2C2C2C]">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href="/feed"
            className="text-[#888888] hover:text-[#F5F5F5] transition-colors flex items-center gap-1 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <h1 className="font-display text-lg font-bold text-[#F5F5F5]">Record Activity</h1>
          <div className="w-12" />
        </div>
      </header>

      {/* Map Area */}
      <div className="flex-1 pt-14 pb-64 relative bg-[#1A1A1A]">
        {store.currentPosition ? (
          <MapView 
            center={store.currentPosition}
            zoom={16}
            height="100%"
            className="absolute inset-0 z-0"
            markers={[
              { 
                lat: store.currentPosition.lat, 
                lng: store.currentPosition.lng, 
                color: '#FF4D00' 
              }
            ]}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              {gpsError ? (
                <div className="space-y-4">
                  <MapPin className="w-12 h-12 text-red-500 mx-auto mb-3" />
                  <p className="text-red-500 font-medium">{gpsError}</p>
                  <button
                    onClick={() => {
                      stopGPS();
                      startGPS();
                    }}
                    className="px-6 py-2 rounded-full bg-[#2C2C2C] text-sm text-[#F5F5F5] hover:bg-[#3C3C3C] transition-colors"
                  >
                    Retry Search
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 border-3 border-[#2C2C2C] border-t-[#FF4D00] rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-[#888888] text-sm">Acquiring GPS signal...</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* HUD */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#0F0F0F] border-t border-[#2C2C2C]">
        <div className="max-w-lg mx-auto px-4 py-4 space-y-4">
          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-[#888888] text-[10px] uppercase mb-0.5">
                <MapPin className="w-3 h-3" />
                Distance
              </div>
              <p className="font-mono text-2xl font-bold text-[#F5F5F5] tabular-nums">
                {formatDistance(store.distance)}
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-[#888888] text-[10px] uppercase mb-0.5">
                <Clock className="w-3 h-3" />
                Time
              </div>
              <p className="font-mono text-2xl font-bold text-[#F5F5F5] tabular-nums">
                {formatDuration(store.elapsedTime)}
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-[#888888] text-[10px] uppercase mb-0.5">
                <Gauge className="w-3 h-3" />
                Pace
              </div>
              <p className="font-mono text-2xl font-bold text-[#F5F5F5] tabular-nums">
                {store.isRecording && store.currentPace > 0
                  ? `${formatPace(store.currentPace)}`
                  : '--:--'}
              </p>
            </div>
          </div>

          {/* Secondary Stats */}
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="px-3 py-2 rounded-lg bg-[#1A1A1A]">
              <p className="text-[#888888] text-[10px] uppercase">Avg Pace</p>
              <p className="font-mono text-lg font-bold text-[#F5F5F5]">
                {store.avgPace > 0 ? `${formatPace(store.avgPace)} /km` : '--:--'}
              </p>
            </div>
            <div className="px-3 py-2 rounded-lg bg-[#1A1A1A]">
              <p className="text-[#888888] text-[10px] uppercase">Elevation ↑</p>
              <p className="font-mono text-lg font-bold text-[#F5F5F5]">
                {Math.round(store.elevationGain)}m
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            {!store.isRecording ? (
              <button
                onClick={handleStart}
                disabled={!gpsReady || saving}
                className="w-20 h-20 rounded-full bg-[#FF4D00] hover:bg-[#FF6B2B] disabled:opacity-50 flex items-center justify-center transition-colors shadow-lg shadow-[#FF4D00]/30"
                aria-label="Start recording"
                id="start-recording-btn"
              >
                <Play className="w-8 h-8 text-white ml-1" />
              </button>
            ) : (
              <>
                {store.isPaused ? (
                  <button
                    onClick={handleResume}
                    className="w-16 h-16 rounded-full bg-[#00CC6A] hover:bg-[#00DD7A] flex items-center justify-center transition-colors"
                    aria-label="Resume recording"
                  >
                    <Play className="w-6 h-6 text-white ml-0.5" />
                  </button>
                ) : (
                  <button
                    onClick={handlePause}
                    className="w-16 h-16 rounded-full bg-[#FFD700] hover:bg-[#FFE333] flex items-center justify-center transition-colors"
                    aria-label="Pause recording"
                  >
                    <Pause className="w-6 h-6 text-[#0F0F0F]" />
                  </button>
                )}
                <button
                  onClick={handleStop}
                  disabled={saving}
                  className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-400 flex items-center justify-center transition-colors"
                  aria-label="Stop recording"
                  id="stop-recording-btn"
                >
                  {saving ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Square className="w-6 h-6 text-white" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
