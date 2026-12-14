import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getMeetingRoomMessages } from '../services/messageApi';
import {
  getMeetingRoomRecordings,
  mergeMeetingRecordings,
} from '../services/recordingApi';
import {
  getMeetingRoomBootstrap,
  getMeetingRoomDetails,
  getMeetingRoomHistory,
} from '../services/roomApi';

function createEmptyRoomData() {
  return {
    admissionStatus: null,
    currentRole: 'participant',
    isRoomLocked: false,
    meetingEvents: [],
    room: null,
    roomRecordingSession: null,
    roomSettings: null,
    hostUserId: null,
    participants: [],
    messages: [],
    recordings: [],
    waitingParticipants: [],
  };
}

function toRoomData({
  roomPayload,
  bootstrapPayload,
  messagePayload,
  recordingPayload,
  historyPayload,
}) {
  return {
    admissionStatus: bootstrapPayload?.admissionStatus ?? roomPayload?.admissionStatus ?? null,
    currentRole: bootstrapPayload?.currentRole ?? roomPayload?.currentRole ?? 'participant',
    isRoomLocked:
      bootstrapPayload?.isRoomLocked ?? roomPayload?.isRoomLocked ?? roomPayload?.room?.isLocked ?? false,
    meetingEvents: Array.isArray(historyPayload?.meetingEvents)
      ? historyPayload.meetingEvents
      : Array.isArray(bootstrapPayload?.meetingEvents)
        ? bootstrapPayload.meetingEvents
        : [],
    room: roomPayload?.room ?? bootstrapPayload?.room ?? null,
    roomRecordingSession: bootstrapPayload?.roomRecordingSession ?? null,
    roomSettings:
      bootstrapPayload?.roomSettings ?? roomPayload?.roomSettings ?? roomPayload?.room?.roomSettings ?? null,
    hostUserId: roomPayload?.hostUserId ?? bootstrapPayload?.hostUserId ?? null,
    participants: Array.isArray(bootstrapPayload?.participants)
      ? bootstrapPayload.participants
      : [],
    messages: Array.isArray(messagePayload?.messages)
      ? messagePayload.messages
      : Array.isArray(bootstrapPayload?.messages)
        ? bootstrapPayload.messages
        : [],
    recordings: mergeMeetingRecordings(
      recordingPayload?.recordings,
      recordingPayload?.data?.recordings,
      bootstrapPayload?.recordings,
    ),
    waitingParticipants: Array.isArray(bootstrapPayload?.waitingParticipants)
      ? bootstrapPayload.waitingParticipants
      : [],
  };
}

function useMeetingRoomData(roomCode, { enabled = true } = {}) {
  const [status, setStatus] = useState(enabled ? 'loading' : 'idle');
  const [error, setError] = useState(null);
  const [data, setData] = useState(() => createEmptyRoomData());
  const [refreshToken, setRefreshToken] = useState(0);
  const refreshTimerRef = useRef(null);
  const hasQueuedRefreshRef = useRef(false);
  const lastRefreshRequestAtRef = useRef(0);

  const requestRefresh = useCallback((baseDelayMs = 140) => {
    hasQueuedRefreshRef.current = true;

    if (refreshTimerRef.current) {
      return;
    }

    const elapsedSinceLastRequestMs = Date.now() - lastRefreshRequestAtRef.current;
    const minRefreshGapMs = 900;
    const resolvedDelayMs = Math.max(baseDelayMs, minRefreshGapMs - elapsedSinceLastRequestMs, 0);

    refreshTimerRef.current = window.setTimeout(() => {
      refreshTimerRef.current = null;

      if (!hasQueuedRefreshRef.current) {
        return;
      }

      hasQueuedRefreshRef.current = false;
      lastRefreshRequestAtRef.current = Date.now();
      setRefreshToken((currentValue) => currentValue + 1);
    }, resolvedDelayMs);
  }, []);

  useEffect(
    () => () => {
      if (!refreshTimerRef.current) {
        return;
      }

      window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    },
    [],
  );

  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    hasLoadedOnceRef.current = false;
  }, [roomCode]);

  useEffect(() => {
    let isMounted = true;

    async function loadMeetingRoomData() {
      if (!enabled) {
        setStatus('idle');
        return;
      }

      if (!roomCode) {
        setData(createEmptyRoomData());
        setStatus('error');
        setError(new Error('Meeting ID is required.'));
        return;
      }

      setStatus((currentStatus) => (currentStatus === 'ready' ? 'ready' : 'loading'));
      setError(null);

      try {
        // All five requests go out together. The room opens as soon as its details are back;
        // participants, chat history, meeting history and recordings fill in as they arrive.
        const roomRequest = getMeetingRoomDetails(roomCode);
        const bootstrapRequest = getMeetingRoomBootstrap(roomCode);
        const extrasRequest = Promise.allSettled([
          getMeetingRoomMessages(roomCode),
          getMeetingRoomHistory(roomCode),
          getMeetingRoomRecordings(roomCode),
        ]);

        // Remember the participant list if it happens to land before the room details.
        let earlyBootstrapPayload = {};
        bootstrapRequest.then(
          (payload) => {
            earlyBootstrapPayload = payload ?? {};
          },
          () => null,
        );

        if (!hasLoadedOnceRef.current) {
          // Room details carry the role and admission state; the live connection fills in
          // other participants, so the room can open without waiting for the full list.
          const earlyRoomPayload = await roomRequest;

          if (!isMounted) {
            return;
          }

          setData(
            toRoomData({
              roomPayload: earlyRoomPayload,
              bootstrapPayload: earlyBootstrapPayload,
              messagePayload: { messages: Array.isArray(earlyBootstrapPayload?.messages) ? earlyBootstrapPayload.messages : [] },
              recordingPayload: { recordings: Array.isArray(earlyBootstrapPayload?.recordings) ? earlyBootstrapPayload.recordings : [] },
              historyPayload: {
                meetingEvents: Array.isArray(earlyBootstrapPayload?.meetingEvents) ? earlyBootstrapPayload.meetingEvents : [],
              },
            }),
          );
          hasLoadedOnceRef.current = true;
          setStatus('ready');
        }

        const [roomResult, bootstrapResult, [messageResult, historyResult, recordingResult]] = await Promise.all([
          Promise.allSettled([roomRequest]).then(([result]) => result),
          Promise.allSettled([bootstrapRequest]).then(([result]) => result),
          extrasRequest,
        ]);

        if (roomResult.status === 'rejected') {
          throw roomResult.reason;
        }

        const roomPayload = roomResult.value;
        const bootstrapPayload =
          bootstrapResult.status === 'fulfilled' ? bootstrapResult.value : {};
        const messagePayload =
          messageResult.status === 'fulfilled'
            ? messageResult.value
            : {
                messages: Array.isArray(bootstrapPayload?.messages)
                  ? bootstrapPayload.messages
                  : [],
              };
        const historyPayload =
          historyResult.status === 'fulfilled'
            ? historyResult.value
            : {
                meetingEvents: Array.isArray(bootstrapPayload?.meetingEvents)
                  ? bootstrapPayload.meetingEvents
                  : [],
              };
        const recordingPayload =
          recordingResult.status === 'fulfilled'
            ? recordingResult.value
            : {
                recordings: Array.isArray(bootstrapPayload?.recordings)
                  ? bootstrapPayload.recordings
                  : [],
              };

        if (!isMounted) {
          return;
        }

        setData(
          toRoomData({
            roomPayload,
            bootstrapPayload,
            messagePayload,
            recordingPayload,
            historyPayload,
          }),
        );
        setStatus('ready');
      } catch (loadError) {
        if (!isMounted) {
          return;
        }

        // A late failure after the room is already open should not tear it down.
        if (hasLoadedOnceRef.current && loadError?.status !== 404) {
          return;
        }

        setData(createEmptyRoomData());
        setError(loadError);
        setStatus(loadError?.status === 404 ? 'not-found' : 'error');
      }
    }

    void loadMeetingRoomData();

    return () => {
      isMounted = false;
    };
  }, [enabled, refreshToken, roomCode]);

  return useMemo(
    () => ({
      ...data,
      status,
      error,
      errorMessage: error?.message ?? '',
      refresh: requestRefresh,
    }),
    [data, error, requestRefresh, status],
  );
}

export default useMeetingRoomData;
