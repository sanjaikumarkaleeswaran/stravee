'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { getComments, addComment } from '@/lib/firebase/firestore';
import { formatRelativeTime } from '@/lib/utils';
import type { Comment } from '@/types';
import { Send, MessageCircle } from 'lucide-react';

interface CommentBoxProps {
  activityId: string;
  initialCount: number;
}

export default function CommentBox({ activityId, initialCount }: CommentBoxProps) {
  const { user, profile } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
    if (!showComments) return;

    async function loadComments() {
      setLoading(true);
      try {
        const data = await getComments(activityId);
        setComments(data);
      } catch (err) {
        console.error('Failed to load comments:', err);
      } finally {
        setLoading(false);
      }
    }
    loadComments();
  }, [activityId, showComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !newComment.trim()) return;

    try {
      const commentId = await addComment(activityId, {
        activityId,
        userId: user.uid,
        userName: profile.displayName,
        userPhoto: profile.photoURL,
        text: newComment.trim(),
      });

      setComments((prev) => [
        ...prev,
        {
          id: commentId,
          activityId,
          userId: user.uid,
          userName: profile.displayName,
          userPhoto: profile.photoURL,
          text: newComment.trim(),
          createdAt: { toDate: () => new Date() } as Comment['createdAt'],
        },
      ]);
      setNewComment('');
      setCount((c) => c + 1);
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  return (
    <div>
      {/* Toggle Button */}
      <button
        onClick={() => setShowComments(!showComments)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#242424] text-[#888888] border border-[#2C2C2C] hover:text-[#F5F5F5] hover:border-[#888888] transition-all"
        aria-label="Toggle comments"
        aria-expanded={showComments}
      >
        <MessageCircle className="w-4 h-4" />
        <span className="font-mono tabular-nums">{count}</span>
      </button>

      {/* Comments Panel */}
      {showComments && (
        <div className="mt-4 card space-y-4">
          <h3 className="text-sm font-medium text-[#F5F5F5]">Comments</h3>

          {loading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full skeleton" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-24 skeleton" />
                    <div className="h-4 w-full skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : comments.length === 0 ? (
            <p className="text-[#888888] text-sm py-2">No comments yet. Be the first!</p>
          ) : (
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#2C2C2C] flex items-center justify-center overflow-hidden flex-shrink-0">
                    {comment.userPhoto ? (
                      <img src={comment.userPhoto} alt={comment.userName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-[#888888]">
                        {comment.userName[0]?.toUpperCase() || '?'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[#F5F5F5] text-sm font-medium">{comment.userName}</span>
                      <span className="text-[#888888] text-[10px]">
                        {comment.createdAt?.toDate ? formatRelativeTime(comment.createdAt.toDate()) : ''}
                      </span>
                    </div>
                    <p className="text-[#F5F5F5] text-sm mt-0.5 break-words">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Comment */}
          {user && (
            <form onSubmit={handleSubmit} className="flex gap-2 pt-2 border-t border-[#2C2C2C]">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="input flex-1 text-sm"
                maxLength={500}
                aria-label="Write a comment"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="btn-primary py-2 px-3"
                aria-label="Send comment"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
