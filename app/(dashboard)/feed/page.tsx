'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { subscribeFeed } from '@/lib/firebase/firestore';
import FeedItemCard from '@/components/activity/FeedItemCard';
import type { FeedItem } from '@/types';
import { Upload, TrendingUp, Search, UserPlus, Users, BarChart3, Trophy, ArrowRight } from 'lucide-react';

export default function FeedPage() {
  const { user, profile } = useAuth();
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Real-time subscription to the user's social feed
    const unsubscribe = subscribeFeed(user.uid, (items) => {
      setFeedItems(items);
      setLoading(false);
    }, 25);

    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="font-display text-4xl font-extrabold text-[#F5F5F5] mb-8">Activity Feed</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="card h-64 skeleton rounded-xl" />
            ))}
          </div>
          <div className="lg:col-span-1 hidden lg:block">
            <div className="card h-48 skeleton rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl font-extrabold text-[#F5F5F5] tracking-tight">
          Activity <span className="text-[#FF4D00]">Feed</span>
        </h1>
        <div className="flex items-center gap-2">
          <Link 
            href="/upload" 
            className="btn-secondary py-2.5 px-4 text-sm font-bold"
            id="upload-activity-btn"
          >
            <Upload className="w-4 h-4" />
            Upload
          </Link>
          <Link 
            href="/record" 
            className="btn-primary py-2.5 px-5 text-sm font-bold shadow-lg shadow-[#FF4D00]/20"
            id="record-activity-btn"
          >
            Record
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-6">
          {feedItems.length === 0 ? (
            <div className="card text-center py-20 border-dashed border-2 border-[#2C2C2C] bg-transparent">
              <div className="w-16 h-16 bg-[#1A1A1A] rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-[#2C2C2C]" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#F5F5F5] mb-3">
                Your feed is quiet
              </h2>
              <p className="text-[#888888] mb-8 max-w-sm mx-auto text-sm leading-relaxed">
                Activities from people you follow will appear here. Start by following some friends or record your first activity!
              </p>
              <div className="flex items-center justify-center gap-4">
                <Link href="/record" className="btn-primary py-2.5 px-6 text-sm">
                  Record Activity
                </Link>
                <Link href="/search" className="btn-secondary py-2.5 px-6 text-sm flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Find Athletes
                </Link>
              </div>
            </div>
          ) : (
            <>
              {feedItems.map((item) => (
                <FeedItemCard 
                  key={`${item.activityId}-${item.createdAt?.toMillis?.() || 'pending'}`} 
                  item={item} 
                />
              ))}
              
              <div className="text-center py-12 border-t border-[#2C2C2C]/50">
                <p className="text-[#888888] text-xs uppercase tracking-widest font-bold opacity-50">
                  You&apos;re all caught up
                </p>
              </div>
            </>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6 hidden lg:block">
          {/* Athlete Profile Summary */}
          <div className="card group overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF4D00] to-orange-400" />
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full ring-2 ring-[#FF4D00]/20 group-hover:ring-[#FF4D00]/50 transition-all overflow-hidden bg-[#1A1A1A]">
                {profile?.photoURL ? (
                  <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-[#888888]">
                    {profile?.displayName?.[0] || 'U'}
                  </div>
                )}
              </div>
              <div>
                <Link href={`/athlete/${user?.uid}`} className="text-sm font-bold text-[#F5F5F5] hover:text-[#FF4D00] transition-colors block">
                  {profile?.displayName || 'Set your name'}
                </Link>
                <p className="text-[10px] text-[#888888] mt-0.5">{profile?.location || 'Add your location'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-[#888888] uppercase tracking-wider font-bold mb-1">Followers</p>
                <p className="font-mono text-xl font-bold text-[#F5F5F5]">{profile?.followerCount || 0}</p>
              </div>
              <div className="border-l border-[#2C2C2C] pl-4">
                <p className="text-[10px] text-[#888888] uppercase tracking-wider font-bold mb-1">Following</p>
                <p className="font-mono text-xl font-bold text-[#F5F5F5]">{profile?.followingCount || 0}</p>
              </div>
            </div>
          </div>

          {/* Suggested Athletes */}
          <div className="card space-y-4">
            <h3 className="font-display font-bold text-[#F5F5F5] text-sm flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#FF4D00]" />
              Suggested Athletes
            </h3>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1A1A1A] border border-[#2C2C2C] flex items-center justify-center text-[10px] font-bold text-[#888888]">
                      A{i+1}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#F5F5F5]">Athlete {i+1}</p>
                      <p className="text-[10px] text-[#888888]">Trending athlete</p>
                    </div>
                  </div>
                  <button className="p-1.5 rounded-lg bg-[#242424] text-[#888888] hover:text-[#F5F5F5] hover:bg-[#FF4D00]/10 transition-all">
                    <UserPlus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <Link href="/search" className="text-[10px] font-bold text-[#FF4D00] hover:underline uppercase tracking-tighter block pt-2">
              Search all athletes
            </Link>
          </div>

          {/* Quick Links */}
          <div className="card p-0 overflow-hidden">
            <Link href="/dashboard" className="flex items-center justify-between p-4 hover:bg-[#1A1A1A] transition-colors group">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-medium text-[#F5F5F5]">My Dashboard</span>
              </div>
              <TrendingUp className="w-3.5 h-3.5 text-[#2C2C2C] group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
            </Link>
            <Link href="/challenges" className="flex items-center justify-between p-4 border-t border-[#2C2C2C] hover:bg-[#1A1A1A] transition-colors group">
              <div className="flex items-center gap-3">
                <Trophy className="w-4 h-4 text-[#FFD700]" />
                <span className="text-xs font-medium text-[#F5F5F5]">Active Challenges</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#2C2C2C] group-hover:text-[#FFD700] group-hover:translate-x-1 transition-all" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
