import type { LatLng } from '@/types';

/**
 * Haversine distance between two points in meters.
 */
export function haversineDistance(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const x =
    sinDLat * sinDLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinDLng * sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

/**
 * Calculate total distance of a path in meters.
 */
export function pathDistance(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineDistance(points[i - 1], points[i]);
  }
  return total;
}

/**
 * Check if a point is within a given radius (meters) of another point.
 */
export function isPointNear(a: LatLng, b: LatLng, radiusMeters: number): boolean {
  return haversineDistance(a, b) <= radiusMeters;
}

interface SegmentMatch {
  segmentId: string;
  startIndex: number;
  endIndex: number;
  elapsedTimeSeconds: number;
}

/**
 * Detect if a given activity path crosses through a defined segment.
 *
 * Algorithm:
 * 1. Scan activity trackpoints for a point near the segment start (within threshold).
 * 2. From that point, continue scanning for a point near the segment end.
 * 3. Verify the sub-path roughly matches the segment shape using path similarity.
 * 4. Record the elapsed time between start and end points.
 *
 * @param activityPoints - Array of { lat, lng, time } from the activity
 * @param segmentStart - Segment start LatLng
 * @param segmentEnd - Segment end LatLng
 * @param segmentPolyline - Segment reference path (decoded points)
 * @param segmentId - ID of the segment
 * @param threshold - Distance threshold in meters to match start/end points (default 30m)
 */
export function detectSegment(
  activityPoints: { lat: number; lng: number; time: string }[],
  segmentStart: LatLng,
  segmentEnd: LatLng,
  segmentPolyline: LatLng[],
  segmentId: string,
  threshold = 30
): SegmentMatch | null {
  const segmentLength = pathDistance(segmentPolyline);

  // Step 1: Find activity points near segment start
  for (let i = 0; i < activityPoints.length; i++) {
    const pt = activityPoints[i];
    if (!isPointNear(pt, segmentStart, threshold)) continue;

    // Step 2: Find activity points near segment end (after the start point)
    for (let j = i + 2; j < activityPoints.length; j++) {
      const endPt = activityPoints[j];
      if (!isPointNear(endPt, segmentEnd, threshold)) continue;

      // Step 3: Verify sub-path length is reasonable
      const subPath = activityPoints.slice(i, j + 1);
      const subPathDist = pathDistance(subPath);

      // Sub-path should be within 20% of segment length
      const lengthRatio = subPathDist / segmentLength;
      if (lengthRatio < 0.8 || lengthRatio > 1.2) continue;

      // Step 4: Verify shape similarity (Fréchet-like check)
      const isSimilar = checkPathSimilarity(subPath, segmentPolyline, threshold * 2);
      if (!isSimilar) continue;

      // Step 5: Calculate elapsed time
      const startTime = new Date(activityPoints[i].time).getTime();
      const endTime = new Date(activityPoints[j].time).getTime();
      const elapsedTimeSeconds = (endTime - startTime) / 1000;

      if (elapsedTimeSeconds <= 0) continue;

      return {
        segmentId,
        startIndex: i,
        endIndex: j,
        elapsedTimeSeconds,
      };
    }
  }

  return null;
}

/**
 * Simplified path similarity check.
 * Samples points from the candidate path and checks that each is within
 * the given threshold of at least one point on the reference path.
 */
function checkPathSimilarity(
  candidate: LatLng[],
  reference: LatLng[],
  threshold: number
): boolean {
  // Sample every N points from candidate
  const sampleRate = Math.max(1, Math.floor(candidate.length / 10));

  for (let i = 0; i < candidate.length; i += sampleRate) {
    const pt = candidate[i];
    let nearAny = false;

    for (const refPt of reference) {
      if (isPointNear(pt, refPt, threshold)) {
        nearAny = true;
        break;
      }
    }

    if (!nearAny) return false;
  }

  return true;
}

/**
 * Detect ALL segments that an activity crosses.
 */
export function detectAllSegments(
  activityPoints: { lat: number; lng: number; time: string }[],
  segments: {
    id: string;
    startLatLng: LatLng;
    endLatLng: LatLng;
    polyline: LatLng[];
  }[]
): SegmentMatch[] {
  const matches: SegmentMatch[] = [];

  for (const seg of segments) {
    const match = detectSegment(
      activityPoints,
      seg.startLatLng,
      seg.endLatLng,
      seg.polyline,
      seg.id
    );
    if (match) {
      matches.push(match);
    }
  }

  return matches;
}
