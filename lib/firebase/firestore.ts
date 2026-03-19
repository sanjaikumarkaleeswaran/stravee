import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  addDoc,
  increment,
  serverTimestamp,
  type DocumentReference,
  type QueryConstraint,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type {
  UserProfile,
  UserStatsCache,
  Activity,
  Segment,
  SegmentEffort,
  FeedItem,
  Comment,
  Club,
  Challenge,
  AppNotification,
} from '@/types';

// ──────────────────────────────────────
// Generic Helpers
// ──────────────────────────────────────

async function getDocument<T>(path: string, id: string): Promise<T | null> {
  const snap = await getDoc(doc(db, path, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as T;
}

export async function queryDocuments<T>(
  collectionPath: string,
  constraints: QueryConstraint[]
): Promise<T[]> {
  const q = query(collection(db, collectionPath), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
}

// ──────────────────────────────────────
// Users
// ──────────────────────────────────────

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  return getDocument<UserProfile>('users', uid);
}

export async function createUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  await setDoc(doc(db, 'users', uid), {
    uid,
    displayName: data.displayName || '',
    email: data.email || '',
    photoURL: data.photoURL || '',
    bio: '',
    location: '',
    sports: [],
    gear: [],
    privacySetting: 'public',
    privacyZones: [],
    followerCount: 0,
    followingCount: 0,
    activityCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...data,
  });
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function getUserStats(uid: string): Promise<UserStatsCache | null> {
  return getDocument<UserStatsCache>('users', `${uid}/stats/cache`);
}

// ──────────────────────────────────────
// Activities
// ──────────────────────────────────────

export async function getActivity(id: string): Promise<Activity | null> {
  return getDocument<Activity>('activities', id);
}

export async function createActivity(data: Omit<Activity, 'id' | 'createdAt'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'activities'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  
  const activityId = docRef.id;

  // 1. Increment user activity count
  await updateDoc(doc(db, 'users', data.userId), {
    activityCount: increment(1),
  });

  // 2. Fan-out to feeds
  const feedItem: Omit<FeedItem, 'createdAt'> = {
    activityId,
    userId: data.userId,
    athleteName: data.athleteName,
    athletePhoto: data.athletePhoto,
    type: data.type,
    title: data.title,
    distance: data.distance,
    duration: data.duration,
    elevationGain: data.elevationGain,
    avgPace: data.avgPace,
    polyline: data.polyline,
    startLatLng: data.startLatLng,
    kudosCount: 0,
    commentCount: 0,
  };

  // Add to user's own feed
  await setDoc(doc(db, `social/${data.userId}/feed`, activityId), {
    ...feedItem,
    createdAt: serverTimestamp(),
  });

  // Add to followers' feeds (Simple fan-out)
  const followersSnap = await getDocs(collection(db, `users/${data.userId}/followers`));
  const batch = followersSnap.docs.map(followerDoc => 
    setDoc(doc(db, `social/${followerDoc.id}/feed`, activityId), {
      ...feedItem,
      createdAt: serverTimestamp(),
    })
  );
  await Promise.all(batch);

  return activityId;
}

export async function getFollowers(userId: string): Promise<string[]> {
  const q = query(collection(db, `users/${userId}/followers`));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.id);
}

export async function updateActivity(id: string, data: Partial<Activity>): Promise<void> {
  await updateDoc(doc(db, 'activities', id), data);
}

export async function deleteActivity(id: string, userId: string): Promise<void> {
  await deleteDoc(doc(db, 'activities', id));
  await updateDoc(doc(db, 'users', userId), {
    activityCount: increment(-1),
  });
}

export async function getUserActivities(
  userId: string,
  limitCount = 20
): Promise<Activity[]> {
  return queryDocuments<Activity>('activities', [
    where('userId', '==', userId),
    orderBy('startTime', 'desc'),
    limit(limitCount),
  ]);
}

// ──────────────────────────────────────
// Social Feed
// ──────────────────────────────────────

export async function getFeed(userId: string, limitCount = 20): Promise<FeedItem[]> {
  return queryDocuments<FeedItem>(`social/${userId}/feed`, [
    orderBy('createdAt', 'desc'),
    limit(limitCount),
  ]);
}

export function subscribeFeed(
  userId: string,
  callback: (items: FeedItem[]) => void,
  limitCount = 20
) {
  const q = query(
    collection(db, `social/${userId}/feed`),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ 
      id: d.id, 
      ...d.data() 
    }) as unknown as FeedItem);
    callback(items);
  });
}

// ──────────────────────────────────────
// Kudos
// ──────────────────────────────────────

export async function giveKudos(activityId: string, userId: string): Promise<void> {
  await setDoc(doc(db, `kudos/${activityId}/givers`, userId), {
    userId,
    createdAt: serverTimestamp(),
  });
  // Update activity
  await updateDoc(doc(db, 'activities', activityId), {
    kudosCount: increment(1),
  });
  // Update feed (user's own feed)
  try {
    const activitySnap = await getDoc(doc(db, 'activities', activityId));
    if (activitySnap.exists()) {
      const ownerId = activitySnap.data().userId;
      await updateDoc(doc(db, `social/${ownerId}/feed`, activityId), {
        kudosCount: increment(1),
      });
    }
  } catch (err) {
    console.warn('Feed kudos update skipped:', err);
  }
}

export async function removeKudos(activityId: string, userId: string): Promise<void> {
  await deleteDoc(doc(db, `kudos/${activityId}/givers`, userId));
  await updateDoc(doc(db, 'activities', activityId), {
    kudosCount: increment(-1),
  });
  // Update feed
  try {
    const activitySnap = await getDoc(doc(db, 'activities', activityId));
    if (activitySnap.exists()) {
      const ownerId = activitySnap.data().userId;
      await updateDoc(doc(db, `social/${ownerId}/feed`, activityId), {
        kudosCount: increment(-1),
      });
    }
  } catch (err) {
    console.warn('Feed kudos removal skipped:', err);
  }
}

export async function hasGivenKudos(activityId: string, userId: string): Promise<boolean> {
  const snap = await getDoc(doc(db, `kudos/${activityId}/givers`, userId));
  return snap.exists();
}

// ──────────────────────────────────────
// Comments
// ──────────────────────────────────────

export async function getComments(activityId: string): Promise<Comment[]> {
  return queryDocuments<Comment>(`comments/${activityId}/list`, [
    orderBy('createdAt', 'asc'),
  ]);
}

export async function addComment(
  activityId: string,
  data: Omit<Comment, 'id' | 'createdAt'>
): Promise<string> {
  const docRef = await addDoc(collection(db, `comments/${activityId}/list`), {
    ...data,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'activities', activityId), {
    commentCount: increment(1),
  });
  // Update feed
  try {
    const activitySnap = await getDoc(doc(db, 'activities', activityId));
    if (activitySnap.exists()) {
      const ownerId = activitySnap.data().userId;
      await updateDoc(doc(db, `social/${ownerId}/feed`, activityId), {
        commentCount: increment(1),
      });
    }
  } catch (err) {
    console.warn('Feed comment update skipped:', err);
  }
  return docRef.id;
}

// ──────────────────────────────────────
// Follow System
// ──────────────────────────────────────

export async function followUser(currentUid: string, targetUid: string): Promise<void> {
  await setDoc(doc(db, `users/${currentUid}/following`, targetUid), {
    uid: targetUid,
    followedAt: serverTimestamp(),
  });
  await setDoc(doc(db, `users/${targetUid}/followers`, currentUid), {
    uid: currentUid,
    followedAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'users', currentUid), { followingCount: increment(1) });
  await updateDoc(doc(db, 'users', targetUid), { followerCount: increment(1) });
}

export async function unfollowUser(currentUid: string, targetUid: string): Promise<void> {
  await deleteDoc(doc(db, `users/${currentUid}/following`, targetUid));
  await deleteDoc(doc(db, `users/${targetUid}/followers`, currentUid));
  await updateDoc(doc(db, 'users', currentUid), { followingCount: increment(-1) });
  await updateDoc(doc(db, 'users', targetUid), { followerCount: increment(-1) });
}

export async function isFollowing(currentUid: string, targetUid: string): Promise<boolean> {
  const snap = await getDoc(doc(db, `users/${currentUid}/following`, targetUid));
  return snap.exists();
}

// ──────────────────────────────────────
// Segments
// ──────────────────────────────────────

export async function getSegment(id: string): Promise<Segment | null> {
  return getDocument<Segment>('segments', id);
}

export async function createSegment(data: Omit<Segment, 'id' | 'createdAt'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'segments'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getSegmentEfforts(
  segmentId: string,
  limitCount = 50
): Promise<SegmentEffort[]> {
  return queryDocuments<SegmentEffort>('segment_efforts', [
    where('segmentId', '==', segmentId),
    orderBy('elapsedTime', 'asc'),
    limit(limitCount),
  ]);
}

// ──────────────────────────────────────
// Clubs
// ──────────────────────────────────────

export async function getClub(id: string): Promise<Club | null> {
  return getDocument<Club>('clubs', id);
}

export async function getClubs(limitCount = 20): Promise<Club[]> {
  return queryDocuments<Club>('clubs', [
    orderBy('memberCount', 'desc'),
    limit(limitCount),
  ]);
}

// ──────────────────────────────────────
// Challenges
// ──────────────────────────────────────

export async function getChallenge(id: string): Promise<Challenge | null> {
  return getDocument<Challenge>('challenges', id);
}

export async function getActiveChallenges(limitCount = 10): Promise<Challenge[]> {
  return queryDocuments<Challenge>('challenges', [
    where('endDate', '>=', Timestamp.now()),
    orderBy('endDate', 'asc'),
    limit(limitCount),
  ]);
}

// ──────────────────────────────────────
// Notifications
// ──────────────────────────────────────

export async function getNotifications(
  userId: string,
  limitCount = 20
): Promise<AppNotification[]> {
  return queryDocuments<AppNotification>(`users/${userId}/notifications`, [
    orderBy('createdAt', 'desc'),
    limit(limitCount),
  ]);
}

export async function markNotificationRead(userId: string, notifId: string): Promise<void> {
  await updateDoc(doc(db, `users/${userId}/notifications`, notifId), { read: true });
}

// ──────────────────────────────────────
// Search
// ──────────────────────────────────────

export async function searchUsers(searchQuery: string, limitCount = 10): Promise<UserProfile[]> {
  // Firestore doesn't support full-text search natively.
  // This is a prefix search on displayName.
  const end = searchQuery + '\uf8ff';
  return queryDocuments<UserProfile>('users', [
    where('displayName', '>=', searchQuery),
    where('displayName', '<=', end),
    limit(limitCount),
  ]);
}

export async function searchClubs(searchQuery: string, limitCount = 10): Promise<Club[]> {
  const end = searchQuery + '\uf8ff';
  return queryDocuments<Club>('clubs', [
    where('name', '>=', searchQuery),
    where('name', '<=', end),
    limit(limitCount),
  ]);
}
