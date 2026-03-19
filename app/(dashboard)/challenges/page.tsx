'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { getActiveChallenges } from '@/lib/firebase/firestore';
import { formatDistance, formatDuration } from '@/lib/utils';
import type { Challenge } from '@/types';
import { Trophy, Target, Calendar, TrendingUp, Users } from 'lucide-react';

export default function ChallengesPage() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getActiveChallenges(20);
        setChallenges(data);
      } catch (err) {
        console.error('Failed to load challenges:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-8 w-40 skeleton" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-40 skeleton rounded-xl" />
        ))}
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Challenges</h1>
        <p className="text-[#888888] text-sm mt-1">Compete and push your limits</p>
      </div>

      {challenges.length === 0 ? (
        <div className="card text-center py-16">
          <Trophy className="w-12 h-12 text-[#2C2C2C] mx-auto mb-4" />
          <h2 className="font-display text-xl font-bold text-[#F5F5F5] mb-2">
            No active challenges
          </h2>
          <p className="text-[#888888]">
            Check back soon for new challenges to join!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {challenges.map((challenge) => {
            const myProgress = challenge.leaderboard.find(
              (p) => p.userId === user?.uid
            );
            const progressPct = myProgress
              ? Math.min(100, (myProgress.progress / challenge.target) * 100)
              : 0;

            return (
              <Link 
                key={challenge.id} 
                href={`/challenges/${challenge.id}`}
                className="card space-y-4 hover:border-[#FF4D00]/50 transition-all group block"
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 rounded-lg bg-[#FFD700]/10 flex items-center justify-center group-hover:bg-[#FFD700]/20 transition-colors">
                        <Trophy className="w-4 h-4 text-[#FFD700]" />
                      </div>
                      <h2 className="font-display text-lg font-bold text-[#F5F5F5] group-hover:text-[#FF4D00] transition-colors">
                        {challenge.title}
                      </h2>
                    </div>
                    <p className="text-[#888888] text-sm line-clamp-1">{challenge.description}</p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#00CC6A]/10 text-[#00CC6A] font-medium capitalize">
                    {challenge.period}
                  </span>
                </div>

                {/* Goal */}
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5 text-[#888888]">
                    <Target className="w-3.5 h-3.5" />
                    Goal: {formatMetric(challenge.metric, challenge.target)}
                  </div>
                  <div className="flex items-center gap-1.5 text-[#888888]">
                    <Users className="w-3.5 h-3.5" />
                    {challenge.participantCount} participants
                  </div>
                  <div className="flex items-center gap-1.5 text-[#888888]">
                    <Calendar className="w-3.5 h-3.5" />
                    {challenge.endDate?.toDate
                      ? `Ends ${challenge.endDate.toDate().toLocaleDateString()}`
                      : ''}
                  </div>
                </div>

                {/* Progress Bar */}
                {myProgress && (
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-[#888888]">Your Progress</span>
                      <span className="font-mono text-[#F5F5F5]">
                        {formatMetric(challenge.metric, myProgress.progress)} / {formatMetric(challenge.metric, challenge.target)}
                      </span>
                    </div>
                    <div className="h-2 bg-[#2C2C2C] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#FF4D00] to-[#FFD700] rounded-full transition-all duration-700"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Mini Leaderboard */}
                {challenge.leaderboard.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[#888888] text-xs font-medium">Top 3</p>
                    {challenge.leaderboard.slice(0, 3).map((p, idx) => (
                      <div
                        key={p.userId}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                          p.userId === user?.uid ? 'bg-[#FF4D00]/5' : 'bg-[#242424]'
                        }`}
                      >
                        <span className="font-mono text-[#888888] w-5">
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                        </span>
                        <div className="w-5 h-5 rounded-full bg-[#2C2C2C] flex items-center justify-center overflow-hidden flex-shrink-0">
                          {p.userPhoto ? (
                            <img src={p.userPhoto} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[8px] font-bold text-[#888888]">
                              {p.userName[0]?.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <span className={`flex-1 ${p.userId === user?.uid ? 'text-[#FF4D00] font-medium' : 'text-[#F5F5F5]'}`}>
                          {p.userName}
                        </span>
                        <span className="font-mono text-xs text-[#888888]">
                          {formatMetric(challenge.metric, p.progress)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Join Button */}
                {!myProgress && (
                  <button
                    className="btn-primary w-full py-2.5 text-sm mt-4"
                    aria-label={`Join ${challenge.title}`}
                  >
                    Join Challenge
                  </button>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
