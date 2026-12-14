import { memo, useCallback, useEffect, useRef } from 'react';
import { Hand, MicOff, MonitorUp, Pin, PinOff, Radio, Shield } from 'lucide-react';
import { createInitials } from '../utils/meetingRoom';
import { pickAvatarColor } from '../utils/avatarColor';


function setMediaElementStream(element, stream) {
  if (element && element.srcObject !== stream) {
    element.srcObject = stream;
  }
}

function areCaptionLinesEqual(previousLines = [], nextLines = []) {
  if (previousLines === nextLines) {
    return true;
  }

  if (previousLines.length !== nextLines.length) {
    return false;
  }

  return previousLines.every((previousLine, lineIndex) => {
    const nextLine = nextLines[lineIndex];
    return previousLine?.id === nextLine?.id && previousLine?.content === nextLine?.content;
  });
}

function areParticipantDisplayPropsEqual(previousParticipant, nextParticipant) {
  if (previousParticipant === nextParticipant) {
    return true;
  }

  if (!previousParticipant || !nextParticipant) {
    return false;
  }

  return (
    previousParticipant.userId === nextParticipant.userId &&
    previousParticipant.userName === nextParticipant.userName &&
    previousParticipant.isLocal === nextParticipant.isLocal &&
    previousParticipant.isHost === nextParticipant.isHost &&
    previousParticipant.audioEnabled === nextParticipant.audioEnabled &&
    previousParticipant.videoEnabled === nextParticipant.videoEnabled &&
    previousParticipant.handRaised === nextParticipant.handRaised &&
    previousParticipant.isPresenting === nextParticipant.isPresenting &&
    previousParticipant.mediaStream === nextParticipant.mediaStream &&
    previousParticipant.presentationStream === nextParticipant.presentationStream
  );
}

/**
 * One video tile. It always fills its parent box; the parent decides the size.
 * variant: 'grid' | 'stage' | 'strip' | 'pip'
 */
function ParticipantVideoCard({
  captionLines = [],
  isActiveSpeaker = false,
  isPinned = false,
  isPresenting = false,
  isRecordingLocal = false,
  isSpotlighted = false,
  localVideoRef = null,
  mediaOverrideStream = null,
  onPinParticipant = null,
  participant,
  showPinButton = false,
  variant = 'grid',
}) {
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const localOverrideVideoRef = useRef(null);
  const displayStream = mediaOverrideStream ?? participant.mediaStream ?? null;
  const hasLocalPresentationVideo =
    participant.isLocal &&
    Boolean(mediaOverrideStream) &&
    mediaOverrideStream.getVideoTracks().length > 0;
  const hasLocalVideo = participant.isLocal && !hasLocalPresentationVideo && participant.videoEnabled;
  const hasRemoteMedia = !participant.isLocal && Boolean(displayStream);
  const hasRemoteVideo =
    hasRemoteMedia &&
    (participant.videoEnabled || isPresenting) &&
    displayStream.getVideoTracks().length > 0;
  const isSmall = variant === 'strip' || variant === 'pip';
  const displayName = participant.isLocal ? 'You' : participant.userName;
  const latestCaptionText = captionLines[captionLines.length - 1]?.content?.trim() ?? '';
  const videoFitClassName = isPresenting ? 'object-contain bg-black' : 'object-cover';

  // The local <video> can remount when the layout changes (grid -> stage -> pip).
  // Carry the camera stream over from the previous element so self-view never goes blank.
  const attachLocalVideo = useCallback(
    (element) => {
      if (!localVideoRef || !element) {
        return;
      }

      const previousElement = localVideoRef.current;

      if (previousElement && previousElement !== element && previousElement.srcObject) {
        element.srcObject = previousElement.srcObject;
      } else if (!element.srcObject && participant.mediaStream) {
        element.srcObject = participant.mediaStream;
      }

      localVideoRef.current = element;
    },
    [localVideoRef, participant.mediaStream],
  );

  useEffect(() => {
    if (participant.isLocal) {
      if (hasLocalPresentationVideo && localOverrideVideoRef.current) {
        setMediaElementStream(localOverrideVideoRef.current, mediaOverrideStream);
      }

      return;
    }

    setMediaElementStream(remoteVideoRef.current, hasRemoteVideo ? displayStream : null);
    setMediaElementStream(remoteAudioRef.current, hasRemoteMedia ? displayStream : null);

    if (!displayStream) {
      return;
    }

    [remoteVideoRef.current, remoteAudioRef.current].filter(Boolean).forEach((element) => {
      const playResult = element.play?.();

      if (playResult && typeof playResult.catch === 'function') {
        playResult.catch(() => {
          // Autoplay can be blocked until the user interacts with the page.
        });
      }
    });
  }, [
    displayStream,
    hasLocalPresentationVideo,
    hasRemoteMedia,
    hasRemoteVideo,
    mediaOverrideStream,
    participant.isLocal,
  ]);

  const avatarSizeClassName =
    variant === 'pip' || variant === 'strip'
      ? 'h-12 w-12 text-lg'
      : 'h-20 w-20 text-3xl sm:h-24 sm:w-24 sm:text-4xl';

  return (
    <article
      className={`group relative isolate h-full w-full overflow-hidden bg-[#0B1027] text-white [transform:translateZ(0)] ${
        isSmall ? 'rounded-xl' : 'rounded-[20px]'
      } ${
        isActiveSpeaker
          ? 'shadow-[0_0_44px_-8px_rgba(46,230,240,0.65)]'
          : 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_24px_60px_-30px_rgba(0,0,0,0.8)]'
      }`}
      style={{ backgroundImage: `radial-gradient(circle at 50% 38%, ${pickAvatarColor(participant.userId)}38, transparent 68%)` }}
    >
      {hasLocalPresentationVideo ? (
        <video
          ref={localOverrideVideoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 h-full w-full bg-black object-contain will-change-transform"
        />
      ) : hasLocalVideo ? (
        <video
          ref={attachLocalVideo}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 h-full w-full -scale-x-100 object-cover will-change-transform"
        />
      ) : hasRemoteVideo ? (
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 h-full w-full will-change-transform ${videoFitClassName}`}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`flex items-center justify-center rounded-full font-medium text-white ${avatarSizeClassName} ${
              isActiveSpeaker ? 'animate-[pulse_1.6s_ease-in-out_infinite]' : ''
            }`}
            style={{
              backgroundImage: `linear-gradient(135deg, ${pickAvatarColor(participant.userId)}, ${pickAvatarColor(`${participant.userId}~`)})`,
              boxShadow: `0 0 50px -8px ${pickAvatarColor(participant.userId)}`,
            }}
          >
            {createInitials(participant.userName) || '?'}
          </div>
          {!participant.isLocal && (participant.videoEnabled || isPresenting) && !hasRemoteMedia ? (
            <p className="absolute bottom-10 left-0 right-0 text-center text-xs text-white/70">
              Connecting video…
            </p>
          ) : null}
        </div>
      )}

      {hasRemoteMedia ? <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" /> : null}

      {/* Everything drawn over the video lives in ONE always-present, GPU-promoted layer.
          Badges (hand raised, speaking, captions…) then paint inside it instead of adding new
          layers on top of the <video>, which made Chrome drop a frame and flash the camera. */}
      <div className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] [transform:translateZ(0)]">
      {isActiveSpeaker ? (
        // Drawn above the video so it is never hidden by the stream or clipped by a scroll container.
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2px_#2EE6F0,inset_0_0_32px_-8px_rgba(46,230,240,0.5)]"
        />
      ) : null}

      {/* Top-right: mic state */}
      {!participant.audioEnabled ? (
        <span
          className={`absolute right-2 top-2 inline-flex items-center justify-center rounded-full bg-black/55 ${
            isSmall ? 'h-6 w-6' : 'h-8 w-8'
          }`}
          aria-label="Microphone off"
        >
          <MicOff className={isSmall ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        </span>
      ) : isActiveSpeaker ? (
        <span
          className={`absolute right-2 top-2 inline-flex items-end justify-center gap-[3px] rounded-full bg-daylight px-2 ${
            isSmall ? 'h-6' : 'h-8'
          } pb-[7px]`}
          aria-label="Speaking"
        >
          <span className="h-2 w-[3px] animate-[pulse_0.9s_ease-in-out_infinite] rounded-full bg-void" />
          <span className="h-3.5 w-[3px] animate-[pulse_0.7s_ease-in-out_infinite] rounded-full bg-void" />
          <span className="h-2 w-[3px] animate-[pulse_1.1s_ease-in-out_infinite] rounded-full bg-void" />
        </span>
      ) : null}

      {/* Top-left: status chips */}
      {!isSmall ? (
        <div className="absolute left-2 top-2 flex max-w-[70%] flex-wrap gap-1.5">
          {participant.handRaised ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fbbc04] px-2.5 py-1 text-xs font-semibold text-[#080B1A]">
              <Hand className="h-3.5 w-3.5" />
              Hand raised
            </span>
          ) : null}
          {isPresenting ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium">
              <MonitorUp className="h-3.5 w-3.5" />
              Presenting
            </span>
          ) : null}
          {isRecordingLocal ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E5484D] px-2.5 py-1 text-xs font-medium">
              <Radio className="h-3.5 w-3.5" />
              REC
            </span>
          ) : null}
          {isSpotlighted ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium">
              <Pin className="h-3.5 w-3.5" />
              Spotlight
            </span>
          ) : null}
        </div>
      ) : participant.handRaised ? (
        <span className="absolute left-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#fbbc04] text-[#080B1A]">
          <Hand className="h-3.5 w-3.5" />
        </span>
      ) : null}

      {/* Pin button: shown on hover with a mouse, always shown on touch screens */}
      {showPinButton && onPinParticipant ? (
        <button
          type="button"
          onClick={() => onPinParticipant(participant.userId)}
          className={`pointer-events-auto absolute bottom-2 right-2 inline-flex items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition hover:bg-black/75 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100 ${
            isSmall ? 'h-8 w-8' : 'h-11 w-11'
          }`}
          aria-label={isPinned ? `Unpin ${displayName}` : `Pin ${displayName}`}
          title={isPinned ? 'Unpin' : 'Pin'}
        >
          {isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
        </button>
      ) : null}

      {/* Captions */}
      {latestCaptionText && !isSmall ? (
        <div className="pointer-events-none absolute bottom-10 left-1/2 w-full max-w-[88%] -translate-x-1/2 rounded-xl border border-white/10 bg-black/55 px-3.5 py-2 text-center text-sm leading-5 sm:max-w-[72%] sm:text-base">
          <p className="line-clamp-2 break-words">{latestCaptionText}</p>
        </div>
      ) : null}

      {/* Bottom: soft shade so the name pill reads over any video */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />
      {/* Bottom-left: name pill */}
      <div
        className={`pointer-events-none absolute flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-full border border-white/10 bg-black/55 text-white ${
          isSmall ? 'bottom-1.5 left-1.5 px-2 py-0.5 text-[11px]' : 'bottom-2.5 left-2.5 px-2.5 py-1 text-[13px]'
        }`}
      >
        {participant.isHost && !isSmall ? <Shield className="h-3.5 w-3.5 shrink-0 text-daylight" /> : null}
        {isPinned && !isSmall ? <Pin className="h-3.5 w-3.5 shrink-0 text-white/80" /> : null}
        <span className="truncate font-medium">
          {isPresenting && !participant.isLocal ? `${displayName} (presenting)` : displayName}
        </span>
      </div>
      </div>
    </article>
  );
}

function areParticipantVideoCardPropsEqual(previousProps, nextProps) {
  return (
    previousProps.isActiveSpeaker === nextProps.isActiveSpeaker &&
    previousProps.isPinned === nextProps.isPinned &&
    previousProps.isPresenting === nextProps.isPresenting &&
    previousProps.isRecordingLocal === nextProps.isRecordingLocal &&
    previousProps.isSpotlighted === nextProps.isSpotlighted &&
    previousProps.variant === nextProps.variant &&
    previousProps.showPinButton === nextProps.showPinButton &&
    previousProps.localVideoRef === nextProps.localVideoRef &&
    previousProps.mediaOverrideStream === nextProps.mediaOverrideStream &&
    areParticipantDisplayPropsEqual(previousProps.participant, nextProps.participant) &&
    areCaptionLinesEqual(previousProps.captionLines, nextProps.captionLines)
  );
}

export default memo(ParticipantVideoCard, areParticipantVideoCardPropsEqual);
