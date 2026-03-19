'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { giveKudos, removeKudos, hasGivenKudos } from '@/lib/firebase/firestore';
import { Heart } from 'lucide-react';

interface KudosButtonProps {
  activityId: string;
  initialCount: number;
}

export default function KudosButton({ activityId, initialCount }: KudosButtonProps) {
  const { user } = useAuth();
  const [hasKudos, setHasKudos] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    async function checkKudos() {
      if (!user) return;
      const given = await hasGivenKudos(activityId, user.uid);
      setHasKudos(given);
    }
    checkKudos();
  }, [activityId, user]);

  const handleToggle = async () => {
    if (!user) return;

    setAnimating(true);
    setTimeout(() => setAnimating(false), 300);

    try {
      if (hasKudos) {
        await removeKudos(activityId, user.uid);
        setHasKudos(false);
        setCount((c) => Math.max(0, c - 1));
      } else {
        await giveKudos(activityId, user.uid);
        setHasKudos(true);
        setCount((c) => c + 1);
      }
    } catch (err) {
      console.error('Kudos toggle failed:', err);
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
        hasKudos
          ? 'bg-[#FF4D00]/10 text-[#FF4D00] border border-[#FF4D00]/30'
          : 'bg-[#242424] text-[#888888] border border-[#2C2C2C] hover:text-[#F5F5F5] hover:border-[#888888]'
      }`}
      aria-label={hasKudos ? 'Remove kudos' : 'Give kudos'}
      aria-pressed={hasKudos}
    >
      <Heart
        className={`w-4 h-4 transition-transform ${animating ? 'scale-125' : 'scale-100'} ${
          hasKudos ? 'fill-[#FF4D00]' : ''
        }`}
      />
      <span className="font-mono tabular-nums">{count}</span>
    </button>
  );
}
