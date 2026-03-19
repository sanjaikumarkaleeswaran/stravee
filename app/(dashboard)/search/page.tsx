'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { searchUsers, searchClubs } from '@/lib/firebase/firestore';
import type { UserProfile, Club } from '@/types';
import { Search, Users, Trophy, UserPlus, ArrowRight, Loader2, User } from 'lucide-react';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [query, setQuery] = useState(initialQuery);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearch = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const [userResults, clubResults] = await Promise.all([
        searchUsers(q),
        searchClubs(q)
      ]);
      setUsers(userResults);
      setClubs(clubResults);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20 page-enter">
      {/* Search Header Container */}
      <div className="relative overflow-hidden card bg-gradient-to-br from-[#141414] to-[#0A0A0A] border-white/[0.05] p-8 sm:p-12">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none transform rotate-12">
          <Search className="w-48 h-48 text-white" />
        </div>
        
        <div className="relative z-10 max-w-2xl mx-auto text-center space-y-6">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Find your <span className="text-[#FF4D00]">Community</span>
          </h1>
          <p className="text-[#949494] font-medium text-sm sm:text-base max-w-lg mx-auto">
            Connect with millions of athletes and join thousands of professional and local clubs.
          </p>
          
          <form onSubmit={onSubmit} className="relative group max-w-xl mx-auto pt-4">
            <div className="absolute inset-0 bg-[#FF4D00]/10 blur-xl group-focus-within:bg-[#FF4D00]/20 transition-all rounded-full" />
            <div className="relative flex items-center">
              <Search className="absolute left-6 w-5 h-5 text-[#949494] group-focus-within:text-[#FF4D00] transition-colors" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for athletes or clubs..."
                className="w-full bg-[#1F1F1F] border border-white/[0.08] focus:border-[#FF4D00] py-5 pl-14 pr-6 text-white placeholder-[#555555] rounded-2xl shadow-2xl transition-all focus:ring-4 focus:ring-[#FF4D00]/10 focus:outline-none text-lg font-medium"
              />
              {loading && (
                <div className="absolute right-6">
                  <Loader2 className="w-5 h-5 text-[#FF4D00] animate-spin" />
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Athletes Results Column */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#FF4D00]/10 flex items-center justify-center">
                <Users className="w-4 h-4 text-[#FF4D00]" />
              </div>
              Athletes
            </h2>
            <div className="px-3 py-1 rounded-full bg-white/[0.03] text-[10px] font-bold text-[#949494] border border-white/[0.05] tracking-widest uppercase">
              {users.length} results
            </div>
          </div>
          
          <div className="space-y-3">
            {users.length === 0 && !loading && query ? (
              <div className="card text-center py-12 border-dashed border-white/[0.05] bg-transparent">
                <p className="text-[#555555] font-medium italic">No athletes matching your request</p>
              </div>
            ) : (
              users.map((u) => (
                <Link
                  key={u.uid}
                  href={`/athlete/${u.uid}`}
                  className="card card-hover flex items-center justify-between group p-4 border-white/[0.04]"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full ring-2 ring-white/[0.03] overflow-hidden flex-shrink-0 bg-[#1F1F1F] group-hover:ring-[#FF4D00]/30 transition-all">
                      {u.photoURL ? (
                        <img src={u.photoURL} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#555555]">
                          {u.displayName[0]}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-[#FF4D00] transition-colors line-clamp-1">{u.displayName}</h3>
                      <p className="text-[10px] font-mono text-[#949494] mt-1">{u.followerCount} FOLLOWERS · {u.location || 'Global'}</p>
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-white/[0.02] group-hover:bg-[#FF4D00]/10 transition-all">
                    <ArrowRight className="w-4 h-4 text-[#555555] group-hover:text-[#FF4D00]" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        {/* Clubs Results Column */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Trophy className="w-4 h-4 text-blue-400" />
              </div>
              Clubs
            </h2>
            <div className="px-3 py-1 rounded-full bg-white/[0.03] text-[10px] font-bold text-[#949494] border border-white/[0.05] tracking-widest uppercase">
              {clubs.length} results
            </div>
          </div>
          
          <div className="space-y-3">
            {clubs.length === 0 && !loading && query ? (
              <div className="card text-center py-12 border-dashed border-white/[0.05] bg-transparent">
                <p className="text-[#555555] font-medium italic">No clubs matching search</p>
              </div>
            ) : (
              clubs.map((c) => (
                <Link
                  key={c.id}
                  href={`/clubs/${c.id}`}
                  className="card card-hover flex items-center justify-between group p-4 border-white/[0.04]"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-500/20 transition-all">
                      <Trophy className="w-6 h-6 text-blue-400 shadow-lg" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">{c.name}</h3>
                      <p className="text-[10px] font-mono text-[#949494] mt-1 tracking-wider uppercase">{c.sport} · {c.memberCount} MEMBERS</p>
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-white/[0.02] group-hover:bg-blue-500/10 transition-all">
                    <ArrowRight className="w-4 h-4 text-[#555555] group-hover:text-blue-400" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>

      {!query && !loading && (
        <div className="text-center py-32 opacity-20">
          <Search className="w-20 h-20 text-white mx-auto mb-6" />
          <h2 className="font-display text-4xl font-extrabold text-white tracking-widest uppercase">Explore</h2>
        </div>
      )}
    </div>
  );
}
