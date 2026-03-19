'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  getUserProfile,
  getUserActivities,
  isFollowing,
  followUser,
  unfollowUser,
} from '@/lib/firebase/firestore';
import { formatDistance, formatDuration, formatPace, activityIcon, formatRelativeTime } from '@/lib/utils';
import type { UserProfile, Activity } from '@/types';
import {
  MapPin,
  Calendar,
  UserPlus,
  UserMinus,
  Settings,
  Trophy,
  TrendingUp,
  Clock,
  Mountain,
  ArrowRight
} from 'lucide-react';

export default function AthleteProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [athlete, setAthlete] = useState<UserProfile | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  const isOwnProfile = user?.uid === id;

  useEffect(() => {
    async function loadProfile() {
      if (!id) return;
      setLoading(true);
      try {
        const [profileData, activitiesData] = await Promise.all([
          getUserProfile(id),
          getUserActivities(id, 10),
        ]);
        setAthlete(profileData);
        setActivities(activitiesData);

        if (user && !isOwnProfile) {
          const isFollow = await isFollowing(user.uid, id);
          setFollowing(isFollow);
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [id, user, isOwnProfile]);

  const handleFollow = async () => {
    if (!user || !id) return;
    setFollowLoading(true);
    try {
      if (following) {
        await unfollowUser(user.uid, id);
        setFollowing(false);
        if (athlete) {
          setAthlete({ ...athlete, followerCount: athlete.followerCount - 1 });
        }
      } else {
        await followUser(user.uid, id);
        setFollowing(true);
        if (athlete) {
          setAthlete({ ...athlete, followerCount: athlete.followerCount + 1 });
        }
      }
    } catch (err) {
      console.error('Follow action failed:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 max-w-5xl mx-auto page-enter">
        <div className="card p-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full skeleton" />
            <div className="flex-1 space-y-4">
              <div className="h-8 w-64 skeleton" />
              <div className="h-4 w-40 skeleton" />
              <div className="h-4 w-full skeleton" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 skeleton rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!athlete) {
    return (
      <div className="text-center py-32 page-enter">
        <div className="w-20 h-20 bg-white/[0.03] rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Trophy className="w-10 h-10 text-[#2C2C2C]" />
        </div>
        <h2 className="font-display text-3xl font-extrabold text-white tracking-tight">Athlete not found</h2>
        <p className="text-[#949494] mt-2 font-medium">This profile doesn&apos;t exist or has been removed.</p>
        <Link href="/feed" className="btn-primary mt-8 py-3 px-8 inline-flex">Back to Feed</Link>
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-5xl mx-auto pb-20 page-enter">
      {/* Profile Header Block */}
      <div className="relative overflow-hidden card bg-gradient-to-br from-[#141414] to-[#0A0A0A] p-8 sm:p-10 border-white/[0.05]">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none transform rotate-12">
          {athlete.sports.includes('cycling') ? <Mountain className="w-48 h-48 text-white" /> : <TrendingUp className="w-48 h-48 text-white" />}
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start text-center md:text-left gap-8">
          {/* Avatar with Ring */}
          <div className="relative group shrink-0">
            <div className="absolute inset-0 bg-[#FF4D00] blur-xl opacity-20 group-hover:opacity-40 transition-opacity rounded-full" />
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-white/[0.05] bg-[#1F1F1F] flex items-center justify-center overflow-hidden relative z-10 shadow-2xl">
              {athlete.photoURL ? (
                <img src={athlete.photoURL} alt={athlete.displayName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-extrabold text-[#555555]">{athlete.displayName[0]?.toUpperCase()}</span>
              )}
            </div>
            {athlete.followerCount > 100 && (
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#FF4D00] rounded-full border-4 border-[#0A0A0A] flex items-center justify-center z-20">
                <Trophy className="w-3.5 h-3.5 text-white" />
              </div>
            )}
          </div>

          <div className="flex-1 space-y-4 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h1 className="font-display text-4xl font-extrabold text-white tracking-tight truncate leading-tight">
                  {athlete.displayName}
                </h1>
                {athlete.location && (
                  <p className="text-[#949494] font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center md:justify-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#FF4D00]" />
                    {athlete.location}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-center gap-3">
                {isOwnProfile ? (
                  <Link href="/settings" className="btn-secondary py-2.5 px-6 text-xs shadow-xl">
                    <Settings className="w-4 h-4" />
                    <span className="uppercase tracking-widest font-bold">Settings</span>
                  </Link>
                ) : (
                  <button
                    onClick={handleFollow}
                    disabled={followLoading}
                    className={`py-2.5 px-8 text-xs rounded-2xl font-bold uppercase tracking-widest transition-all shadow-xl ${
                      following
                        ? 'bg-white/[0.05] text-white border border-white/[0.1] hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20'
                        : 'btn-primary'
                    }`}
                  >
                    {following ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>
            </div>

            {athlete.bio && (
              <p className="text-[#949494] text-sm font-medium leading-relaxed max-w-2xl mx-auto md:mx-0">
                {athlete.bio}
              </p>
            )}

            <div className="flex items-center justify-center md:justify-start gap-8 pt-2">
              <div className="text-center md:text-left">
                <p className="font-mono text-xl font-bold text-white tracking-tight">{athlete.followerCount}</p>
                <p className="text-[#555555] text-[10px] font-bold uppercase tracking-widest">Followers</p>
              </div>
              <div className="text-center md:text-left">
                <p className="font-mono text-xl font-bold text-white tracking-tight">{athlete.followingCount}</p>
                <p className="text-[#555555] text-[10px] font-bold uppercase tracking-widest">Following</p>
              </div>
              <div className="text-center md:text-left">
                <p className="font-mono text-xl font-bold text-white tracking-tight">{athlete.activityCount}</p>
                <p className="text-[#555555] text-[10px] font-bold uppercase tracking-widest">Activities</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-2">
              {athlete.sports.map((sport) => (
                <span key={sport} className="px-3 py-1 rounded-lg bg-white/[0.03] border border-white/[0.05] text-[#949494] text-[10px] font-bold uppercase tracking-wider">
                  {sport}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Feed Column */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-display text-2xl font-extrabold text-white tracking-tight">Recent Workouts</h2>
            <div className="p-1 px-3 rounded-full bg-white/[0.03] text-[9px] font-bold text-[#555555] border border-white/[0.05] tracking-widest uppercase">
              LAST 10 ENTRIES
            </div>
          </div>

          <div className="space-y-4">
            {activities.length === 0 ? (
              <div className="card text-center py-20 bg-transparent border-dashed border-white/[0.05]">
                <Trophy className="w-12 h-12 text-[#1A1A1A] mx-auto mb-4" />
                <p className="text-[#555555] font-medium italic">No recorded activities found</p>
              </div>
            ) : (
              activities.map((activity) => (
                <Link
                  key={activity.id}
                  href={`/activity/${activity.id}`}
                  className="card card-hover flex items-center justify-between group p-6 border-white/[0.04] bg-[#0F0F0F]"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-white/[0.03] flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform">
                      {activityIcon(activity.type)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white group-hover:text-[#FF4D00] transition-colors leading-snug line-clamp-1">{activity.title}</h3>
                      <p className="text-[10px] font-mono font-bold text-[#555555] uppercase tracking-tighter mt-1">
                        {activity.startTime?.toDate ? formatRelativeTime(activity.startTime.toDate()) : 'Recently'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-8 text-right pr-2">
                    <div className="hidden sm:block">
                      <p className="font-mono text-sm font-bold text-white tabular-nums tracking-tighter">{formatDistance(activity.distance)}</p>
                      <p className="text-[#555555] text-[9px] font-bold uppercase tracking-widest">Dist</p>
                    </div>
                    <div>
                      <p className="font-mono text-sm font-bold text-[#FF4D00] tabular-nums tracking-tighter">{formatPace(activity.avgPace)}</p>
                      <p className="text-[#555555] text-[9px] font-bold uppercase tracking-widest">Pace</p>
                    </div>
                    <div className="p-2 rounded-xl bg-white/[0.02] group-hover:bg-[#FF4D00]/10 transition-all ml-2">
                      <ArrowRight className="w-4 h-4 text-[#2C2C2C] group-hover:text-[#FF4D00]" />
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-10">
          {/* Gear Tracker Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="font-display text-lg font-bold text-white tracking-tight">Active Gear</h2>
              <Trophy className="w-4 h-4 text-[#FFD600] opacity-50" />
            </div>
            <div className="space-y-3">
              {athlete.gear.length > 0 ? athlete.gear.map((item) => (
                <div key={item.id} className="card p-4 border-white/[0.04] bg-[#0F0F0F] flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.03] flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                    {item.type === 'shoes' ? '👟' : item.type === 'bike' ? '🚲' : '⚡'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{item.name}</p>
                    <div className="flex items-center justify-between mt-2 mb-1">
                      <span className="text-[9px] font-mono font-bold text-[#555555] uppercase">Usage</span>
                      <span className="text-[9px] font-mono font-bold text-[#FF4D00]">{formatDistance(item.totalDistance)}</span>
                    </div>
                    <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#FF4D00] to-orange-400 rounded-full" style={{ width: `${Math.min(100, (item.totalDistance / 800000) * 100)}%` }} />
                    </div>
                  </div>
                </div>
              )) : (
                <div className="card text-center py-10 bg-transparent border-dashed border-white/[0.05]">
                  <p className="text-[10px] text-[#555555] font-bold uppercase tracking-widest">No gear tracked</p>
                </div>
              )}
            </div>
          </section>

          {/* Social Links/Followers would go here */}
          {isOwnProfile && (
            <div className="card bg-gradient-to-br from-[#FF4D00]/[0.05] to-transparent border-[#FF4D00]/10 p-6">
              <h3 className="text-white font-bold text-sm mb-3">Profile Visibility</h3>
              <p className="text-[#949494] text-xs font-medium leading-relaxed mb-4">
                Your profile is currently public and visible to all StrideX athletes.
              </p>
              <button className="w-full py-2 bg-white/[0.05] hover:bg-white/[0.1] text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all">
                Privacy Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
