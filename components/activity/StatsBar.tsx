'use client';

import { formatDistance, formatDuration, formatPace, formatElevation } from '@/lib/utils';
import { MapPin, Clock, Gauge, Mountain, Heart, Footprints, Flame } from 'lucide-react';

interface StatsBarProps {
  distance: number;
  duration: number;
  avgPace: number;
  elevationGain: number;
  avgHeartRate?: number;
  avgCadence?: number;
  calories?: number;
}

export default function StatsBar({
  distance,
  duration,
  avgPace,
  elevationGain,
  avgHeartRate,
  avgCadence,
  calories,
}: StatsBarProps) {
  const stats = [
    { icon: MapPin, label: 'Distance', value: formatDistance(distance), color: 'text-[#FF4D00]' },
    { icon: Clock, label: 'Time', value: formatDuration(duration), color: 'text-blue-400' },
    { icon: Gauge, label: 'Avg Pace', value: `${formatPace(avgPace)} /km`, color: 'text-[#00CC6A]' },
    { icon: Mountain, label: 'Elevation', value: formatElevation(elevationGain), color: 'text-[#FFD700]' },
    ...(avgHeartRate ? [{ icon: Heart, label: 'Avg HR', value: `${avgHeartRate} bpm`, color: 'text-red-400' }] : []),
    ...(avgCadence ? [{ icon: Footprints, label: 'Cadence', value: `${avgCadence} spm`, color: 'text-purple-400' }] : []),
    ...(calories ? [{ icon: Flame, label: 'Calories', value: `${calories} kcal`, color: 'text-orange-300' }] : []),
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div key={stat.label} className="card text-center py-3">
          <stat.icon className={`w-4 h-4 mx-auto mb-1 ${stat.color}`} />
          <p className="text-[#888888] text-[10px] uppercase tracking-wider mb-0.5">
            {stat.label}
          </p>
          <p className="font-mono text-lg font-bold text-[#F5F5F5] tabular-nums">
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}
