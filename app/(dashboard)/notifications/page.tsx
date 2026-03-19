'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { db } from '@/lib/firebase/config';
import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy, 
  limit, 
  writeBatch,
  doc 
} from 'firebase/firestore';
import { 
  Bell, 
  Heart, 
  MessageCircle, 
  UserPlus, 
  Trophy, 
  ArrowLeft,
  ArrowRight,
  CheckCheck,
  MoreHorizontal
} from 'lucide-react';
import type { AppNotification } from '@/types';
import { formatRelativeTime } from '@/lib/utils';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Real-time listener for all notifications
    const q = query(
      collection(db, `users/${user.uid}/notifications`),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }) as AppNotification);
      setNotifications(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const markAllRead = useCallback(async () => {
    if (!user || notifications.length === 0) return;
    const batch = writeBatch(db);
    notifications.filter(n => !n.read).forEach(n => {
      const ref = doc(db, `users/${user.uid}/notifications`, n.id);
      batch.update(ref, { read: true });
    });
    await batch.commit();
  }, [user, notifications]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#F5F5F5] mb-6">Notifications</h1>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="card h-20 skeleton rounded-xl" />
        ))}
      </div>
    );
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'kudos': return <Trophy className="w-4 h-4 text-[#FFD700]" />;
      case 'comment': return <MessageCircle className="w-4 h-4 text-blue-400" />;
      case 'follow': return <UserPlus className="w-4 h-4 text-[#00CC6A]" />;
      case 'challenge': return <Trophy className="w-4 h-4 text-[#FF4D00]" />;
      default: return <Bell className="w-4 h-4 text-[#888888]" />;
    }
  };

  const getLink = (notif: AppNotification) => {
    switch (notif.type) {
      case 'kudos':
      case 'comment': return `/activity/${notif.targetId}`;
      case 'follow': return `/athlete/${notif.fromUserId}`;
      case 'challenge': return `/challenges/${notif.targetId}`;
      default: return '#';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-10 pb-20 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-2">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-white tracking-tight">Notifications</h1>
          <p className="text-[#949494] font-medium text-sm mt-1">Keep track of your social interactions on StrideX</p>
        </div>
        <button 
          onClick={markAllRead}
          className="btn-secondary py-3 px-5 text-xs flex items-center gap-2.5 shadow-xl hover:shadow-[#FF4D00]/5"
          aria-label="Mark all as read"
        >
          <CheckCheck className="w-4 h-4" />
          <span className="uppercase tracking-widest font-bold">Mark all read</span>
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="card text-center py-32 bg-gradient-to-br from-[#141414] to-[#0A0A0A] border-dashed border-white/[0.05]">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] flex items-center justify-center mx-auto mb-6">
            <Bell className="w-8 h-8 text-[#2C2C2C]" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#555555] uppercase tracking-[0.2em]">In-box Clear</h2>
          <p className="text-[#555555] text-xs font-medium mt-2 max-w-xs mx-auto">When other athletes interact with your profile, you&apos;ll be notified here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notif) => (
            <Link
              key={notif.id}
              href={getLink(notif)}
              className={`card card-hover flex items-center gap-5 p-5 border-white/[0.04] transition-all relative group ${!notif.read ? 'bg-[#FF4D00]/[0.03] border-l-[#FF4D00] border-l-2' : ''}`}
            >
              <div className="w-12 h-12 rounded-full ring-2 ring-white/[0.03] overflow-hidden shrink-0 bg-[#1F1F1F] group-hover:ring-[#FF4D00]/20 transition-all">
                {notif.fromUserPhoto ? (
                  <img src={notif.fromUserPhoto} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#555555]">
                    {notif.fromUserName[0]}
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm text-white font-medium line-clamp-2">
                    <span className="font-bold underline decoration-white/[0.1] decoration-1 underline-offset-2">{notif.fromUserName}</span> 
                    <span className="text-[#949494] font-medium ml-1.5">{notif.message}</span>
                  </p>
                  <div className="shrink-0 p-2.5 rounded-xl bg-white/[0.03] group-hover:bg-white/[0.06] transition-all">
                    {getIcon(notif.type)}
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <p className="text-[10px] text-[#555555] font-mono font-bold tracking-tight uppercase">
                    {notif.createdAt?.toDate ? formatRelativeTime(notif.createdAt.toDate()) : 'Recently'}
                  </p>
                  {!notif.read && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00] animate-pulse" />
                  )}
                </div>
              </div>
              
              <div className="absolute right-[-2rem] top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:right-4 transition-all">
                <ArrowRight className="w-4 h-4 text-[#FF4D00]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
