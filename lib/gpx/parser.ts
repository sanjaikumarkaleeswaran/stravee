import type { TrackPoint, Split, BestEffort, LatLng } from '@/types';

interface ParsedGPX {
  trackPoints: TrackPoint[];
  totalDistance: number;
  totalDuration: number;
  elevationGain: number;
  elevationLoss: number;
  avgPace: number;
  splits: Split[];
  bestEfforts: BestEffort[];
  startLatLng: LatLng;
  endLatLng: LatLng;
  startTime: string;
}

/**
 * Calculate distance between two lat/lng points using the Haversine formula.
 * Returns distance in meters.
 */
function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Parse GPX XML content into structured data.
 */
export function parseGPX(gpxContent: string): ParsedGPX {
  const parser = new DOMParser();
  const doc = parser.parseFromString(gpxContent, 'text/xml');

  // Extract trackpoints
  const trkpts = doc.querySelectorAll('trkpt');
  const trackPoints: TrackPoint[] = [];

  trkpts.forEach((pt) => {
    const lat = parseFloat(pt.getAttribute('lat') || '0');
    const lng = parseFloat(pt.getAttribute('lon') || '0');
    const eleEl = pt.querySelector('ele');
    const timeEl = pt.querySelector('time');
    const hrEl = pt.querySelector('hr') || pt.querySelector('ns3\\:hr, gpxtpx\\:hr');
    const cadEl = pt.querySelector('cad') || pt.querySelector('ns3\\:cad, gpxtpx\\:cad');

    trackPoints.push({
      lat,
      lng,
      elevation: eleEl ? parseFloat(eleEl.textContent || '0') : 0,
      time: timeEl?.textContent || '',
      heartRate: hrEl ? parseInt(hrEl.textContent || '0', 10) : undefined,
      cadence: cadEl ? parseInt(cadEl.textContent || '0', 10) : undefined,
    });
  });

  if (trackPoints.length < 2) {
    throw new Error('GPX file must contain at least 2 trackpoints');
  }

  // Calculate metrics
  let totalDistance = 0;
  let elevationGain = 0;
  let elevationLoss = 0;

  for (let i = 1; i < trackPoints.length; i++) {
    const prev = trackPoints[i - 1];
    const curr = trackPoints[i];

    totalDistance += haversineDistance(prev.lat, prev.lng, curr.lat, curr.lng);

    const elevDiff = curr.elevation - prev.elevation;
    if (elevDiff > 0) elevationGain += elevDiff;
    else elevationLoss += Math.abs(elevDiff);
  }

  const startTime = trackPoints[0].time;
  const endTime = trackPoints[trackPoints.length - 1].time;
  const totalDuration = startTime && endTime
    ? (new Date(endTime).getTime() - new Date(startTime).getTime()) / 1000
    : 0;

  const avgPace = totalDistance > 0 ? (totalDuration / (totalDistance / 1000)) : 0;

  // Calculate splits (per km)
  const splits = calculateSplits(trackPoints);

  // Calculate best efforts
  const bestEfforts = calculateBestEfforts(trackPoints, totalDistance);

  return {
    trackPoints,
    totalDistance,
    totalDuration,
    elevationGain,
    elevationLoss,
    avgPace,
    splits,
    bestEfforts,
    startLatLng: { lat: trackPoints[0].lat, lng: trackPoints[0].lng },
    endLatLng: {
      lat: trackPoints[trackPoints.length - 1].lat,
      lng: trackPoints[trackPoints.length - 1].lng,
    },
    startTime,
  };
}

/**
 * Calculate per-km splits from trackpoints.
 */
function calculateSplits(trackPoints: TrackPoint[]): Split[] {
  const splits: Split[] = [];
  let kmDistance = 0;
  let kmStartIdx = 0;
  let kmNumber = 1;

  for (let i = 1; i < trackPoints.length; i++) {
    const prev = trackPoints[i - 1];
    const curr = trackPoints[i];
    kmDistance += haversineDistance(prev.lat, prev.lng, curr.lat, curr.lng);

    if (kmDistance >= 1000) {
      const startTime = new Date(trackPoints[kmStartIdx].time).getTime();
      const endTime = new Date(curr.time).getTime();
      const paceSeconds = (endTime - startTime) / 1000;

      let splitElevGain = 0;
      let splitElevLoss = 0;
      let totalHR = 0;
      let hrCount = 0;
      let totalCad = 0;
      let cadCount = 0;

      for (let j = kmStartIdx + 1; j <= i; j++) {
        const elevDiff = trackPoints[j].elevation - trackPoints[j - 1].elevation;
        if (elevDiff > 0) splitElevGain += elevDiff;
        else splitElevLoss += Math.abs(elevDiff);

        if (trackPoints[j].heartRate) {
          totalHR += trackPoints[j].heartRate!;
          hrCount++;
        }
        if (trackPoints[j].cadence) {
          totalCad += trackPoints[j].cadence!;
          cadCount++;
        }
      }

      splits.push({
        km: kmNumber,
        paceSeconds,
        elevationGain: splitElevGain,
        elevationLoss: splitElevLoss,
        heartRate: hrCount > 0 ? Math.round(totalHR / hrCount) : undefined,
        cadence: cadCount > 0 ? Math.round(totalCad / cadCount) : undefined,
      });

      kmNumber++;
      kmDistance = 0;
      kmStartIdx = i;
    }
  }

  return splits;
}

/**
 * Calculate best efforts for standard distances.
 */
function calculateBestEfforts(
  trackPoints: TrackPoint[],
  totalDistance: number
): BestEffort[] {
  const distances = [
    { label: 'Fastest 400m', meters: 400 },
    { label: 'Fastest 1km', meters: 1000 },
    { label: 'Fastest 1 mile', meters: 1609 },
    { label: 'Fastest 5km', meters: 5000 },
    { label: 'Fastest 10km', meters: 10000 },
    { label: 'Fastest Half Marathon', meters: 21097 },
    { label: 'Fastest Marathon', meters: 42195 },
  ];

  const efforts: BestEffort[] = [];

  // Precompute cumulative distances
  const cumDist: number[] = [0];
  for (let i = 1; i < trackPoints.length; i++) {
    const prev = trackPoints[i - 1];
    const curr = trackPoints[i];
    cumDist.push(cumDist[i - 1] + haversineDistance(prev.lat, prev.lng, curr.lat, curr.lng));
  }

  for (const target of distances) {
    if (totalDistance < target.meters) continue;

    let bestTime = Infinity;
    let bestStart = 0;
    let bestEnd = 0;
    let j = 0;

    for (let i = 0; i < trackPoints.length; i++) {
      while (j < trackPoints.length && cumDist[j] - cumDist[i] < target.meters) {
        j++;
      }
      if (j >= trackPoints.length) break;

      const elapsed =
        (new Date(trackPoints[j].time).getTime() - new Date(trackPoints[i].time).getTime()) /
        1000;

      if (elapsed < bestTime) {
        bestTime = elapsed;
        bestStart = i;
        bestEnd = j;
      }
    }

    if (bestTime < Infinity) {
      efforts.push({
        label: target.label,
        distanceMeters: target.meters,
        elapsedTimeSeconds: bestTime,
        startIndex: bestStart,
        endIndex: bestEnd,
      });
    }
  }

  return efforts;
}

/**
 * Encode an array of LatLng points into a Google-compatible encoded polyline string.
 */
export function encodePolyline(points: LatLng[]): string {
  let encoded = '';

  let prevLat = 0;
  let prevLng = 0;

  for (const point of points) {
    const lat = Math.round(point.lat * 1e5);
    const lng = Math.round(point.lng * 1e5);

    encoded += encodeValue(lat - prevLat);
    encoded += encodeValue(lng - prevLng);

    prevLat = lat;
    prevLng = lng;
  }

  return encoded;
}

function encodeValue(value: number): string {
  let v = value < 0 ? ~(value << 1) : value << 1;
  let encoded = '';

  while (v >= 0x20) {
    encoded += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
    v >>= 5;
  }
  encoded += String.fromCharCode(v + 63);

  return encoded;
}
