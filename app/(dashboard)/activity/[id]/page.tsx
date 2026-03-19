'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { getActivity, deleteActivity } from '@/lib/firebase/firestore';
import {
  formatDistance,
  formatDuration,
  formatPace,
  formatElevation,
  formatRelativeTime,
  activityIcon,
} from '@/lib/utils';
import type { Activity } from '@/types';
import MapView from '@/components/maps/MapView';
import ElevationChart from '@/components/maps/ElevationChart';
import SplitsTable from '@/components/activity/SplitsTable';
import StatsBar from '@/components/activity/StatsBar';
import KudosButton from '@/components/social/KudosButton';
import CommentBox from '@/components/social/CommentBox';
import { ArrowLeft, Edit, Trash2, Share2, Trophy } from 'lucide-react';

export default function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadActivity() {
      if (!id) return;
      try {
        const data = await getActivity(id);
        setActivity(data);
      } catch (err) {
        console.error('Failed to load activity:', err);
      } finally {
        setLoading(false);
      }
    }
    loadActivity();
  }, [id]);

  const isOwner = user?.uid === activity?.userId;

  const handleDelete = async () => {
    if (!activity || !confirm('Delete this activity? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await deleteActivity(activity.id, activity.userId);
      router.push('/feed');
    } catch (err) {
      console.error('Failed to delete activity:', err);
      setDeleting(false);
    }
  };

  // Build elevation data from splits
  const elevationData = activity?.splits
    ? activity.splits.map((split, i) => ({
        distance: split.km,
        elevation:
          activity.splits
            .slice(0, i + 1)
            .reduce((acc, s) => acc + s.elevationGain - s.elevationLoss, 0) +
          (activity.startLatLng ? 0 : 0), // base elevation
      }))
    : [];

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-8 w-40 skeleton" />
        <div className="h-[400px] skeleton rounded-xl" />
        <div className="grid grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 skeleton rounded-xl" />
          ))}
        </div>
        <div className="h-48 skeleton rounded-xl" />
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="text-center py-20">
        <h2 className="font-display text-2xl font-bold text-[#F5F5F5] mb-2">
          Activity not found
        </h2>
        <p className="text-[#888888] mb-6">
          This activity doesn&apos;t exist or has been deleted.
        </p>
        <Link href="/feed" className="btn-primary py-2 px-4 text-sm inline-flex">
          <ArrowLeft className="w-4 h-4" />
          Back to Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link
            href="/feed"
            className="text-[#888888] hover:text-[#F5F5F5] text-sm flex items-center gap-1 mb-3 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Feed
          </Link>

          <div className="flex items-center gap-3">
            {/* Athlete Link */}
            <Link
              href={`/athlete/${activity.userId}`}
              className="w-10 h-10 rounded-full bg-[#2C2C2C] flex items-center justify-center overflow-hidden flex-shrink-0"
            >
              {activity.athletePhoto ? (
                <img src={activity.athletePhoto} alt={activity.athleteName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-sm font-bold text-[#888888]">
                  {activity.athleteName?.[0]?.toUpperCase() || '?'}
                </span>
              )}
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">{activityIcon(activity.type)}</span>
                <h1 className="font-display text-2xl font-bold text-[#F5F5F5]">
                  {activity.title}
                </h1>
              </div>
              <p className="text-[#888888] text-sm">
                <Link href={`/athlete/${activity.userId}`} className="hover:text-[#F5F5F5] transition-colors">
                  {activity.athleteName}
                </Link>
                {' · '}
                {activity.startTime?.toDate
                  ? formatRelativeTime(activity.startTime.toDate())
                  : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {isOwner && (
            <>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="p-2 rounded-lg text-[#888888] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                aria-label="Delete activity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            className="p-2 rounded-lg text-[#888888] hover:text-[#F5F5F5] hover:bg-[#242424] transition-colors"
            aria-label="Share activity"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Description */}
      {activity.description && (
        <p className="text-[#F5F5F5] text-sm leading-relaxed">{activity.description}</p>
      )}

      {/* Stats Grid */}
      <StatsBar
        distance={activity.distance}
        duration={activity.duration}
        avgPace={activity.avgPace}
        elevationGain={activity.elevationGain}
        avgHeartRate={activity.avgHeartRate}
        avgCadence={activity.avgCadence}
        calories={activity.calories}
      />

      {/* Map */}
      {activity.polyline && (
        <MapView polyline={activity.polyline} height="350px" />
      )}

      {/* Elevation Chart */}
      {elevationData.length > 0 && (
        <ElevationChart data={elevationData} />
      )}

      {/* Splits Table */}
      {activity.splits && activity.splits.length > 0 && (
        <SplitsTable splits={activity.splits} />
      )}

      {/* Best Efforts */}
      {activity.bestEfforts && activity.bestEfforts.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-medium text-[#F5F5F5] mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#FFD700]" />
            Best Efforts
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activity.bestEfforts.map((effort) => (
              <div
                key={effort.label}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#242424] border border-[#2C2C2C]"
              >
                <span className="text-[#F5F5F5] text-sm">{effort.label}</span>
                <span className="font-mono text-sm font-bold text-[#FFD700]">
                  {formatDuration(effort.elapsedTimeSeconds)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Social Actions */}
      <div className="flex items-center gap-3 pt-2">
        <KudosButton activityId={activity.id} initialCount={activity.kudosCount || 0} />
        <CommentBox activityId={activity.id} initialCount={activity.commentCount || 0} />
      </div>
    </div>
  );
}
