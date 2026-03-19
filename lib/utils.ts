import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format seconds → "5:32" or "1:05:22" */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Format pace (seconds per km) → "5:32 /km" */
export function formatPace(secondsPerKm: number): string {
  if (!secondsPerKm || !isFinite(secondsPerKm)) return '--:--';
  const m = Math.floor(secondsPerKm / 60);
  const s = Math.floor(secondsPerKm % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Format meters → "5.2 km" or "423 m" */
export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}

/** Format meters → "152 m" */
export function formatElevation(meters: number): string {
  return `${Math.round(meters)} m`;
}

/** Format a Firestore Timestamp or Date to relative time ("2h ago") */
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Activity type to emoji */
export function activityIcon(type: string): string {
  const icons: Record<string, string> = {
    run: '🏃',
    ride: '🚴',
    hike: '🥾',
    walk: '🚶',
    swim: '🏊',
    other: '💪',
  };
  return icons[type] || '💪';
}

/** Generate a color for pace (fast=green, slow=red) */
export function paceToColor(paceSecondsPerKm: number, fastPace = 240, slowPace = 480): string {
  const ratio = Math.max(0, Math.min(1, (paceSecondsPerKm - fastPace) / (slowPace - fastPace)));
  const hue = (1 - ratio) * 120; // 120=green, 0=red
  return `hsl(${hue}, 80%, 50%)`;
}
