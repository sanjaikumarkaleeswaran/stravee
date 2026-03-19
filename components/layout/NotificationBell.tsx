'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { db } from '@/lib/firebase/config';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { Bell } from 'lucide-react';
import type { AppNotification } from '@/types';

export default function NotificationBell() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    // Real-time listener for unread notifications
    const q = query(
      collection(db, `users/${user.uid}/notifications`),
      where('read', '==', false),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      setUnreadCount(snap.size);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <Link
      href="/notifications"
      className="p-2 rounded-lg text-[#888888] hover:text-[#F5F5F5] hover:bg-[#1A1A1A] transition-colors relative"
      aria-label={`${unreadCount} unread notifications`}
    >
      <Bell className="w-5 h-5" />
      {unreadCount > 0 && (
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF4D00] rounded-full ring-2 ring-[#0F0F0F]" />
      )}
    </Link>
  );
}
