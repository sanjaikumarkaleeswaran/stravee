import { Timestamp } from 'firebase/firestore';

// ──────────────────────────────────────
// Enums
// ──────────────────────────────────────

export type ActivityType = 'run' | 'ride' | 'hike' | 'walk' | 'swim' | 'other';
export type PrivacySetting = 'public' | 'followers' | 'private';
export type SportType = 'running' | 'cycling' | 'hiking' | 'swimming' | 'triathlon';
export type GearType = 'shoes' | 'bike' | 'other';
export type ChallengeMetric = 'distance' | 'elevation' | 'activities' | 'time';
export type ChallengePeriod = 'weekly' | 'monthly' | 'yearly';
export type NotificationType = 'kudos' | 'comment' | 'follow' | 'kom' | 'challenge';

// ──────────────────────────────────────
// User / Athlete
// ──────────────────────────────────────

export interface GearItem {
  id: string;
  name: string;
  type: GearType;
  brand?: string;
  model?: string;
  totalDistance: number; // in meters
  retired: boolean;
  addedAt: Timestamp;
}

export interface PrivacyZone {
  lat: number;
  lng: number;
  radiusMeters: number;
  label: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  bio: string;
  location: string;
  sports: SportType[];
  gear: GearItem[];
  privacySetting: PrivacySetting;
  privacyZones: PrivacyZone[];
  followerCount: number;
  followingCount: number;
  activityCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserStatsCache {
  totalDistance: number;
  totalTime: number;
  totalElevation: number;
  totalActivities: number;
  currentStreak: number;
  longestStreak: number;
  personalRecords: PersonalRecord[];
  weeklyStats: WeeklyStat[];
}

export interface PersonalRecord {
  label: string; // e.g. "5km", "10km", "Half Marathon"
  distanceMeters: number;
  bestTimeSeconds: number;
  activityId: string;
  achievedAt: Timestamp;
}

export interface WeeklyStat {
  weekStart: string; // ISO date string
  distance: number;
  time: number;
  elevation: number;
  activities: number;
}

// ──────────────────────────────────────
// Activity
// ──────────────────────────────────────

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Split {
  km: number;
  paceSeconds: number; // seconds per km
  elevationGain: number;
  elevationLoss: number;
  heartRate?: number;
  cadence?: number;
}

export interface BestEffort {
  label: string; // "Fastest 1km", "Fastest 5km"
  distanceMeters: number;
  elapsedTimeSeconds: number;
  startIndex: number;
  endIndex: number;
}

export interface TrackPoint {
  lat: number;
  lng: number;
  elevation: number;
  time: string; // ISO timestamp
  heartRate?: number;
  cadence?: number;
  speed?: number;
}

export interface Activity {
  id: string;
  userId: string;
  athleteName: string;
  athletePhoto: string;
  type: ActivityType;
  title: string;
  description: string;
  startTime: Timestamp;
  duration: number; // seconds
  distance: number; // meters
  elevationGain: number; // meters
  elevationLoss: number;
  avgPace: number; // seconds per km
  avgHeartRate?: number;
  avgCadence?: number;
  maxHeartRate?: number;
  calories?: number;
  polyline: string; // Google encoded polyline
  startLatLng: LatLng;
  endLatLng: LatLng;
  splits: Split[];
  bestEfforts: BestEffort[];
  gearId?: string;
  gpxRef?: string; // Firebase Storage ref
  kudosCount: number;
  commentCount: number;
  isManual: boolean;
  createdAt: Timestamp;
}

// ──────────────────────────────────────
// Segments
// ──────────────────────────────────────

export interface Segment {
  id: string;
  name: string;
  creatorId: string;
  startLatLng: LatLng;
  endLatLng: LatLng;
  polyline: string;
  distance: number;
  avgGrade: number;
  elevationGain: number;
  totalEfforts: number;
  komTime: number;
  komAthleteName: string;
  komAthleteId: string;
  starCount: number;
  createdAt: Timestamp;
}

export interface SegmentEffort {
  id: string;
  segmentId: string;
  activityId: string;
  athleteId: string;
  athleteName  : string;
  athletePhoto: string;
  elapsedTime: number;
  startTime: Timestamp;
  rank: number;
  isKom: boolean;
  isPR: boolean;
}

// ──────────────────────────────────────
// Social
// ──────────────────────────────────────

export interface FeedItem {
  activityId: string;
  userId: string;
  athleteName: string;
  athletePhoto: string;
  type: ActivityType;
  title: string;
  distance: number;
  duration: number;
  elevationGain: number;
  avgPace: number;
  polyline: string;
  startLatLng: LatLng;
  kudosCount: number;
  commentCount: number;
  createdAt: Timestamp;
}

export interface Comment {
  id: string;
  activityId: string;
  userId: string;
  userName: string;
  userPhoto: string;
  text: string;
  createdAt: Timestamp;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  fromUserId: string;
  fromUserName: string;
  fromUserPhoto: string;
  targetId: string; // activityId, segmentId, etc.
  message: string;
  read: boolean;
  createdAt: Timestamp;
}

// ──────────────────────────────────────
// Clubs
// ──────────────────────────────────────

export interface Club {
  id: string;
  name: string;
  description: string;
  sport: SportType;
  coverPhoto: string;
  memberCount: number;
  members: string[]; // uids
  admins: string[];
  isPrivate: boolean;
  createdAt: Timestamp;
}

// ──────────────────────────────────────
// Challenges
// ──────────────────────────────────────

export interface ChallengeParticipant {
  userId: string;
  userName: string;
  userPhoto: string;
  progress: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: ChallengeMetric;
  metric: ChallengeMetric;
  target: number;
  period: ChallengePeriod;
  startDate: Timestamp;
  endDate: Timestamp;
  clubId?: string;
  leaderboard: ChallengeParticipant[];
  participantCount: number;
  createdAt: Timestamp;
}

// ──────────────────────────────────────
// Recording (Live GPS)
// ──────────────────────────────────────

export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  startTime: number | null;
  elapsedTime: number;
  distance: number;
  currentPace: number;
  avgPace: number;
  elevation: number;
  elevationGain: number;
  trackPoints: TrackPoint[];
  currentPosition: LatLng | null;
}
