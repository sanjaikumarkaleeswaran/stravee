'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { getUserActivities } from '@/lib/firebase/firestore';
import { formatDistance, formatDuration, formatPace } from '@/lib/utils';
import type { Activity } from '@/types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  MapPin,
  Clock,
  Mountain,
  Flame,
  Trophy,
  Zap,
  Calendar,
  BarChart3
} from 'lucide-react';

interface WeeklyData {
  week: string;
  distance: number;
  time: number;
  activities: number;
  elevation: number;
}

export default function DashboardPage() {
  return (
    <div className="page-enter">
      <h1 className="sr-only">Dashboard</h1>
      <DashboardContent />
    </div>
  );
}

function DashboardContent() {
  const { user, profile } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const data = await getUserActivities(user.uid, 50);
        setActivities(data);
      } catch (err) {
        console.error('Failed to load activities:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        <div className="space-y-2">
          <div className="h-8 w-48 skeleton" />
          <div className="h-4 w-32 skeleton" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 skeleton rounded-xl" />
          ))}
        </div>
        <div className="h-80 skeleton rounded-2xl" />
      </div>
    );
  }

  // Calculate stats
  const totalDistance = activities.reduce((acc, a) => acc + (a.distance || 0), 0);
  const totalTime = activities.reduce((acc, a) => acc + (a.duration || 0), 0);
  const totalElevation = activities.reduce((acc, a) => acc + (a.elevationGain || 0), 0);
  const totalActivities = activities.length;

  // Weekly data for chart
  const weeklyData = calculateWeeklyData(activities);

  // Personal records
  const prs = calculatePersonalRecords(activities);

  // Streak
  const { currentStreak, longestStreak } = calculateStreaks(activities);

  return (
    <div className="space-y-10 max-w-5xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-white tracking-tight">Dashboard</h1>
          <p className="text-[#949494] font-medium mt-1">
            Performance overview for <span className="text-[#FF4D00]">{profile?.displayName || 'Athlete'}</span>
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#949494] uppercase tracking-widest bg-white/[0.03] px-3 py-1.5 rounded-lg border border-white/[0.05]">
          <Calendar className="w-3.5 h-3.5" />
          Last 3 months
        </div>
      </div>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card group hover:bg-white/[0.02]">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#FF4D00] opacity-0 group-hover:opacity-100 transition-opacity" />
          <MapPin className="w-5 h-5 text-[#FF4D00] opacity-50 mb-3" />
          <p className="text-[#949494] text-[9px] font-bold uppercase tracking-[0.1em] mb-1">Total distance</p>
          <div className="flex items-baseline gap-1">
            <p className="font-mono text-3xl font-bold text-white tracking-tighter tabular-nums">
              {(totalDistance / 1000).toFixed(0)}
            </p>
            <span className="text-xs font-medium text-[#949494]">km</span>
          </div>
        </div>
        
        <div className="card group hover:bg-white/[0.02]">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Clock className="w-5 h-5 text-blue-400 opacity-50 mb-3" />
          <p className="text-[#949494] text-[9px] font-bold uppercase tracking-[0.1em] mb-1">Active time</p>
          <div className="flex items-baseline gap-1">
            <p className="font-mono text-3xl font-bold text-white tracking-tighter tabular-nums">
              {Math.floor(totalTime / 3600)}
            </p>
            <span className="text-xs font-medium text-[#949494]">hrs</span>
          </div>
        </div>

        <div className="card group hover:bg-white/[0.02]">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#FFD600] opacity-0 group-hover:opacity-100 transition-opacity" />
          <Mountain className="w-5 h-5 text-[#FFD600] opacity-50 mb-3" />
          <p className="text-[#949494] text-[9px] font-bold uppercase tracking-[0.1em] mb-1">Elev. gained</p>
          <div className="flex items-baseline gap-1">
            <p className="font-mono text-3xl font-bold text-white tracking-tighter tabular-nums">
              {Math.round(totalElevation).toLocaleString()}
            </p>
            <span className="text-xs font-medium text-[#949494]">m</span>
          </div>
        </div>

        <div className="card group hover:bg-white/[0.02]">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#00E676] opacity-0 group-hover:opacity-100 transition-opacity" />
          <TrendingUp className="w-5 h-5 text-[#00E676] opacity-50 mb-3" />
          <p className="text-[#949494] text-[9px] font-bold uppercase tracking-[0.1em] mb-1">Activities</p>
          <div className="flex items-baseline gap-1">
            <p className="font-mono text-3xl font-bold text-white tracking-tighter tabular-nums">
              {totalActivities}
            </p>
            <span className="text-xs font-medium text-[#949494]">runs</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Chart Container */}
        <div className="lg:col-span-2 card p-0 overflow-hidden flex flex-col bg-gradient-to-br from-[#141414] to-[#0A0A0A]">
          <div className="p-6 border-b border-white/[0.05] flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#FF4D00]" />
              Training Volume
            </h2>
            <div className="p-1 px-2 rounded bg-white/[0.05] text-[10px] text-[#949494] font-mono">
              WEEKLY DISTANCE (KM)
            </div>
          </div>
          <div className="p-6 flex-1 min-h-[300px]">
            {weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDist" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF4D00" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#FF4D00" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis
                    dataKey="week"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#949494', fontSize: 10, fontWeight: 600 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#949494', fontSize: 10, fontWeight: 600 }}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.[0]) return null;
                      const d = payload[0].payload as WeeklyData;
                      return (
                        <div className="bg-[#1F1F1F] border border-white/[0.1] rounded-xl px-4 py-3 shadow-2xl backdrop-blur-md">
                          <p className="text-[#949494] text-[10px] font-bold uppercase mb-1">{d.week}</p>
                          <p className="text-xl font-mono font-bold text-white">{d.distance.toFixed(1)} <span className="text-xs font-normal text-[#949494]">km</span></p>
                          <p className="text-[10px] text-[#FF4D00] font-bold mt-2">{d.activities} ACTIVITIES</p>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="distance"
                    stroke="#FF4D00"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorDist)"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[#949494] text-sm italic font-medium opacity-50">
                Awaiting your first upload...
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
          {/* Streak Card */}
          <div className="card bg-[#FF4D00]/[0.02] border-[#FF4D00]/10 overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 transform rotate-12 opacity-5 translate-x-4 -translate-y-4">
              <Flame className="w-32 h-32 text-[#FF4D00]" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FF4D00] flex items-center justify-center shadow-lg shadow-[#FF4D00]/20">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm tracking-tight">Active Streak</h3>
                  <p className="text-[#949494] text-xs font-medium">Keep moving!</p>
                </div>
              </div>
              
              <div className="flex items-end justify-between">
                <div>
                  <p className="font-mono text-4xl font-bold text-white tracking-tighter tabular-nums">{currentStreak}</p>
                  <p className="text-[#949494] text-[9px] font-bold uppercase tracking-widest">DAYS IN A ROW</p>
                </div>
                <div className="text-right">
                  <p className="text-[#949494] text-[9px] font-bold uppercase tracking-widest mb-1">BEST EVER</p>
                  <p className="font-mono text-sm font-bold text-white">{longestStreak} days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Records Mini-List */}
          <div className="card">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#FFD600]" />
              Personal Records
            </h3>
            <div className="space-y-3">
              {prs.length > 0 ? prs.slice(0, 4).map((pr) => (
                <div
                  key={pr.label}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] transition-colors group/pr"
                >
                  <span className="text-xs font-bold text-[#949494] group-hover/pr:text-white transition-colors">{pr.label}</span>
                  <span className="font-mono text-xs font-bold text-[#FFD600]">
                    {formatDuration(pr.bestTimeSeconds)}
                  </span>
                </div>
              )) : (
                <p className="text-[10px] text-[#949494] text-center pt-4 italic">Complete activities to unlock PRs</p>
              )}
            </div>
            {prs.length > 4 && (
              <button className="w-full text-center text-[10px] font-bold text-[#FF4D00] hover:underline pt-4 uppercase tracking-widest">
                View all records
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Gear */}
      {profile?.gear && profile.gear.length > 0 && (
        <div className="card">
          <h2 className="text-sm font-bold text-white mb-4">Gear Tracker</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.gear.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition-all">
                <div className="w-12 h-12 rounded-xl bg-white/[0.05] flex items-center justify-center text-2xl">
                  {item.type === 'shoes' ? '👟' : item.type === 'bike' ? '🚲' : '⚡'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-white text-sm font-bold truncate">{item.name}</p>
                    <span className="text-[#949494] text-[10px] font-mono">{formatDistance(item.totalDistance)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#FF4D00] to-orange-400 rounded-full transition-all duration-1000"
                      style={{
                        width: `${Math.min(100, (item.totalDistance / 800000) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Helper Functions ──

function calculateWeeklyData(activities: Activity[]): WeeklyData[] {
  const weeks = new Map<string, WeeklyData>();

  activities.forEach((a) => {
    if (!a.startTime?.toDate) return;
    const date = a.startTime.toDate();
    const weekStart = getWeekStart(date);
    const key = weekStart.toISOString().split('T')[0];
    const label = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    if (!weeks.has(key)) {
      weeks.set(key, { week: label, distance: 0, time: 0, activities: 0, elevation: 0 });
    }

    const w = weeks.get(key)!;
    w.distance += (a.distance || 0) / 1000;
    w.time += a.duration || 0;
    w.activities += 1;
    w.elevation += a.elevationGain || 0;
  });

  return Array.from(weeks.values()).sort((a, b) => a.week.localeCompare(b.week)).slice(-12);
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function calculatePersonalRecords(activities: Activity[]): { label: string; bestTimeSeconds: number }[] {
  const prs = new Map<string, number>();

  activities.forEach((a) => {
    if (!a.bestEfforts) return;
    a.bestEfforts.forEach((effort) => {
      const current = prs.get(effort.label);
      if (!current || effort.elapsedTimeSeconds < current) {
        prs.set(effort.label, effort.elapsedTimeSeconds);
      }
    });
  });

  return Array.from(prs.entries()).map(([label, bestTimeSeconds]) => ({
    label,
    bestTimeSeconds,
  }));
}

function calculateStreaks(activities: Activity[]): { currentStreak: number; longestStreak: number } {
  if (activities.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const dates = new Set(
    activities
      .filter((a) => a.startTime?.toDate)
      .map((a) => a.startTime.toDate().toISOString().split('T')[0])
  );

  const sortedDates = Array.from(dates).sort().reverse();
  if (sortedDates.length === 0) return { currentStreak: 0, longestStreak: 0 };

  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 1;

  // Check if current streak is active (today or yesterday)
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const isActive = sortedDates[0] === today || sortedDates[0] === yesterday;

  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(sortedDates[i - 1]);
    const curr = new Date(sortedDates[i]);
    const diffDays = (prev.getTime() - curr.getTime()) / 86400000;

    if (diffDays === 1) {
      streak++;
    } else {
      if (i === 1 || (i > 1 && isActive)) {
        currentStreak = streak;
      }
      longestStreak = Math.max(longestStreak, streak);
      streak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, streak);
  if (isActive && currentStreak === 0) {
    currentStreak = streak;
  }

  return { currentStreak, longestStreak };
}
