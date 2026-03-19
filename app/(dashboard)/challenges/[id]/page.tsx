'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { getChallenge } from '@/lib/firebase/firestore';
import { formatDistance, formatDuration } from '@/lib/utils';
import type { Challenge } from '@/types';
import { 
  Trophy, 
  Target, 
  Calendar, 
  Users, 
  ArrowLeft,
  Medal,
  ChevronRight,
  TrendingUp,
  Clock,
  Flag
} from 'lucide-react';

export default function ChallengeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const data = await getChallenge(id);
        setChallenge(data);
      } catch (err) {
        console.error('Failed to load challenge:', err);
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
        <div className="h-8 w-64 skeleton" />
        <div className="h-64 skeleton rounded-xl" />
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="text-center py-20">
        <h2 className="font-display text-2xl font-bold text-[#F5F5F5] mb-2">Challenge not found</h2>
        <Link href="/challenges" className="btn-primary py-2 px-4 text-sm mt-4 inline-flex">
          <ArrowLeft className="w-4 h-4" />
          Back to Challenges
        </Link>
      </div>
    );
  }

  const formatMetric = (metric: string, value: number): string => {
    switch (metric) {
      case 'distance': return formatDistance(value);
      case 'elevation': return `${Math.round(value)}m`;
      case 'time': return formatDuration(value);
      case 'activities': return `${value}`;
      default: return `${value}`;
    }
  };

  const myProgress = challenge.leaderboard.find((p) => p.userId === user?.uid);
  const progressPct = myProgress 
    ? Math.min(100, (myProgress.progress / challenge.target) * 100) 
    : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Hero Header */}
      <div className="card bg-gradient-to-br from-[#242424] to-[#1A1A1A] border-[#FF4D00]/20 p-8">
        <Link 
          href="/challenges"
          className="text-[#888888] hover:text-[#F5F5F5] flex items-center gap-1 text-sm mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Challenges
        </Link>
        
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
          <div className="w-20 h-20 rounded-2xl bg-[#FFD700]/10 flex items-center justify-center border border-[#FFD700]/20 shrink-0">
            <Trophy className="w-10 h-10 text-[#FFD700]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF4D00] text-white font-bold uppercase tracking-wider">
                {challenge.period}
              </span>
              <span className="text-[#888888] text-xs flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Ends {challenge.endDate?.toDate?.().toLocaleDateString()}
              </span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-[#F5F5F5] tracking-tight mb-2">
              {challenge.title}
            </h1>
            <p className="text-[#888888] text-sm leading-relaxed max-w-2xl">
              {challenge.description}
            </p>
          </div>
          {!myProgress && (
            <button className="btn-primary py-3 px-8 text-base shadow-xl shadow-[#FF4D00]/20 w-full md:w-auto">
              Join Now
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Stats & Progress */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card space-y-6">
            <h3 className="text-sm font-bold text-[#F5F5F5] uppercase tracking-widest">The Goal</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-[#FF4D00]" />
                <div>
                  <p className="text-[10px] text-[#888888] uppercase">Target</p>
                  <p className="font-mono text-lg font-bold text-[#F5F5F5]">
                    {formatMetric(challenge.metric, challenge.target)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-[10px] text-[#888888] uppercase">Participants</p>
                  <p className="font-mono text-lg font-bold text-[#F5F5F5]">
                    {challenge.participantCount}
                  </p>
                </div>
              </div>
            </div>

            {myProgress && (
              <div className="pt-6 border-t border-[#2C2C2C] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#F5F5F5] uppercase">Your Progress</h3>
                  <span className="font-mono text-xs text-[#FF4D00]">{Math.floor(progressPct)}%</span>
                </div>
                <div className="h-3 bg-[#2C2C2C] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#FF4D00] to-[#FFD700] rounded-full transition-all duration-1000"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="text-center font-mono text-sm text-[#F5F5F5]">
                  {formatMetric(challenge.metric, myProgress.progress)} / {formatMetric(challenge.metric, challenge.target)}
                </p>
              </div>
            )}
          </div>

          <div className="card bg-[#FFD700]/5 border-[#FFD700]/10">
            <div className="flex items-center gap-3 mb-2">
              <Flag className="w-4 h-4 text-[#FFD700]" />
              <h3 className="text-xs font-bold text-[#FFD700] uppercase">Trophy Room</h3>
            </div>
            <p className="text-[#888888] text-xs">Complete this challenge to earn a digital badge for your profile.</p>
          </div>
        </div>

        {/* Right Column: Leaderboard */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#F5F5F5] flex items-center gap-2">
              <Medal className="w-5 h-5 text-[#FFD700]" />
              Leaderboard
            </h2>
          </div>

          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#2C2C2C] bg-[#1A1A1A]">
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#888888] uppercase w-16">Rank</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#888888] uppercase">Athlete</th>
                    <th className="px-6 py-4 text-right text-[10px] font-bold text-[#888888] uppercase">Progress</th>
                    <th className="px-6 py-4 text-right text-[10px] font-bold text-[#888888] uppercase w-32">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2C2C2C]">
                  {challenge.leaderboard.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-[#888888]">
                        Be the first to join and log progress!
                      </td>
                    </tr>
                  ) : (
                    challenge.leaderboard.map((p, idx) => {
                      const isMe = p.userId === user?.uid;
                      const pPct = Math.min(100, (p.progress / challenge.target) * 100);
                      
                      return (
                        <tr key={p.userId} className={`${isMe ? 'bg-[#FF4D00]/5' : 'hover:bg-[#242424]'} transition-colors group`}>
                          <td className="px-6 py-4">
                            <span className={`font-mono font-bold ${idx < 3 ? 'text-[#FFD700]' : 'text-[#888888]'}`}>
                              {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#2C2C2C] overflow-hidden border border-[#2C2C2C] group-hover:border-[#FF4D00]/30 transition-colors">
                                {p.userPhoto ? (
                                  <img src={p.userPhoto} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-[#888888]">
                                    {p.userName[0]}
                                  </div>
                                )}
                              </div>
                              <span className={`font-medium ${isMe ? 'text-[#FF4D00]' : 'text-[#F5F5F5]'}`}>
                                {p.userName}
                                {isMe && <span className="text-[10px] ml-1 text-[#888888] font-normal">(You)</span>}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span className="font-mono text-[#F5F5F5] font-bold">
                              {formatMetric(challenge.metric, p.progress)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="w-24 h-1.5 bg-[#2C2C2C] rounded-full overflow-hidden ml-auto">
                              <div 
                                className={`h-full rounded-full ${pPct >= 100 ? 'bg-[#00CC6A]' : 'bg-[#FF4D00]'}`}
                                style={{ width: `${pPct}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
