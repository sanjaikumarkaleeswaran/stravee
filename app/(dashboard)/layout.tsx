'use client';

import { type ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { signOut } from '@/lib/firebase/auth';
import {
  Home,
  Activity,
  Map,
  Users,
  Trophy,
  Settings,
  LogOut,
  Plus,
  Search,
} from 'lucide-react';
import NotificationBell from '@/components/layout/NotificationBell';

const navItems = [
  { href: '/feed', label: 'Feed', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: Activity },
  { href: '/clubs', label: 'Clubs', icon: Users },
  { href: '/challenges', label: 'Challenges', icon: Trophy },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-3 border-[#2C2C2C] border-t-[#FF4D00] rounded-full animate-spin" />
          <p className="text-[#888888] text-sm">Loading StrideX...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {/* Top Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F0F0F]/80 backdrop-blur-xl border-b border-[#2C2C2C]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/feed" className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-extrabold tracking-tight">
              <span className="text-[#F5F5F5]">Stride</span>
              <span className="text-[#FF4D00]">X</span>
            </h1>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#888888] hover:text-[#F5F5F5] hover:bg-[#1A1A1A] transition-colors"
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/search"
              className="p-2 rounded-lg text-[#888888] hover:text-[#F5F5F5] hover:bg-[#1A1A1A] transition-colors"
              aria-label="Search athletes"
            >
              <Search className="w-5 h-5" />
            </Link>

            <NotificationBell />

            <Link
              href="/record"
              className="btn-primary py-2 px-3 text-sm hidden sm:inline-flex"
              aria-label="Record new activity"
              id="record-activity-btn"
            >
              <Plus className="w-4 h-4" />
              Record
            </Link>

            {/* Avatar */}
            <Link
              href={`/athlete/${user.uid}`}
              className="w-8 h-8 rounded-full bg-[#2C2C2C] flex items-center justify-center overflow-hidden ml-1"
              aria-label="View profile"
            >
              {profile?.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-bold text-[#888888]">
                  {(profile?.displayName || user.email || '?')[0].toUpperCase()}
                </span>
              )}
            </Link>

            <button
              onClick={handleSignOut}
              className="p-2 rounded-lg text-[#888888] hover:text-red-400 hover:bg-[#1A1A1A] transition-colors hidden md:flex"
              aria-label="Sign out"
              id="sign-out-btn"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-16 pb-20 md:pb-12 min-h-[calc(100vh-64px)]">
        <div className="max-w-6xl mx-auto px-6 py-10 page-enter">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 bg-[#0F0F0F]/90 backdrop-blur-xl border-t border-[#2C2C2C] md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 px-3 py-2 text-[#888888] hover:text-[#FF4D00] transition-colors"
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px]">{item.label}</span>
            </Link>
          ))}
          <Link
            href="/record"
            className="flex flex-col items-center gap-1 px-3 py-2 text-[#FF4D00]"
            aria-label="Record activity"
          >
            <div className="w-10 h-10 rounded-full bg-[#FF4D00] flex items-center justify-center -mt-4 shadow-lg shadow-[#FF4D00]/30">
              <Plus className="w-5 h-5 text-white" />
            </div>
          </Link>
        </div>
      </nav>
    </div>
  );
}
