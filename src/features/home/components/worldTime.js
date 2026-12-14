import { useEffect, useMemo, useState } from 'react';

export const WORLD_CITIES = [
  { city: 'London', timeZone: 'Europe/London', lat: 51.5, lon: -0.13 },
  { city: 'New York', timeZone: 'America/New_York', lat: 40.71, lon: -74.0 },
  { city: 'Dubai', timeZone: 'Asia/Dubai', lat: 25.2, lon: 55.27 },
  { city: 'Singapore', timeZone: 'Asia/Singapore', lat: 1.35, lon: 103.82 },
  { city: 'Sydney', timeZone: 'Australia/Sydney', lat: -33.87, lon: 151.21 },
];

// Approximate coordinates for common time zones so "your city" lands in the right place on the globe.
const ZONE_COORDINATES = {
  'Asia/Karachi': [24.86, 67.0],
  'Asia/Kolkata': [22.57, 88.36],
  'Asia/Calcutta': [22.57, 88.36],
  'Asia/Dhaka': [23.81, 90.41],
  'Asia/Kabul': [34.53, 69.17],
  'Asia/Tehran': [35.69, 51.39],
  'Asia/Riyadh': [24.71, 46.68],
  'Asia/Dubai': [25.2, 55.27],
  'Asia/Shanghai': [31.23, 121.47],
  'Asia/Hong_Kong': [22.32, 114.17],
  'Asia/Tokyo': [35.68, 139.69],
  'Asia/Seoul': [37.57, 126.98],
  'Asia/Singapore': [1.35, 103.82],
  'Asia/Jakarta': [-6.2, 106.85],
  'Asia/Manila': [14.6, 120.98],
  'Europe/London': [51.5, -0.13],
  'Europe/Paris': [48.86, 2.35],
  'Europe/Berlin': [52.52, 13.4],
  'Europe/Madrid': [40.42, -3.7],
  'Europe/Rome': [41.9, 12.5],
  'Europe/Istanbul': [41.01, 28.98],
  'Europe/Moscow': [55.76, 37.62],
  'Africa/Cairo': [30.04, 31.24],
  'Africa/Lagos': [6.52, 3.38],
  'Africa/Nairobi': [-1.29, 36.82],
  'Africa/Johannesburg': [-26.2, 28.05],
  'America/New_York': [40.71, -74.0],
  'America/Toronto': [43.65, -79.38],
  'America/Chicago': [41.88, -87.63],
  'America/Denver': [39.74, -104.99],
  'America/Los_Angeles': [34.05, -118.24],
  'America/Mexico_City': [19.43, -99.13],
  'America/Sao_Paulo': [-23.55, -46.63],
  'America/Argentina/Buenos_Aires': [-34.6, -58.38],
  'Australia/Sydney': [-33.87, 151.21],
  'Australia/Melbourne': [-37.81, 144.96],
  'Pacific/Auckland': [-36.85, 174.76],
};

export function getLocalTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function cityFromTimeZone(timeZone) {
  const lastPart = String(timeZone).split('/').pop() ?? '';
  return lastPart.replace(/_/g, ' ') || 'Your city';
}

// Minutes the zone is ahead of UTC at the given moment.
export function getZoneOffsetMinutes(timeZone, date) {
  try {
    const zoned = new Date(date.toLocaleString('en-US', { timeZone }));
    const utc = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
    return Math.round((zoned - utc) / 60000);
  } catch {
    return 0;
  }
}

function coordinatesForZone(timeZone, date) {
  if (ZONE_COORDINATES[timeZone]) {
    return ZONE_COORDINATES[timeZone];
  }

  // Unknown zone: place it on the right meridian for its UTC offset.
  return [20, (getZoneOffsetMinutes(timeZone, date) / 60) * 15];
}

function describeDifference(minutes) {
  if (minutes === 0) {
    return 'Same time as you';
  }

  const hours = Math.abs(minutes) / 60;
  const label = Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
  return minutes > 0 ? `${label} ahead` : `${label} behind`;
}

export function useNow(intervalMs = 15000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(intervalId);
  }, [intervalMs]);

  return now;
}

/** Your city plus five world cities, with local time, day/night and coordinates. */
export function useWorldClockRows() {
  const now = useNow();
  const localTimeZone = useMemo(getLocalTimeZone, []);

  return useMemo(() => {
    const localOffset = getZoneOffsetMinutes(localTimeZone, now);
    const [localLat, localLon] = coordinatesForZone(localTimeZone, now);
    const others = WORLD_CITIES.filter((entry) => entry.timeZone !== localTimeZone);
    const zones = [
      { city: cityFromTimeZone(localTimeZone), timeZone: localTimeZone, lat: localLat, lon: localLon, isYou: true },
      ...others.slice(0, 5),
    ];

    return zones.map((zone) => {
      const hour = Number(
        new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: zone.timeZone }).format(now),
      );
      const offset = getZoneOffsetMinutes(zone.timeZone, now);

      return {
        ...zone,
        isDay: hour >= 7 && hour < 19,
        isWorkingHours: hour >= 9 && hour < 18,
        time: new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit', timeZone: zone.timeZone }).format(now),
        difference: zone.isYou ? 'You' : describeDifference(offset - localOffset),
      };
    });
  }, [localTimeZone, now]);
}
