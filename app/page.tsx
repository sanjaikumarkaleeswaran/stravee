'use client';

import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Activity, Map, Trophy, Users, Zap, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/feed');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-[#2C2C2C] border-t-[#FF4D00] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-30%] left-[10%] w-[600px] h-[600px] rounded-full bg-[#FF4D00] opacity-[0.04] blur-[150px]" />
        <div className="absolute bottom-[-20%] right-[5%] w-[500px] h-[500px] rounded-full bg-[#FF4D00] opacity-[0.03] blur-[120px]" />
      </div>

      {/* Nav */}
      <header className="relative z-10 max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold tracking-tight">
          <span className="text-[#F5F5F5]">Stride</span>
          <span className="text-[#FF4D00]">X</span>
        </h1>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="btn-secondary py-2 px-4 text-sm"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="btn-primary py-2 px-4 text-sm"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FF4D00]/10 text-[#FF4D00] text-sm font-medium mb-6">
          <Zap className="w-4 h-4" />
          Track every stride, own every mile
        </div>

        <h2 className="font-display text-5xl sm:text-7xl font-extrabold text-[#F5F5F5] leading-tight mb-6">
          Track. Share.{' '}
          <span className="gradient-text">Compete.</span>
        </h2>

        <p className="text-[#888888] text-lg sm:text-xl max-w-2xl mx-auto mb-10 font-body">
          Record GPS routes, analyze your performance, compete on segments, and connect with athletes around the world.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="btn-primary py-3 px-8 text-base"
            id="hero-cta-btn"
          >
            Start for Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-20">
          <div>
            <p className="stat-value text-[#F5F5F5] text-3xl">GPS</p>
            <p className="text-[#888888] text-sm mt-1">Live Tracking</p>
          </div>
          <div>
            <p className="stat-value text-[#F5F5F5] text-3xl">∞</p>
            <p className="text-[#888888] text-sm mt-1">Activities</p>
          </div>
          <div>
            <p className="stat-value text-[#F5F5F5] text-3xl">KOM</p>
            <p className="text-[#888888] text-sm mt-1">Leaderboards</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 pb-32">
        <h3 className="font-display text-3xl font-bold text-[#F5F5F5] text-center mb-12">
          Everything you need to{' '}
          <span className="text-[#FF4D00]">dominate</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Activity,
              title: 'Activity Tracking',
              desc: 'GPS recording, GPX upload, pace analysis, elevation charts, and auto-detected best efforts.',
            },
            {
              icon: Map,
              title: 'Route Maps',
              desc: 'Beautiful pace-graded route maps, personal heatmaps, elevation profiles, and 3D flythrough.',
            },
            {
              icon: Trophy,
              title: 'Segments & KOM',
              desc: 'Compete for crowns on segments. Auto-matched leaderboards with all-time and weekly rankings.',
            },
            {
              icon: Users,
              title: 'Social & Clubs',
              desc: 'Follow athletes, give kudos, join clubs, tackle monthly challenges, and climb leaderboards.',
            },
          ].map((feature) => (
            <div key={feature.title} className="card card-hover group">
              <div className="w-10 h-10 rounded-lg bg-[#FF4D00]/10 flex items-center justify-center mb-4 group-hover:bg-[#FF4D00]/20 transition-colors">
                <feature.icon className="w-5 h-5 text-[#FF4D00]" />
              </div>
              <h4 className="font-display text-lg font-bold text-[#F5F5F5] mb-2">
                {feature.title}
              </h4>
              <p className="text-[#888888] text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#2C2C2C] py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-display text-lg font-bold">
            <span className="text-[#F5F5F5]">Stride</span>
            <span className="text-[#FF4D00]">X</span>
          </p>
          <p className="text-[#888888] text-sm">
            © 2026 StrideX. Built for athletes, by athletes.
          </p>
        </div>
      </footer>
    </div>
  );
}
