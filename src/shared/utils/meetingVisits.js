// Meetings this browser has joined, kept on the device only (no account needed).
const VISITS_STORAGE_KEY = 'bony.meetingVisits';
const VISITS_CHANGED_EVENT = 'bony:meeting-visits-changed';
const MAX_VISITS = 50;

function readVisits() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(VISITS_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((visit) => typeof visit?.roomId === 'string') : [];
  } catch {
    return [];
  }
}

function writeVisits(visits) {
  try {
    window.localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(visits.slice(0, MAX_VISITS)));
    window.dispatchEvent(new Event(VISITS_CHANGED_EVENT));
  } catch {
    // Storage full or blocked: history is a convenience, so fail quietly.
  }
}

function sortKey(visit) {
  return String(visit.lastJoinedAt || visit.createdAt || '');
}

export function getMeetingVisits() {
  return readVisits().sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
}

/** A link made with "Get a link for later": saved so it can be found again. */
export function rememberCreatedMeeting(roomId) {
  if (typeof window === 'undefined' || !roomId) {
    return;
  }

  const visits = readVisits();
  if (visits.some((visit) => visit.roomId === roomId)) {
    return;
  }

  writeVisits([
    { roomId, createdAt: new Date().toISOString(), lastJoinedAt: null, joinCount: 0, wasHost: true, displayName: '' },
    ...visits,
  ]);
}

export function recordMeetingVisit({ roomId, displayName = '', isHost = false }) {
  if (typeof window === 'undefined' || !roomId) {
    return;
  }

  const now = new Date().toISOString();
  const visits = readVisits();
  const existing = visits.find((visit) => visit.roomId === roomId);
  const sessionKey = `bony.visitCounted.${roomId}`;
  let isNewSession = true;

  try {
    isNewSession = !window.sessionStorage.getItem(sessionKey);
    window.sessionStorage.setItem(sessionKey, '1');
  } catch {
    isNewSession = true;
  }

  const nextVisit = {
    roomId,
    displayName: displayName || existing?.displayName || '',
    createdAt: existing?.createdAt ?? now,
    firstJoinedAt: existing?.firstJoinedAt ?? now,
    lastJoinedAt: now,
    joinCount: (existing?.joinCount ?? 0) + (isNewSession ? 1 : 0),
    wasHost: Boolean(isHost || existing?.wasHost),
  };

  writeVisits([nextVisit, ...visits.filter((visit) => visit.roomId !== roomId)]);
}

export function removeMeetingVisit(roomId) {
  writeVisits(readVisits().filter((visit) => visit.roomId !== roomId));
}

export function clearMeetingVisits() {
  writeVisits([]);
}

export function subscribeToMeetingVisits(callback) {
  function handleStorage(event) {
    if (!event.key || event.key === VISITS_STORAGE_KEY) {
      callback();
    }
  }

  window.addEventListener(VISITS_CHANGED_EVENT, callback);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(VISITS_CHANGED_EVENT, callback);
    window.removeEventListener('storage', handleStorage);
  };
}
