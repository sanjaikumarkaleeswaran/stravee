'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { getClub, queryDocuments } from '@/lib/firebase/firestore';
import { formatDistance, formatDuration, activityIcon, formatRelativeTime } from '@/lib/utils';
import type { Club, Activity } from '@/types';
import { 
  Users, 
  Trophy, 
  Calendar, 
  Globe, 
  MapPin, 
  ArrowLeft,
  Settings,
  UserPlus,
  TrendingUp,
  MessageCircle,
  Share2
} from 'lucide-react';
import { where, orderBy, limit } from 'firebase/firestore';

export default function ClubDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [club, setClub] = useState<Club | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const clubData = await getClub(id);
        setClub(clubData);
        
        // Fetch recent activities from club members
        if (clubData?.members.length) {
          const clubActivities = await queryDocuments<Activity>('activities', [
            where('userId', 'in', clubData.members.slice(0, 10)),
            orderBy('startTime', 'desc'),
            limit(10)
          ]);
          setActivities(clubActivities);
        }
      } catch (err) {
        console.error('Failed to load club:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-40 skeleton rounded-xl" />
        <div className="h-8 w-48 skeleton" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 skeleton rounded-xl" />
        ))}
      </div>
    );
  }

  if (!club) {
    return (
      <div className="text-center py-20">
        <h2 className="font-display text-2xl font-bold text-[#F5F5F5] mb-2">Club not found</h2>
        <Link href="/clubs" className="btn-primary py-2 px-4 text-sm mt-4 inline-flex">
          <ArrowLeft className="w-4 h-4" />
          Back to Clubs
        </Link>
      </div>
    );
  }

  const isMember = club.members.includes(user?.uid || '');
  const isAdmin = club.admins.includes(user?.uid || '');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="relative h-48 sm:h-64 rounded-2xl overflow-hidden bg-[#1A1A1A] border border-[#2C2C2C]">
        {club.coverPhoto ? (
          <img src={club.coverPhoto} alt="" className="w-full h-full object-cover grayscale-[0.2]" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#2C2C2C] to-[#1A1A1A] flex items-center justify-center">
            <Users className="w-20 h-20 text-[#2C2C2C]" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#0F0F0F] to-transparent">
          <Link 
            href="/clubs"
            className="text-white/70 hover:text-white flex items-center gap-1 text-sm mb-4 transition-colors w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            Clubs
          </Link>
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#FF4D00] text-white font-bold uppercase">
                  {club.sport}
                </span>
                {club.isPrivate && <Globe className="w-3.5 h-3.5 text-[#888888]" />}
              </div>
              <h1 className="font-display text-3xl font-bold text-white tracking-tight">
                {club.name}
              </h1>
            </div>
            
            <div className="flex items-center gap-2 mb-1">
              {isAdmin && (
                <button className="p-2.5 rounded-xl bg-[#2C2C2C] text-[#F5F5F5] hover:bg-[#3C3C3C] transition-colors">
                  <Settings className="w-5 h-5" />
                </button>
              )}
              {isMember ? (
                <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00CC6A]/10 text-[#00CC6A] font-medium text-sm backdrop-blur-sm">
                  Member
                </span>
              ) : (
                <button className="btn-primary py-2.5 px-6 text-sm">
                  Join Club
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="card space-y-4">
            <div>
              <p className="text-[#888888] text-xs font-bold uppercase tracking-wider mb-2">Description</p>
              <p className="text-[#F5F5F5] text-sm leading-relaxed">{club.description}</p>
            </div>
            <div className="flex flex-col gap-3 pt-4 border-t border-[#2C2C2C]">
              <div className="flex items-center gap-3 text-sm text-[#888888]">
                <Users className="w-4 h-4" />
                <span className="text-[#F5F5F5] font-medium">{club.memberCount} members</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#888888]">
                <Trophy className="w-4 h-4" />
                <span>3 Active Challenges</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#888888]">
                <Calendar className="w-4 h-4" />
                <span>Founded 2024</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#F5F5F5]">Recent Activity</h2>
          {activities.length === 0 ? (
            <div className="card text-center py-20 grayscale brightness-75 bg-[#0F0F0F]">
              <TrendingUp className="w-12 h-12 text-[#2C2C2C] mx-auto mb-4" />
              <p className="text-[#888888] text-sm">No recent activities in this club</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <Link 
                  key={activity.id}
                  href={`/activity/${activity.id}`}
                  className="card card-hover block"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#2C2C2C] flex items-center justify-center text-[10px] font-bold text-[#888888]">
                        {activity.athleteName[0]}
                      </div>
                      <div>
                        <p className="text-[#F5F5F5] font-semibold text-xs">{activity.athleteName}</p>
                        <p className="text-[#888888] text-[10px]">{formatRelativeTime(activity.startTime.toDate())}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">{activityIcon(activity.type)}</span>
                    <h4 className="font-body font-bold text-sm text-[#F5F5F5]">{activity.title}</h4>
                  </div>
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="font-mono text-base font-bold text-[#F5F5F5]">{formatDistance(activity.distance)}</p>
                      <p className="text-[10px] text-[#888888] uppercase tracking-wider">Distance</p>
                    </div>
                    <div>
                      <p className="font-mono text-base font-bold text-[#F5F5F5]">{formatDuration(activity.duration)}</p>
                      <p className="text-[10px] text-[#888888] uppercase tracking-wider">Time</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
