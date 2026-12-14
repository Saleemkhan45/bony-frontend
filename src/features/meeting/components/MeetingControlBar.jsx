import { useEffect, useRef, useState } from 'react';
import {
  Captions,
  CaptionsOff,
  ClipboardList,
  Copy,
  Download,
  FileText,
  Hand,
  Link2,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  MoreVertical,
  PhoneOff,
  Radio,
  ShieldCheck,
  Users,
  Video,
  VideoOff,
  Activity,
  History,
  Keyboard,
  X,
} from 'lucide-react';
import InlineSpinner from './InlineSpinner';
import ReactionPicker from './ReactionPicker';
import LayoutPicker, { LAYOUT_OPTIONS } from './LayoutPicker';

const TONE_CLASSES = {
  default: 'bg-white/[0.07] text-white ring-1 ring-inset ring-white/10 hover:bg-white/[0.13]',
  off: 'bg-[#FF4D5E] text-white shadow-[0_0_24px_-6px_rgba(255,77,94,0.7)] hover:bg-[#ff6473]',
  active: 'bg-daylight text-void shadow-[0_0_24px_-6px_rgba(46,230,240,0.8)] hover:bg-[#7df3f8]',
  ghost: 'bg-transparent text-white hover:bg-white/10',
};

function RoundButton({
  badge = 0,
  disabled = false,
  icon: Icon,
  isLoading = false,
  label,
  onClick,
  pressed,
  tone = 'default',
  className = '',
}) {
  return (
    <div className={`group relative ${className}`}>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isLoading}
        aria-label={label}
        aria-pressed={pressed}
        className={`relative inline-flex h-11 w-11 min-[380px]:h-12 min-[380px]:w-12 items-center justify-center rounded-full transition-[background-color,transform] duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FA2FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B1A] disabled:cursor-not-allowed disabled:opacity-40 md:h-11 md:w-11 lg:h-12 lg:w-12 ${TONE_CLASSES[tone]}`}
      >
        {isLoading ? <InlineSpinner size="xs" tone="light" /> : <Icon className="h-5 w-5" />}
        {badge > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-daylight px-1 text-[10px] font-bold leading-[18px] text-void">
            {badge > 99 ? '99+' : badge}
          </span>
        ) : null}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#0F1430]/95 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg ring-1 ring-white/10 backdrop-blur transition-opacity duration-150 group-hover:opacity-100 [@media(hover:hover)]:block"
      >
        {label}
      </span>
    </div>
  );
}

function MenuItem({ badge = 0, disabled = false, icon: Icon, isLoading = false, label, onClick, tone = 'default' }) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`flex min-h-[48px] w-full items-center gap-4 px-5 text-left text-[15px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 md:min-h-[44px] md:text-sm ${
        tone === 'danger' ? 'text-[#FF8A93] hover:bg-[#FF4D5E]/15' : 'text-white/90 hover:bg-white/[0.07]'
      }`}
    >
      {isLoading ? <InlineSpinner size="xs" /> : <Icon className="h-5 w-5 shrink-0 text-white/55" />}
      <span className="flex-1">{label}</span>
      {badge > 0 ? (
        <span className="rounded-full bg-daylight px-2 py-0.5 text-xs font-bold text-void">{badge}</span>
      ) : null}
    </button>
  );
}

function MenuDivider() {
  return <div className="my-1 h-px bg-white/10" />;
}

function useClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(intervalId);
  }, []);

  return now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function MeetingControlBar({
  activeRoomRecording = false,
  activeSidebarTab = 'chat',
  captionsEnabled = false,
  captionsRuntimeStatus = 'idle',
  hasRecordingReady = false,
  hasUploadedRecording = false,
  elapsedTimeLabel = '',
  isCameraEnabled,
  isHandRaised,
  isMicEnabled,
  isModerator = false,
  isRecording,
  isScreenShareSupported = true,
  isScreenShareTransitioning = false,
  isScreenSharing = false,
  isSidebarOpen = false,
  layoutMode = 'grid',
  onCameraOffAllParticipants,
  onCopyInvite,
  onCycleLayout,
  onSelectLayout,
  onDownloadRecording,
  onDownloadUploadedRecording,
  onLeaveMeeting,
  onMuteAllParticipants,
  onOpenRecap,
  onOpenShortcuts,
  onSendReaction,
  onTogglePanel,
  onToggleCamera,
  onToggleCaptions,
  onToggleMicrophone,
  onToggleRaiseHand,
  onToggleRecording,
  onToggleRoomRecording,
  onToggleScreenShare,
  participantCount = 0,
  roomId = '',
  unreadChatCount = 0,
  waitingCount = 0,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const clock = useClock();
  const isPanelOpen = (tab) => isSidebarOpen && activeSidebarTab === tab;

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  function runAndClose(action) {
    return () => {
      setIsMenuOpen(false);
      action?.();
    };
  }

  const shareButton = (
    <RoundButton
      disabled={!isScreenShareSupported}
      icon={MonitorUp}
      isLoading={isScreenShareTransitioning}
      label={isScreenSharing ? 'Stop presenting' : 'Present now'}
      onClick={(event) => onToggleScreenShare?.(event)}
      pressed={isScreenSharing}
      tone={isScreenSharing ? 'active' : 'default'}
    />
  );

  return (
    <footer className="relative z-30 shrink-0 px-2 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 md:px-4 md:pb-4">
      <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)] items-center gap-2 md:grid-cols-[1fr_auto_1fr]">
        {/* Left: time | room code (tablet/desktop) */}
        <div className="hidden min-w-0 items-center gap-3 justify-self-start rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-[14px] text-white backdrop-blur-md md:flex">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4ADE80]/50 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4ADE80]" />
          </span>
          <span className="font-medium">{clock}</span>
          <span className="h-4 w-px bg-white/15" />
          <span className="truncate font-medium tracking-wide">{roomId}</span>
          {elapsedTimeLabel ? (
            <>
              <span className="h-4 w-px bg-white/15" />
              <span className="tabular-nums text-white/70" title="Time in this call">
                {elapsedTimeLabel}
              </span>
            </>
          ) : null}
        </div>

        {/* Center: main call controls */}
        <div className="ms-dock mx-auto flex max-w-full items-center justify-center gap-1.5 rounded-full px-1.5 py-1.5 min-[380px]:gap-2 min-[380px]:px-2 sm:gap-3 sm:px-3 sm:py-2">
          <RoundButton
            icon={isMicEnabled ? Mic : MicOff}
            label={isMicEnabled ? 'Turn off microphone' : 'Turn on microphone'}
            onClick={onToggleMicrophone}
            pressed={!isMicEnabled}
            tone={isMicEnabled ? 'default' : 'off'}
          />
          <RoundButton
            icon={isCameraEnabled ? Video : VideoOff}
            label={isCameraEnabled ? 'Turn off camera' : 'Turn on camera'}
            onClick={onToggleCamera}
            pressed={!isCameraEnabled}
            tone={isCameraEnabled ? 'default' : 'off'}
          />
          <RoundButton
            className="hidden sm:block"
            icon={captionsEnabled ? Captions : CaptionsOff}
            isLoading={captionsRuntimeStatus === 'starting'}
            label={captionsEnabled ? 'Turn off captions' : 'Turn on captions'}
            onClick={onToggleCaptions}
            pressed={captionsEnabled}
            tone={captionsEnabled ? 'active' : 'default'}
          />
          <RoundButton
            icon={Hand}
            label={isHandRaised ? 'Lower hand' : 'Raise hand'}
            onClick={onToggleRaiseHand}
            pressed={isHandRaised}
            tone={isHandRaised ? 'active' : 'default'}
          />
          <ReactionPicker onSendReaction={onSendReaction} />
          <div className="hidden sm:block">{shareButton}</div>

          <div ref={menuRef} className="relative">
            <RoundButton
              badge={isModerator ? waitingCount : 0}
              icon={MoreVertical}
              label="More options"
              onClick={() => setIsMenuOpen((open) => !open)}
              pressed={isMenuOpen}
            />

            {isMenuOpen ? (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/60 md:hidden"
                  aria-hidden="true"
                  onClick={() => setIsMenuOpen(false)}
                />
                <div
                  role="menu"
                  className="fixed inset-x-0 bottom-0 z-50 max-h-[78dvh] overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0B1027] pb-[max(env(safe-area-inset-bottom),12px)] pt-2 text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] md:absolute md:inset-x-auto md:bottom-[calc(100%+12px)] md:left-1/2 md:max-h-[70vh] md:w-[300px] md:-translate-x-1/2 md:rounded-xl md:py-2"
                >
                  <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/20 md:hidden" />
                  <div className="flex items-center justify-between px-5 pb-2 md:hidden">
                    <p className="text-base font-medium text-white">Meeting options</p>
                    <button
                      type="button"
                      onClick={() => setIsMenuOpen(false)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/60 hover:bg-white/10"
                      aria-label="Close menu"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="sm:hidden">
                    <MenuItem
                      disabled={!isScreenShareSupported}
                      icon={MonitorUp}
                      isLoading={isScreenShareTransitioning}
                      label={isScreenSharing ? 'Stop presenting' : 'Share screen'}
                      onClick={runAndClose(() => onToggleScreenShare?.())}
                    />
                    <MenuItem
                      icon={captionsEnabled ? CaptionsOff : Captions}
                      isLoading={captionsRuntimeStatus === 'starting'}
                      label={captionsEnabled ? 'Turn off captions' : 'Turn on captions'}
                      onClick={runAndClose(onToggleCaptions)}
                    />
                  </div>
                  <MenuItem icon={Link2} label="Copy meeting link" onClick={runAndClose(onCopyInvite)} />
                  {LAYOUT_OPTIONS.map((option) => (
                    <MenuItem
                      key={option.id}
                      icon={option.icon}
                      label={layoutMode === option.id ? `${option.label} layout (current)` : `${option.label} layout`}
                      onClick={runAndClose(() => (onSelectLayout ? onSelectLayout(option.id) : onCycleLayout?.()))}
                    />
                  ))}
                  <div className="md:hidden">
                    <MenuItem
                      badge={unreadChatCount}
                      icon={MessageSquare}
                      label="Chat"
                      onClick={runAndClose(() => onTogglePanel('chat'))}
                    />
                    <MenuItem
                      icon={Users}
                      label={`People (${participantCount})`}
                      onClick={runAndClose(() => onTogglePanel('participants'))}
                    />
                  </div>
                  <MenuItem icon={Hand} label="Raised hands" onClick={runAndClose(() => onTogglePanel('hands'))} />
                  <MenuDivider />
                  <MenuItem
                    icon={Radio}
                    label={isRecording ? 'Stop my recording' : 'Record on this device'}
                    onClick={runAndClose(onToggleRecording)}
                  />
                  {hasRecordingReady && !isRecording ? (
                    <MenuItem icon={Download} label="Download my recording" onClick={runAndClose(onDownloadRecording)} />
                  ) : null}
                  {hasUploadedRecording ? (
                    <MenuItem
                      icon={Download}
                      label="Download room recording"
                      onClick={runAndClose(onDownloadUploadedRecording)}
                    />
                  ) : null}
                  <MenuItem
                    icon={FileText}
                    label="Transcript & summary"
                    onClick={runAndClose(() => onTogglePanel('transcript'))}
                  />
                  <MenuItem icon={ClipboardList} label="Meeting recap" onClick={runAndClose(onOpenRecap)} />

                  {isModerator ? (
                    <>
                      <MenuDivider />
                      <p className="px-5 pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-white/45">
                        Host controls
                      </p>
                      <MenuItem
                        badge={waitingCount}
                        icon={Users}
                        label="Waiting room"
                        onClick={runAndClose(() => onTogglePanel('queue'))}
                      />
                      <MenuItem
                        icon={ShieldCheck}
                        label="Meeting safety & permissions"
                        onClick={runAndClose(() => onTogglePanel('moderation'))}
                      />
                      <MenuItem
                        icon={Radio}
                        label={activeRoomRecording ? 'Stop room recording' : 'Start room recording'}
                        onClick={runAndClose(onToggleRoomRecording)}
                      />
                      <MenuItem icon={MicOff} label="Mute everyone" onClick={runAndClose(onMuteAllParticipants)} />
                      <MenuItem
                        icon={VideoOff}
                        label="Turn off everyone's camera"
                        onClick={runAndClose(onCameraOffAllParticipants)}
                      />
                    </>
                  ) : null}

                  <MenuDivider />
                  <MenuItem
                    icon={Activity}
                    label="Connection quality"
                    onClick={runAndClose(() => onTogglePanel('diagnostics'))}
                  />
                  <MenuItem icon={History} label="Meeting activity" onClick={runAndClose(() => onTogglePanel('history'))} />
                  <div className="hidden md:block">
                    <MenuItem icon={Keyboard} label="Keyboard shortcuts" onClick={runAndClose(onOpenShortcuts)} />
                  </div>
                  <div className="px-5 pb-2 pt-3 md:hidden">
                    <p className="flex items-center gap-2 text-sm text-white/55">
                      <Copy className="h-4 w-4" />
                      Meeting code: <span className="font-medium text-white">{roomId}</span>
                    </p>
                  </div>
                </div>
              </>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onLeaveMeeting}
            aria-label="Leave call"
            className="inline-flex h-11 w-14 min-[380px]:h-12 min-[380px]:w-16 items-center justify-center rounded-full bg-[#FF4D5E] text-white shadow-[0_0_28px_-6px_rgba(255,77,94,0.8)] transition-colors hover:bg-[#ff6473] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5484D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B1A] md:h-11 md:w-14 lg:h-12 lg:w-16"
            title="Leave call"
          >
            <PhoneOff className="h-5 w-5" />
          </button>
        </div>

        {/* Right: panels (tablet/desktop) */}
        <div className="hidden items-center justify-end gap-1 md:flex">
          <LayoutPicker layoutMode={layoutMode} onSelect={onSelectLayout ?? (() => onCycleLayout?.())} />
          <RoundButton
            badge={participantCount}
            icon={Users}
            label="People"
            onClick={() => onTogglePanel('participants')}
            pressed={isPanelOpen('participants')}
            tone={isPanelOpen('participants') ? 'active' : 'ghost'}
          />
          <RoundButton
            badge={isPanelOpen('chat') ? 0 : unreadChatCount}
            icon={MessageSquare}
            label="Chat with everyone"
            onClick={() => onTogglePanel('chat')}
            pressed={isPanelOpen('chat')}
            tone={isPanelOpen('chat') ? 'active' : 'ghost'}
          />
          {isModerator ? (
            <RoundButton
              badge={waitingCount}
              icon={ShieldCheck}
              label="Host controls"
              onClick={() => onTogglePanel(waitingCount > 0 ? 'queue' : 'moderation')}
              pressed={isPanelOpen('queue') || isPanelOpen('moderation')}
              tone={isPanelOpen('queue') || isPanelOpen('moderation') ? 'active' : 'ghost'}
            />
          ) : null}
        </div>
      </div>
    </footer>
  );
}

export default MeetingControlBar;
