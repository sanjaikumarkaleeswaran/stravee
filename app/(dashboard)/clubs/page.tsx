'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getClubs } from '@/lib/firebase/firestore';
import type { Club } from '@/types';
import { Users, Plus, Search } from 'lucide-react';

export default function ClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await getClubs(50);
        setClubs(data);
      } catch (err) {
        console.error('Failed to load clubs:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = search
    ? clubs.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : clubs;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-8 w-32 skeleton" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 skeleton rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Clubs</h1>
        <button className="btn-primary py-2 px-4 text-sm" aria-label="Create new club">
          <Plus className="w-4 h-4" />
          Create Club
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clubs..."
          className="input pl-10"
          aria-label="Search clubs"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <Users className="w-12 h-12 text-[#2C2C2C] mx-auto mb-4" />
          <h2 className="font-display text-xl font-bold text-[#F5F5F5] mb-2">
            {search ? 'No clubs found' : 'No clubs yet'}
          </h2>
          <p className="text-[#888888] mb-4">
            {search ? 'Try a different search term' : 'Create the first club and invite your friends!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((club) => (
            <Link
              key={club.id}
              href={`/clubs/${club.id}`}
              className="card card-hover block"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg bg-[#FF4D00]/10 flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-[#FF4D00]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-body font-semibold text-[#F5F5F5] truncate">
                    {club.name}
                  </h3>
                  <p className="text-[#888888] text-xs capitalize mt-0.5">
                    {club.sport} · {club.memberCount} members
                  </p>
                  {club.description && (
                    <p className="text-[#888888] text-xs mt-2 line-clamp-2">
                      {club.description}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
