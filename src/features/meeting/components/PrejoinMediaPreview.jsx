import { Mic, MicOff, Video, VideoOff } from 'lucide-react';
import { createInitials } from '../utils/meetingRoom';

function PreviewToggle({ enabled, label, offIcon: OffIcon, onIcon: OnIcon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={!enabled}
      title={label}
      className={`inline-flex h-14 w-14 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
        enabled
          ? 'border-white/80 bg-transparent text-white hover:bg-white/15'
          : 'border-transparent bg-[#E5484D] text-white hover:bg-[#CF3A3F]'
      }`}
    >
      {enabled ? <OnIcon className="h-6 w-6" /> : <OffIcon className="h-6 w-6" />}
    </button>
  );
}

function PrejoinMediaPreview({
  audioEnabled,
  audioLevel = 0,
  displayName,
  hasVideoTrack = false,
  onToggleAudio,
  onToggleVideo,
  previewError,
  previewStatus,
  previewVideoRef,
  videoEnabled,
}) {
  const showVideoPreview = videoEnabled && previewStatus === 'ready' && hasVideoTrack;
  const isPreviewLoading = videoEnabled && previewStatus === 'loading';
  const statusMessage = !videoEnabled
    ? 'Camera is off'
    : isPreviewLoading
      ? 'Camera is starting'
      : previewStatus === 'ready' && !hasVideoTrack
        ? 'No camera found'
        : previewStatus === 'blocked'
          ? 'Camera access is blocked'
          : previewStatus === 'unsupported'
            ? 'Camera preview is not supported in this browser'
            : previewError || '';

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] bg-[#080B1A] shadow-[0_2px_12px_rgba(60,64,67,0.25)] sm:aspect-video">
      {showVideoPreview ? (
        <video
          ref={previewVideoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 h-full w-full -scale-x-100 object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white">
          {isPreviewLoading ? (
            <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-white/20 border-t-white" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[linear-gradient(135deg,#4F6BFF,#2EE6F0)] text-3xl font-medium shadow-[0_0_60px_-10px_rgba(46,230,240,0.8)] sm:h-28 sm:w-28 sm:text-4xl">
              {createInitials(displayName || 'You') || 'Y'}
            </div>
          )}
          {statusMessage ? <p className="px-6 text-center text-base text-white/90 sm:text-lg">{statusMessage}</p> : null}
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 to-transparent" />
      <p className="absolute left-4 top-3 max-w-[70%] truncate text-sm font-medium text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">
        {displayName || 'You'}
      </p>

      {/* Live mic level, like Meet's three dots */}
      {audioEnabled ? (
        <span className="absolute right-4 top-3 inline-flex h-8 w-8 items-center justify-center gap-[3px] rounded-full bg-[#4F6BFF]">
          {[0.15, 0.35, 0.15].map((threshold, index) => (
            <span
              key={index}
              className="w-[4px] rounded-full bg-white transition-all duration-100"
              style={{ height: `${4 + Math.min(1, Math.max(0, audioLevel - threshold) * 2.2) * (index === 1 ? 12 : 8)}px` }}
            />
          ))}
        </span>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent" />
      <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-4">
        <PreviewToggle
          enabled={audioEnabled}
          label={audioEnabled ? 'Turn off microphone' : 'Turn on microphone'}
          offIcon={MicOff}
          onClick={onToggleAudio}
          onIcon={Mic}
        />
        <PreviewToggle
          enabled={videoEnabled}
          label={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
          offIcon={VideoOff}
          onClick={onToggleVideo}
          onIcon={Video}
        />
      </div>
    </div>
  );
}

export default PrejoinMediaPreview;
