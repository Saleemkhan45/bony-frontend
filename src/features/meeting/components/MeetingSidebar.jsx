import { Suspense, lazy, useEffect } from 'react';
import { X } from 'lucide-react';
import SidebarSkeleton from './SidebarSkeleton';

const ChatPanel = lazy(() => import('./ChatPanel'));
const DiagnosticsPanel = lazy(() => import('./DiagnosticsPanel'));
const MeetingHistoryPanel = lazy(() => import('./MeetingHistoryPanel'));
const MeetingModerationPanel = lazy(() => import('./MeetingModerationPanel'));
const MeetingSummaryCard = lazy(() => import('./MeetingSummaryCard'));
const ParticipantsPanel = lazy(() => import('./ParticipantsPanel'));
const RaisedHandsPanel = lazy(() => import('./RaisedHandsPanel'));
const TranscriptPanel = lazy(() => import('./TranscriptPanel'));
const WaitingRoomQueuePanel = lazy(() => import('./WaitingRoomQueuePanel'));

const TAB_TITLES = {
  chat: 'In-call messages',
  participants: 'People',
  hands: 'Raised hands',
  queue: 'Waiting room',
  moderation: 'Host controls',
  transcript: 'Transcript',
  diagnostics: 'Connection quality',
  history: 'Meeting activity',
};

function TabButton({ active, badgeCount = 0, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition-colors ${
        active
          ? 'border-transparent bg-daylight/15 text-daylight'
          : 'border-white/10 text-white/85 hover:bg-white/[0.06]'
      }`}
    >
      {label}
      {badgeCount > 0 ? (
        <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#4F6BFF] px-1 text-[10px] font-bold leading-[18px] text-white">
          {badgeCount}
        </span>
      ) : null}
    </button>
  );
}

function SidebarCard({
  activeTab,
  connectionLabel,
  currentUserId,
  draftMessage,
  panelLoadingByTab = {},
  adminActionNames = {},
  isAdminActionPending = () => false,
  hasRecordingReady,
  isHost,
  isModerator,
  isRoomRecordingActive,
  isRecordingLocal,
  meetingEvents,
  meetingSummary,
  onAdmitParticipant,
  onClearSpotlight,
  onCameraOffAllParticipants,
  onChangeTab,
  onClose,
  onDenyParticipant,
  onDraftChange,
  onKickParticipant,
  onLowerAllHands,
  onLowerParticipantHand,
  onMakeCohost,
  onMuteAllParticipants,
  onMuteParticipant,
  onRemoveCohost,
  onSendMessage,
  onSpotlightParticipant,
  onStartRoomRecording,
  onStopRoomRecording,
  onDownloadTranscript,
  onTurnOffParticipantCamera,
  onUpdateRoomPermission,
  participants,
  qualitySamples,
  recordings,
  roomQualitySummary,
  roomSettings,
  messages,
  spotlightUserId,
  transcriptSegments,
  transcriptExportStatus = 'idle',
  transcriptMessage,
  transcriptStatus,
  unreadChatCount,
  waitingParticipants,
}) {
  const resolvedPanelLoadingByTab = {
    chat: false,
    participants: false,
    hands: false,
    queue: false,
    moderation: false,
    transcript: false,
    diagnostics: false,
    history: false,
    ...panelLoadingByTab,
  };
  const isActivePanelLoading = Boolean(resolvedPanelLoadingByTab[activeTab]);

  return (
    <div className="flex h-full min-h-0 flex-col text-white md:rounded-2xl">
      <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-[max(env(safe-area-inset-top),14px)] md:px-5 md:pt-4">
        <h2 className="truncate text-lg font-medium md:text-[18px]">{TAB_TITLES[activeTab] ?? 'Meeting'}</h2>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/[0.06]"
          aria-label="Close panel"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:px-5 [&::-webkit-scrollbar]:hidden">
        <TabButton
          active={activeTab === 'chat'}
          badgeCount={activeTab === 'chat' ? 0 : unreadChatCount}
          label="Chat"
          onClick={() => onChangeTab('chat')}
        />
        <TabButton
          active={activeTab === 'participants'}
          label="People"
          onClick={() => onChangeTab('participants')}
        />
        <TabButton
          active={activeTab === 'hands'}
          label="Hands"
          onClick={() => onChangeTab('hands')}
        />
        {isModerator ? (
          <>
            <TabButton
              active={activeTab === 'queue'}
              badgeCount={waitingParticipants.length}
              label="Waiting"
              onClick={() => onChangeTab('queue')}
            />
            <TabButton
              active={activeTab === 'moderation'}
              label="Host"
              onClick={() => onChangeTab('moderation')}
            />
          </>
        ) : null}
        <TabButton
          active={activeTab === 'transcript'}
          label="Transcript"
          onClick={() => onChangeTab('transcript')}
        />
        <TabButton
          active={activeTab === 'diagnostics'}
          label="Diagnostics"
          onClick={() => onChangeTab('diagnostics')}
        />
        <TabButton
          active={activeTab === 'history'}
          label="History"
          onClick={() => onChangeTab('history')}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto border-t border-white/10 p-3 md:p-4">
        {isActivePanelLoading ? (
          <SidebarSkeleton tab={activeTab} />
        ) : activeTab === 'chat' ? (
          <Suspense fallback={<SidebarSkeleton tab={activeTab} />}>
            <ChatPanel
              canSendMessages
              connectionLabel={connectionLabel}
              currentUserId={currentUserId}
              draftMessage={draftMessage}
              messages={messages}
              onDraftChange={onDraftChange}
              onSendMessage={onSendMessage}
            />
          </Suspense>
        ) : activeTab === 'participants' ? (
          <Suspense fallback={<SidebarSkeleton tab={activeTab} />}>
            <ParticipantsPanel
              actionNames={adminActionNames}
              currentUserId={currentUserId}
              hasRecordingReady={hasRecordingReady}
              isHost={isHost}
              isActionPending={isAdminActionPending}
              isModerator={isModerator}
              isRecordingLocal={isRecordingLocal}
              onMakeCohost={onMakeCohost}
              onRemoveCohost={onRemoveCohost}
              onClearSpotlight={onClearSpotlight}
              onCameraOffAllParticipants={onCameraOffAllParticipants}
              onKickParticipant={onKickParticipant}
              onLowerAllHands={onLowerAllHands}
              onLowerParticipantHand={onLowerParticipantHand}
              onMuteAllParticipants={onMuteAllParticipants}
              onMuteParticipant={onMuteParticipant}
              onSpotlightParticipant={onSpotlightParticipant}
              onTurnOffParticipantCamera={onTurnOffParticipantCamera}
              participants={participants}
              spotlightUserId={spotlightUserId}
            />
          </Suspense>
        ) : activeTab === 'hands' ? (
          <Suspense fallback={<SidebarSkeleton tab={activeTab} />}>
            <RaisedHandsPanel
              isHost={isModerator}
              onClearSpotlight={onClearSpotlight}
              onLowerAllHands={onLowerAllHands}
              onLowerParticipantHand={onLowerParticipantHand}
              onSpotlightParticipant={onSpotlightParticipant}
              participants={participants}
              spotlightUserId={spotlightUserId}
            />
          </Suspense>
        ) : activeTab === 'queue' ? (
          <Suspense fallback={<SidebarSkeleton tab={activeTab} />}>
            <WaitingRoomQueuePanel
              actionNames={adminActionNames}
              isActionPending={isAdminActionPending}
              isModerator={isModerator}
              onAdmitParticipant={onAdmitParticipant}
              onDenyParticipant={onDenyParticipant}
              waitingParticipants={waitingParticipants}
            />
          </Suspense>
        ) : activeTab === 'moderation' ? (
          <Suspense fallback={<SidebarSkeleton tab={activeTab} />}>
            <MeetingModerationPanel
              actionNames={adminActionNames}
              currentRole={isHost ? 'host' : isModerator ? 'cohost' : 'participant'}
              isActionPending={isAdminActionPending}
              isRoomRecordingActive={isRoomRecordingActive}
              onCameraOffAllParticipants={onCameraOffAllParticipants}
              onLowerAllHands={onLowerAllHands}
              onMuteAllParticipants={onMuteAllParticipants}
              onStartRoomRecording={onStartRoomRecording}
              onStopRoomRecording={onStopRoomRecording}
              onUpdateRoomPermission={onUpdateRoomPermission}
              participantCount={participants?.length ?? 0}
              roomSettings={roomSettings}
            />
          </Suspense>
        ) : activeTab === 'transcript' ? (
          <Suspense fallback={<SidebarSkeleton tab={activeTab} />}>
            <div className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto pr-1">
              <MeetingSummaryCard meetingSummary={meetingSummary} />
              <div className="min-h-[240px] sm:min-h-[300px]">
                <TranscriptPanel
                  isExporting={transcriptExportStatus === 'exporting'}
                  onDownloadTranscript={onDownloadTranscript}
                  transcriptSegments={transcriptSegments}
                  transcriptMessage={transcriptMessage}
                  transcriptStatus={transcriptStatus}
                />
              </div>
            </div>
          </Suspense>
        ) : activeTab === 'diagnostics' ? (
          <Suspense fallback={<SidebarSkeleton tab={activeTab} />}>
            <DiagnosticsPanel
              qualitySamples={qualitySamples}
              roomQualitySummary={roomQualitySummary}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<SidebarSkeleton tab={activeTab} />}>
            <MeetingHistoryPanel
              meetingEvents={meetingEvents}
              recordings={recordings}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}

function MeetingSidebar(props) {
  const { isOpen, onClose } = props;

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        onClose?.();
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <aside
      aria-label="Meeting side panel"
      className="ms-glass-side fixed inset-0 z-40 flex flex-col md:static md:z-auto md:h-full md:w-[340px] md:shrink-0 md:rounded-2xl lg:w-[380px]"
    >
      <SidebarCard {...props} />
    </aside>
  );
}

export default MeetingSidebar;
