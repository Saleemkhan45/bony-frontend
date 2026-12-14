import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquare, Radio, Users, WifiOff, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import AppLoader from '../components/AppLoader';
import MeetingControlBar from '../components/MeetingControlBar';
import MeetingExitScreen from '../components/MeetingExitScreen';
import RecordingConsentBanner from '../components/RecordingConsentBanner';
import MeetingStageLayout from '../components/MeetingStageLayout';
import MeetingSidebar from '../components/MeetingSidebar';
import MeetingStatusToast from '../components/MeetingStatusToast';
import PermissionGate from '../components/PermissionGate';
import ReactionsOverlay from '../components/ReactionsOverlay';
import { REACTION_EMOJIS } from '../components/ReactionPicker';
import ShortcutsDialog from '../components/ShortcutsDialog';
import UploadStatusCard from '../components/UploadStatusCard';
import useCaptions from '../hooks/useCaptions';
import useMeetingDiagnostics from '../hooks/useMeetingDiagnostics';
import useMeetingHistory from '../hooks/useMeetingHistory';
import useMeetingRoom from '../hooks/useMeetingRoom';
import '../styles/meetingLoaders.css';
import { prefetchIceServers } from '../services/webrtcMesh';
import { buildMeetingRecapPath, buildMeetingWaitingPath } from '../utils/meetingRoom';
import { recordMeetingVisit } from '@/shared/utils/meetingVisits';

function MeetingRoomPage() {
  useEffect(() => {
    void prefetchIceServers();
  }, []);

  const navigate = useNavigate();
  const { roomId = '' } = useParams();
  const meetingRoom = useMeetingRoom(roomId);
  const participantQualityCacheRef = useRef(new Map());
  const [areAlertsDismissed, setAreAlertsDismissed] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const closeShortcuts = useCallback(() => setIsShortcutsOpen(false), []);
  const shortcutActionsRef = useRef({});
  const meetingHistory = useMeetingHistory(roomId, {
    activeTab: meetingRoom.activeSidebarTab,
    enabled:
      meetingRoom.authStatus === 'ready' &&
      meetingRoom.roomDataStatus === 'ready' &&
      meetingRoom.admissionStatus === 'admitted',
  });
  const meetingDiagnostics = useMeetingDiagnostics({
    connectionState: meetingRoom.connectionState,
    enabled:
      meetingRoom.authStatus === 'ready' &&
      meetingRoom.roomDataStatus === 'ready' &&
      meetingRoom.admissionStatus === 'admitted',
    getPeerDiagnosticsTargets: meetingRoom.getPeerDiagnosticsTargets,
    isPanelActive: meetingRoom.activeSidebarTab === 'diagnostics',
    roomCode: roomId,
  });
  const captions = useCaptions({
    onAppendTranscriptSegment: meetingHistory.appendTranscriptSegment,
    onNotice: meetingRoom.showStatusNotice,
    onUpdateTranscriptState: meetingHistory.setLiveTranscriptState,
    speakerLabel: meetingRoom.localParticipant?.userName ?? 'You',
    transcriptSegments: meetingHistory.transcriptSegments,
  });
  const participantsWithQuality = useMemo(
    () => {
      const nextCache = new Map();
      const nextParticipants = meetingRoom.participants.map((participant) => {
        const qualitySample = meetingDiagnostics.networkQualityByUser[participant.userId] ?? null;
        const cached = participantQualityCacheRef.current.get(participant.userId);

        if (
          cached &&
          cached.participantRef === participant &&
          cached.qualitySampleRef === qualitySample
        ) {
          nextCache.set(participant.userId, cached);
          return cached.mergedParticipant;
        }

        const mergedParticipant = qualitySample
          ? {
              ...participant,
              qualitySample,
            }
          : participant.qualitySample
            ? {
                ...participant,
                qualitySample: null,
              }
            : participant;

        nextCache.set(participant.userId, {
          participantRef: participant,
          qualitySampleRef: qualitySample,
          mergedParticipant,
        });

        return mergedParticipant;
      });

      participantQualityCacheRef.current = nextCache;
      return nextParticipants;
    },
    [meetingDiagnostics.networkQualityByUser, meetingRoom.participants],
  );
  const isRoomBootstrapping = meetingRoom.isInitializing;
  const shouldShowStageSkeleton =
    isRoomBootstrapping ||
    meetingRoom.mediaBootstrapStatus === 'requesting' ||
    (meetingRoom.connectionState !== 'connected' && participantsWithQuality.length === 0);
  const panelLoadingByTab = useMemo(
    () => ({
      chat: meetingRoom.roomDataStatus !== 'ready',
      participants: meetingRoom.roomDataStatus !== 'ready',
      hands: meetingRoom.roomDataStatus !== 'ready',
      queue: meetingRoom.roomDataStatus !== 'ready',
      moderation: meetingRoom.roomDataStatus !== 'ready',
      history: meetingRoom.roomDataStatus !== 'ready',
      transcript: meetingHistory.status !== 'ready',
      diagnostics: meetingDiagnostics.status !== 'ready',
    }),
    [meetingDiagnostics.status, meetingHistory.status, meetingRoom.roomDataStatus],
  );

  useEffect(() => {
    if (meetingRoom.admissionStatus !== 'admitted' || !roomId) {
      return;
    }

    recordMeetingVisit({
      roomId,
      displayName: meetingRoom.localParticipant?.userName ?? '',
      isHost: Boolean(meetingRoom.isHost),
    });
  }, [meetingRoom.admissionStatus, meetingRoom.isHost, meetingRoom.localParticipant?.userName, roomId]);

  shortcutActionsRef.current = {
    react: meetingRoom.sendReaction,
    c: () => handleTogglePanel('chat'),
    h: meetingRoom.toggleRaiseHand,
    l: meetingRoom.cycleLayoutMode,
    m: meetingRoom.toggleMicrophone,
    p: () => handleTogglePanel('participants'),
    v: meetingRoom.toggleCamera,
  };

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      ) {
        return;
      }

      if (document.querySelector('[aria-modal="true"]') && event.key !== '?') {
        return;
      }

      if (event.key === '?') {
        event.preventDefault();
        setIsShortcutsOpen((open) => !open);
        return;
      }

      const reactionIndex = Number(event.key) - 1;
      if (Number.isInteger(reactionIndex) && reactionIndex >= 0 && reactionIndex < REACTION_EMOJIS.length) {
        event.preventDefault();
        shortcutActionsRef.current.react?.(REACTION_EMOJIS[reactionIndex].emoji);
        return;
      }

      const key = event.key.toLowerCase();
      const action = key.length === 1 ? shortcutActionsRef.current[key] : null;
      if (action) {
        event.preventDefault();
        action();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!meetingRoom.exitState) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      navigate('/');
    }, 4500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [meetingRoom.exitState, navigate]);

  useEffect(() => {
    if (meetingRoom.admissionStatus !== 'waiting') {
      return;
    }

    navigate(buildMeetingWaitingPath(roomId), {
      replace: true,
    });
  }, [meetingRoom.admissionStatus, navigate, roomId]);

  const recordingUploadStatus = useMemo(() => {
    if (meetingRoom.recordingPhase === 'uploading') {
      return {
        description: 'Saving meeting file securely to your room history.',
        state: 'uploading',
        title: 'Uploading recording...',
      };
    }

    if (meetingRoom.recordingPhase === 'stopping') {
      return {
        description: 'Finalizing your local media capture before upload begins.',
        state: 'uploading',
        title: 'Saving meeting file...',
      };
    }

    if (meetingRoom.recordingPhase === 'uploaded') {
      return {
        description: 'Recording metadata is synced and ready in this room.',
        state: 'uploaded',
        title: 'Recording saved',
      };
    }

    if (meetingRoom.recordingPhase === 'upload-failed') {
      return {
        description:
          meetingRoom.recordingError ||
          'Upload failed. The local file is still available for download.',
        state: 'upload-failed',
        title: 'Upload failed',
      };
    }

    return null;
  }, [meetingRoom.recordingError, meetingRoom.recordingPhase]);
  const transcriptExportStatus = useMemo(() => {
    if (meetingHistory.transcriptExportStatus === 'exporting') {
      return {
        description:
          meetingHistory.transcriptExportMessage || 'Generating your transcript file now.',
        state: 'exporting',
        title: 'Saving transcript...',
      };
    }

    if (meetingHistory.transcriptExportStatus === 'success') {
      return {
        description:
          meetingHistory.transcriptExportMessage || 'Transcript export started successfully.',
        state: 'success',
        title: 'Transcript ready',
      };
    }

    if (meetingHistory.transcriptExportStatus === 'error') {
      return {
        description:
          meetingHistory.transcriptExportMessage ||
          'Unable to export the transcript right now.',
        state: 'error',
        title: 'Transcript export failed',
      };
    }

    return null;
  }, [meetingHistory.transcriptExportMessage, meetingHistory.transcriptExportStatus]);

  async function handleCopyInvite() {
    try {
      await navigator.clipboard.writeText(meetingRoom.inviteLink);
      meetingRoom.showStatusNotice('Link copied to clipboard.', 'success');
      meetingRoom.appendSystemMessage('Invite link copied to the clipboard.');
    } catch {
      meetingRoom.showStatusNotice('Clipboard access was blocked. Copy the invite link manually.', 'warning');
      meetingRoom.appendSystemMessage(
        `Clipboard access was blocked. Share this link manually: ${meetingRoom.inviteLink}`,
      );
    }
  }

  function handleLeaveMeeting() {
    meetingRoom.leaveMeeting();
    navigate('/');
  }

  if (meetingRoom.exitState) {
    return (
      <MeetingExitScreen
        description={meetingRoom.exitState.description}
        onReturnHome={() => navigate('/')}
        onTryAgain={
          meetingRoom.exitState.reason === 'room-full'
            ? () => window.location.reload()
            : null
        }
        title={meetingRoom.exitState.title}
      />
    );
  }

  const initializationTitle =
    meetingRoom.authStatus === 'loading'
      ? 'Preparing your meeting room...'
      : meetingRoom.roomDataStatus === 'loading' || meetingRoom.roomDataStatus === 'idle'
      ? 'Connecting live collaboration...'
      : 'Restoring devices and room state...';
  const initializationDescription =
    meetingRoom.authStatus === 'loading'
      ? 'Creating or restoring your signed meeting session so room APIs and host permissions are backed by the server before the live socket connects.'
      : meetingRoom.roomDataStatus === 'loading' || meetingRoom.roomDataStatus === 'idle'
        ? 'Fetching real room details, previous messages, participant state, and meeting history from the backend before the live socket joins.'
        : 'Your persistent room data is ready. Restoring your pre-join device choices and preparing local media before live sync connects.';
  const isConnectionHealthy = meetingRoom.connectionTone === 'success';
  const isAnyRecordingActive = meetingRoom.isRoomRecordingActive || meetingRoom.isRecording;
  const hasBlockingMediaIssue =
    meetingRoom.mediaBootstrapStatus === 'blocked' || meetingRoom.mediaBootstrapStatus === 'unsupported';

  const hasDismissibleAlert =
    (meetingRoom.authStatus === 'error' && Boolean(meetingRoom.authError)) ||
    (meetingRoom.roomDataStatus === 'error' && Boolean(meetingRoom.roomDataError)) ||
    hasBlockingMediaIssue;

  function handleTogglePanel(tab) {
    if (meetingRoom.isSidebarOpen && meetingRoom.activeSidebarTab === tab) {
      meetingRoom.closeSidebar();
      return;
    }

    meetingRoom.openSidebar(tab);
  }

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden text-white">
      <AppLoader
        description={initializationDescription}
        isVisible={isRoomBootstrapping}
        showPreview
        title={initializationTitle}
      />
      <MeetingStatusToast notice={meetingRoom.statusNotice} />

      {/* Phone top bar */}
      <header className="flex shrink-0 items-center justify-between gap-2 px-3 pb-1 pt-[max(env(safe-area-inset-top),8px)] md:hidden">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-medium tracking-wide">{meetingRoom.roomId}</p>
          <p className="flex items-center gap-1.5 text-xs text-white/70">
            {isAnyRecordingActive ? (
              <span className="inline-flex items-center gap-1 text-[#f28b82]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#E5484D]" />
                REC
              </span>
            ) : null}
            {meetingRoom.elapsedTimeLabel}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleTogglePanel('participants')}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
            aria-label={`People (${meetingRoom.participants.length})`}
          >
            <Users className="h-5 w-5" />
            <span className="absolute right-1 top-1 min-w-[18px] rounded-full bg-[#151B36] px-1 text-center text-[10px] font-bold leading-[18px]">
              {meetingRoom.participants.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleTogglePanel('chat')}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
            aria-label="Chat"
          >
            <MessageSquare className="h-5 w-5" />
            {meetingRoom.unreadChatCount > 0 ? (
              <span className="absolute right-1 top-1 min-w-[18px] rounded-full bg-[#8FA2FF] px-1 text-center text-[10px] font-bold leading-[18px]">
                {meetingRoom.unreadChatCount}
              </span>
            ) : null}
          </button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 gap-3 px-2 pt-1 md:px-4 md:pt-4">
        <section className="relative min-h-0 min-w-0 flex-1">
          {/* Status chips (top-left, tablet/desktop) */}
          <div className="pointer-events-none absolute left-3 top-3 z-20 hidden items-center gap-2 md:flex">
            {isAnyRecordingActive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium">
                <Radio className="h-3.5 w-3.5 text-[#f28b82]" />
                Recording
                {meetingRoom.isRecording ? ` · ${meetingRoom.recordingTimeLabel}` : ''}
              </span>
            ) : null}
          </div>

          {/* Alerts (top-center) */}
          <div className="absolute inset-x-0 top-2 z-30 mx-auto flex w-[min(100%-1rem,560px)] flex-col gap-2">
            {!isConnectionHealthy && !isRoomBootstrapping ? (
              <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#151B36] px-4 py-2 text-sm shadow-lg">
                <WifiOff className="h-4 w-4 text-[#fdd663]" />
                {meetingRoom.connectionLabel}
              </div>
            ) : null}
            {hasDismissibleAlert && !areAlertsDismissed ? (
              <div className="relative flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setAreAlertsDismissed(true)}
                  className="absolute -right-1 -top-1 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#151B36] text-white shadow-lg hover:bg-[#1F2647]"
                  aria-label="Dismiss alerts"
                >
                  <X className="h-4 w-4" />
                </button>
            {meetingRoom.authStatus === 'error' && meetingRoom.authError ? (
              <PermissionGate
                title="Unable to authenticate this meeting session"
                description={meetingRoom.authError}
                tone="error"
              />
            ) : null}
            {meetingRoom.roomDataStatus === 'error' && meetingRoom.roomDataError ? (
              <PermissionGate
                title="Unable to load meeting room data"
                description={meetingRoom.roomDataError}
                tone="error"
              />
            ) : null}
            {hasBlockingMediaIssue ? (
              <PermissionGate
                title={
                  meetingRoom.mediaBootstrapStatus === 'blocked'
                    ? 'Camera or microphone permission blocked'
                    : 'Media devices are unavailable'
                }
                description={meetingRoom.mediaError}
                tone={meetingRoom.mediaBootstrapStatus === 'blocked' ? 'warning' : 'error'}
              />
            ) : null}
              </div>
            ) : null}
            <RecordingConsentBanner isVisible={meetingRoom.isRoomRecordingActive} />
          </div>

          {shouldShowStageSkeleton ? (
            <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#151B36]/60">
              <div className="flex flex-col items-center gap-3 text-white/70">
                <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-white/20 border-t-[#8FA2FF]" />
                <p className="text-sm">Joining the call…</p>
              </div>
            </div>
          ) : (
            <MeetingStageLayout
              activeSpeakerUserId={meetingRoom.activeSpeakerUserId}
              captionSegments={captions.activeCaptionSegments}
              isRecordingLocal={meetingRoom.isRecording}
              layoutMode={meetingRoom.layoutMode}
              localVideoRef={meetingRoom.localVideoRef}
              onPinParticipant={meetingRoom.togglePinnedParticipant}
              participants={participantsWithQuality}
              pinnedUserId={meetingRoom.pinnedUserId}
              presenterUserId={meetingRoom.presenterUserId}
              spotlightUserId={meetingRoom.spotlightUserId}
            />
          )}
          <ReactionsOverlay participants={participantsWithQuality} reactions={meetingRoom.reactions} />
        </section>

        <MeetingSidebar
          activeTab={meetingRoom.activeSidebarTab}
          adminActionNames={meetingRoom.adminActionNames}
          connectionLabel={meetingRoom.connectionLabel}
          currentUserId={meetingRoom.localParticipant?.userId}
          draftMessage={meetingRoom.draftMessage}
          hasRecordingReady={meetingRoom.isRecordingReady}
          isHost={meetingRoom.isHost}
          isAdminActionPending={meetingRoom.isAdminActionPending}
          isModerator={meetingRoom.isModerator}
          isOpen={meetingRoom.isSidebarOpen}
          isRoomRecordingActive={meetingRoom.isRoomRecordingActive}
          isRecordingLocal={meetingRoom.isRecording}
          meetingEvents={meetingRoom.meetingEvents}
          meetingSummary={meetingHistory.meetingSummary}
          messages={meetingRoom.messages}
          onAdmitParticipant={meetingRoom.admitParticipant}
          onClearSpotlight={meetingRoom.clearSpotlight}
          onCameraOffAllParticipants={meetingRoom.cameraOffAllParticipants}
          onChangeTab={meetingRoom.setActiveSidebarTab}
          onClose={meetingRoom.closeSidebar}
          onDenyParticipant={meetingRoom.denyParticipant}
          onDraftChange={meetingRoom.setDraftMessage}
          onKickParticipant={meetingRoom.kickParticipant}
          onLowerAllHands={meetingRoom.lowerAllHands}
          onLowerParticipantHand={meetingRoom.lowerParticipantHand}
          onMakeCohost={meetingRoom.makeCohost}
          onMuteAllParticipants={meetingRoom.muteAllParticipants}
          onMuteParticipant={meetingRoom.muteParticipant}
          onRemoveCohost={meetingRoom.removeCohost}
          onSendMessage={meetingRoom.sendMessage}
          onSpotlightParticipant={meetingRoom.spotlightParticipant}
          onStartRoomRecording={meetingRoom.startRoomRecording}
          onStopRoomRecording={meetingRoom.stopRoomRecording}
          onDownloadTranscript={meetingHistory.downloadTranscript}
          onTurnOffParticipantCamera={meetingRoom.cameraOffParticipant}
          onUpdateRoomPermission={meetingRoom.updateRoomPermission}
          panelLoadingByTab={panelLoadingByTab}
          participants={participantsWithQuality}
          qualitySamples={meetingDiagnostics.qualitySamples}
          recordings={meetingRoom.recordings}
          roomQualitySummary={meetingDiagnostics.roomQualitySummary}
          roomSettings={meetingRoom.roomSettings}
          spotlightUserId={meetingRoom.spotlightUserId}
          transcriptExportStatus={meetingHistory.transcriptExportStatus}
          transcriptSegments={meetingHistory.transcriptSegments}
          transcriptMessage={meetingHistory.transcriptMessage}
          transcriptStatus={meetingHistory.transcriptStatus}
          unreadChatCount={meetingRoom.unreadChatCount}
          waitingParticipants={meetingRoom.waitingParticipants}
        />
      </main>

      <MeetingControlBar
        activeRoomRecording={meetingRoom.isRoomRecordingActive}
        activeSidebarTab={meetingRoom.activeSidebarTab}
        captionsEnabled={captions.captionsEnabled}
        captionsRuntimeStatus={captions.captionsRuntimeStatus}
        elapsedTimeLabel={meetingRoom.elapsedTimeLabel}
        hasRecordingReady={meetingRoom.isRecordingReady}
        hasUploadedRecording={meetingRoom.hasUploadedRecording}
        isCameraEnabled={meetingRoom.isLocalCameraEnabled}
        isHandRaised={Boolean(meetingRoom.localParticipant?.handRaised)}
        isMicEnabled={meetingRoom.isLocalMicrophoneEnabled}
        isModerator={meetingRoom.isModerator}
        isRecording={meetingRoom.isRecording}
        isScreenShareSupported={meetingRoom.isScreenShareSupported}
        isScreenShareTransitioning={meetingRoom.isScreenShareTransitioning}
        isScreenSharing={meetingRoom.isScreenSharing}
        isSidebarOpen={meetingRoom.isSidebarOpen}
        layoutMode={meetingRoom.layoutMode}
        onCameraOffAllParticipants={meetingRoom.cameraOffAllParticipants}
        onCopyInvite={handleCopyInvite}
        onCycleLayout={meetingRoom.cycleLayoutMode}
        onSelectLayout={meetingRoom.setLayoutMode}
        onDownloadRecording={meetingRoom.downloadRecording}
        onDownloadUploadedRecording={meetingRoom.downloadUploadedRecording}
        onLeaveMeeting={handleLeaveMeeting}
        onMuteAllParticipants={meetingRoom.muteAllParticipants}
        onOpenRecap={() => navigate(buildMeetingRecapPath(meetingRoom.roomId))}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onSendReaction={meetingRoom.sendReaction}
        onTogglePanel={handleTogglePanel}
        onToggleCamera={meetingRoom.toggleCamera}
        onToggleCaptions={captions.toggleCaptions}
        onToggleMicrophone={meetingRoom.toggleMicrophone}
        onToggleRaiseHand={meetingRoom.toggleRaiseHand}
        onToggleRecording={meetingRoom.toggleRecording}
        onToggleRoomRecording={
          meetingRoom.isRoomRecordingActive ? meetingRoom.stopRoomRecording : meetingRoom.startRoomRecording
        }
        onToggleScreenShare={meetingRoom.toggleScreenShare}
        participantCount={meetingRoom.participants.length}
        roomId={meetingRoom.roomId}
        unreadChatCount={meetingRoom.unreadChatCount}
        waitingCount={meetingRoom.waitingParticipants.length}
      />

      <UploadStatusCard
        description={recordingUploadStatus?.description ?? ''}
        isVisible={Boolean(recordingUploadStatus)}
        offsetClassName={transcriptExportStatus ? 'bottom-[13rem] right-3' : 'bottom-24 right-3'}
        state={recordingUploadStatus?.state ?? 'idle'}
        title={recordingUploadStatus?.title ?? ''}
      />
      <UploadStatusCard
        description={transcriptExportStatus?.description ?? ''}
        isVisible={Boolean(transcriptExportStatus)}
        offsetClassName="bottom-24 right-3"
        state={transcriptExportStatus?.state ?? 'idle'}
        title={transcriptExportStatus?.title ?? ''}
      />
      <ShortcutsDialog isOpen={isShortcutsOpen} onClose={closeShortcuts} />
    </div>
  );
}

export default MeetingRoomPage;
