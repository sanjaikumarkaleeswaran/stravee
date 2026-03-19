'use client';

import Link from 'next/link';
import { 
  formatDistance, 
  formatDuration, 
  formatPace, 
  activityIcon, 
  formatRelativeTime 
} from '@/lib/utils';
import type { FeedItem } from '@/types';
import MapView from '@/components/maps/MapView';
import KudosButton from '@/components/social/KudosButton';
import { MessageCircle, Share2, MoreHorizontal } from 'lucide-react';

interface FeedItemProps {
  item: FeedItem;
}

export default function FeedItemCard({ item }: FeedItemProps) {
  return (
    <div className="card card-hover group p-0 overflow-hidden">
      {/* Header with Athlete Profile Info */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-b from-white/[0.02] to-transparent border-b border-white/[0.04]">
        <div className="flex items-center gap-3">
          <Link 
            href={`/athlete/${item.userId}`}
            className="w-10 h-10 rounded-full bg-[#1A1A1A] flex items-center justify-center overflow-hidden border border-white/[0.08] hover:border-[#FF4D00]/50 transition-all shadow-inner"
          >
            {item.athletePhoto ? (
              <img 
                src={item.athletePhoto} 
                alt={item.athleteName} 
                className="w-full h-full object-cover" 
              />
            ) : (
              <span className="text-sm font-bold text-[#949494]">
                {item.athleteName[0]?.toUpperCase() || '?'}
              </span>
            )}
          </Link>
          <div>
            <Link 
              href={`/athlete/${item.userId}`}
              className="text-[#FFFFFF] font-bold text-sm hover:text-[#FF4D00] transition-colors block leading-tight"
            >
              {item.athleteName}
            </Link>
            <p className="text-[#949494] text-[10px] font-medium tracking-tight mt-0.5">
              {item.createdAt?.toDate 
                ? formatRelativeTime(item.createdAt.toDate()) 
                : 'Just now'}
            </p>
          </div>
        </div>
        <button className="p-2 text-[#949494] hover:text-[#FFFFFF] transition-colors rounded-xl hover:bg-white/[0.05]">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Activity Details */}
      <div className="p-5">
        <Link href={`/activity/${item.activityId}`} className="block group/content">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="text-2xl drop-shadow-sm transition-transform group-hover/content:scale-110 duration-300" aria-hidden="true">
              {activityIcon(item.type)}
            </span>
            <h3 className="font-display font-bold text-xl text-[#FFFFFF] group-hover/content:text-[#FF4D00] transition-colors line-clamp-1 tracking-tight">
              {item.title}
            </h3>
          </div>

          {/* Major Stats */}
          <div className="grid grid-cols-3 gap-8 mb-6 bg-white/[0.02] p-4 rounded-xl border border-white/[0.04]">
            <div>
              <p className="text-[#949494] text-[9px] font-bold uppercase tracking-[0.1em] mb-1">Distance</p>
              <p className="font-mono text-xl font-bold text-[#FFFFFF] tabular-nums tracking-tighter">
                {formatDistance(item.distance)}
              </p>
            </div>
            <div className="border-l border-white/[0.06] pl-6">
              <p className="text-[#949494] text-[9px] font-bold uppercase tracking-[0.1em] mb-1">Avg Pace</p>
              <p className="font-mono text-xl font-bold text-[#FFFFFF] tabular-nums tracking-tighter">
                {formatPace(item.avgPace)}
              </p>
            </div>
            <div className="border-l border-white/[0.06] pl-6">
              <p className="text-[#949494] text-[9px] font-bold uppercase tracking-[0.1em] mb-1">Time</p>
              <p className="font-mono text-xl font-bold text-[#FFFFFF] tabular-nums tracking-tighter">
                {formatDuration(item.duration)}
              </p>
            </div>
          </div>

          {/* Mini Preview Map */}
          {item.polyline && (
            <div className="rounded-xl overflow-hidden mb-6 border border-white/[0.08] pointer-events-none grayscale-[0.05] brightness-90 shadow-2xl transition-all group-hover/content:brightness-100">
              <MapView 
                polyline={item.polyline} 
                height="200px" 
                zoom={12}
              />
            </div>
          )}
        </Link>

        {/* Social Interactions Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3">
            <KudosButton 
              activityId={item.activityId} 
              initialCount={item.kudosCount || 0} 
            />
            <Link 
              href={`/activity/${item.activityId}#comments`}
              className="flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold bg-white/[0.03] text-[#949494] border border-white/[0.04] hover:text-[#FFFFFF] hover:bg-white/[0.08] transition-all group/comment"
            >
              <MessageCircle className="w-4 h-4 transition-transform group-hover/comment:scale-110" />
              <span className="font-mono tabular-nums">{item.commentCount || 0}</span>
            </Link>
          </div>
          <button className="p-2.5 text-[#949494] hover:text-[#FFFFFF] transition-all rounded-xl hover:bg-white/[0.05]">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
