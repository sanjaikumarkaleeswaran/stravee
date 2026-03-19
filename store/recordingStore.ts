import { create } from 'zustand';
import type { RecordingState, TrackPoint, LatLng } from '@/types';

interface RecordingStore extends RecordingState {
  startRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  addTrackPoint: (point: TrackPoint) => void;
  updateCurrentPosition: (pos: LatLng) => void;
  updateStats: (distance: number, elevation: number, elevationGain: number) => void;
  reset: () => void;
}

const initialState: RecordingState = {
  isRecording: false,
  isPaused: false,
  startTime: null,
  elapsedTime: 0,
  distance: 0,
  currentPace: 0,
  avgPace: 0,
  elevation: 0,
  elevationGain: 0,
  trackPoints: [],
  currentPosition: null,
};

export const useRecordingStore = create<RecordingStore>((set, get) => ({
  ...initialState,

  startRecording: () =>
    set({
      isRecording: true,
      isPaused: false,
      startTime: Date.now(),
      elapsedTime: 0,
      distance: 0,
      trackPoints: [],
    }),

  pauseRecording: () =>
    set({ isPaused: true }),

  resumeRecording: () =>
    set({ isPaused: false }),

  stopRecording: () =>
    set({ isRecording: false, isPaused: false }),

  addTrackPoint: (point: TrackPoint) =>
    set((state) => ({
      trackPoints: [...state.trackPoints, point],
    })),

  updateCurrentPosition: (pos: LatLng) =>
    set({ currentPosition: pos }),

  updateStats: (distance: number, elevation: number, elevationGain: number) =>
    set((state) => {
      const elapsed = state.startTime
        ? (Date.now() - state.startTime) / 1000
        : 0;
      const avgPace = distance > 0 ? elapsed / (distance / 1000) : 0;

      // Current pace from last 2 points
      const points = state.trackPoints;
      let currentPace = 0;
      if (points.length >= 2) {
        const last = points[points.length - 1];
        const prev = points[points.length - 2];
        const dt =
          (new Date(last.time).getTime() - new Date(prev.time).getTime()) / 1000;
        const dx = haversine(
          prev.lat,
          prev.lng,
          last.lat,
          last.lng
        );
        currentPace = dx > 0 ? dt / (dx / 1000) : 0;
      }

      return {
        distance,
        elevation,
        elevationGain,
        elapsedTime: elapsed,
        avgPace,
        currentPace,
      };
    }),

  reset: () => set(initialState),
}));

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
