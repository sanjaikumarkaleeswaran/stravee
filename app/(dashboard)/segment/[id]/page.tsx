'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { getSegment, getSegmentEfforts } from '@/lib/firebase/firestore';
import { formatDistance, formatDuration, formatRelativeTime } from '@/lib/utils';
import MapView from '@/components/maps/MapView';
import type { Segment, SegmentEffort } from '@/types';
import {
  ArrowLeft,
  Crown,
  Star,
  TrendingUp,
  Medal,
  Clock,
  Mountain,
} from 'lucide-react';

export default function SegmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [segment, setSegment] = useState<Segment | null>(null);
  const [efforts, setEfforts] = useState<SegmentEffort[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const [segData, effortsData] = await Promise.all([
          getSegment(id),
          getSegmentEfforts(id, 50),
        ]);
        setSegment(segData);
        setEfforts(effortsData);
      } catch (err) {
        console.error('Failed to load segment:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-8 w-64 skeleton" />
        <div className="h-[300px] skeleton rounded-xl" />
        <div className="grid grid-cols-3 gap-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 skeleton rounded-xl" />
          ))}
        </div>
        <div className="h-64 skeleton rounded-xl" />
      </div>
    );
  }

  if (!segment) {
    return (
      <div className="text-center py-20">
        <h2 className="font-display text-2xl font-bold text-[#F5F5F5] mb-2">
          Segment not found
        </h2>
        <Link href="/feed" className="btn-primary py-2 px-4 text-sm inline-flex mt-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Feed
        </Link>
      </div>
    );
  }

  const myEffort = efforts.find((e) => e.athleteId === user?.uid);
  const komEffort = efforts[0];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/feed"
          className="text-[#888888] hover:text-[#F5F5F5] text-sm flex items-center gap-1 mb-3 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">
              {segment.name}
            </h1>
            <p className="text-[#888888] text-sm mt-1">
              {formatDistance(segment.distance)} · {segment.avgGrade.toFixed(1)}% avg grade · {segment.totalEfforts} efforts
            </p>
          </div>

          <button
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm border border-[#2C2C2C] text-[#888888] hover:text-[#FFD700] hover:border-[#FFD700]/30 transition-colors"
            aria-label="Star segment"
          >
            <Star className="w-4 h-4" />
            {segment.starCount}
          </button>
        </div>
      </div>

      {/* Map */}
      <MapView polyline={segment.polyline} height="300px" />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card text-center">
          <MapPin className="w-4 h-4 text-[#FF4D00] mx-auto mb-1" />
          <p className="text-[#888888] text-[10px] uppercase">Distance</p>
          <p className="font-mono text-lg font-bold text-[#F5F5F5]">
            {formatDistance(segment.distance)}
          </p>
        </div>
        <div className="card text-center">
          <Mountain className="w-4 h-4 text-[#FFD700] mx-auto mb-1" />
          <p className="text-[#888888] text-[10px] uppercase">Elevation</p>
          <p className="font-mono text-lg font-bold text-[#F5F5F5]">
            {Math.round(segment.elevationGain)}m
          </p>
        </div>
        <div className="card text-center">
          <Crown className="w-4 h-4 text-[#FFD700] mx-auto mb-1" />
          <p className="text-[#888888] text-[10px] uppercase">KOM</p>
          <p className="font-mono text-lg font-bold text-[#FFD700]">
            {segment.komTime ? formatDuration(segment.komTime) : '--'}
          </p>
        </div>
        <div className="card text-center">
          <TrendingUp className="w-4 h-4 text-[#00CC6A] mx-auto mb-1" />
          <p className="text-[#888888] text-[10px] uppercase">My Best</p>
          <p className="font-mono text-lg font-bold text-[#F5F5F5]">
            {myEffort ? formatDuration(myEffort.elapsedTime) : '--'}
          </p>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="card p-0 overflow-hidden">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-[#F5F5F5] flex items-center gap-2">
            <Medal className="w-4 h-4 text-[#FFD700]" />
            Leaderboard
          </h2>
          <span className="text-[#888888] text-xs">{efforts.length} efforts</span>
        </div>

        {efforts.length === 0 ? (
          <div className="px-4 pb-4 text-[#888888] text-sm">
            No efforts recorded yet. Be the first!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Segment leaderboard">
              <thead>
                <tr className="border-b border-[#2C2C2C]">
                  <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs w-12">#</th>
                  <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs">Athlete</th>
                  <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs">Time</th>
                  <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs hidden sm:table-cell">Date</th>
                  <th className="text-left px-4 py-2 text-[#888888] font-medium text-xs w-1/4"></th>
                </tr>
              </thead>
              <tbody>
                {efforts.map((effort, idx) => {
                  const isMe = effort.athleteId === user?.uid;
                  const isKom = idx === 0;
                  const bestTime = efforts[0]?.elapsedTime || 1;
                  const barWidth = (bestTime / effort.elapsedTime) * 100;

                  return (
                    <tr
                      key={effort.id}
                      className={`border-b border-[#2C2C2C]/50 transition-colors ${
                        isMe ? 'bg-[#FF4D00]/5' : 'hover:bg-[#242424]'
                      }`}
                    >
                      <td className="px-4 py-3">
                        {isKom ? (
                          <Crown className="w-4 h-4 text-[#FFD700]" />
                        ) : (
                          <span className="font-mono text-[#888888]">{idx + 1}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/athlete/${effort.athleteId}`}
                          className="flex items-center gap-2 hover:text-[#FF4D00] transition-colors"
                        >
                          <div className="w-6 h-6 rounded-full bg-[#2C2C2C] flex items-center justify-center overflow-hidden flex-shrink-0">
                            {effort.athletePhoto ? (
                              <img src={effort.athletePhoto} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-[10px] font-bold text-[#888888]">
                                {effort.athleteName[0]?.toUpperCase() || '?'}
                              </span>
                            )}
                          </div>
                          <span className={`text-sm ${isMe ? 'font-bold text-[#FF4D00]' : 'text-[#F5F5F5]'}`}>
                            {effort.athleteName}
                            {isMe && <span className="text-[#888888] text-xs ml-1">(you)</span>}
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-mono text-sm font-bold ${isKom ? 'text-[#FFD700]' : 'text-[#F5F5F5]'}`}>
                          {formatDuration(effort.elapsedTime)}
                        </span>
                        {effort.isPR && (
                          <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-[#00CC6A]/10 text-[#00CC6A] font-medium">
                            PR
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#888888] text-xs hidden sm:table-cell">
                        {effort.startTime?.toDate
                          ? formatRelativeTime(effort.startTime.toDate())
                          : ''}
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-1.5 bg-[#2C2C2C] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isKom ? 'bg-[#FFD700]' : 'bg-[#FF4D00]'}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Import needed for the stats grid
import { MapPin } from 'lucide-react';
