import { useEffect, useMemo, useState } from 'react';
import BrandMark from '@/shared/ui/BrandMark';
import { Copy, RefreshCw, Settings2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import AppLoader from '../components/AppLoader';
import InlineSpinner from '../components/InlineSpinner';
import PermissionGate from '../components/PermissionGate';
import DeviceSelectorRow from '../components/DeviceSelectorRow';
import PrejoinMediaPreview from '../components/PrejoinMediaPreview';
import useMeetingPrejoin from '../hooks/useMeetingPrejoin';
import { ensureMeetingAuthSession } from '../services/authApi';
import { joinMeetingRoom } from '../services/roomApi';
import '../styles/meetingLoaders.css';
import { prefetchIceServers } from '../services/webrtcMesh';
import {
  buildInviteUrl,
  buildMeetingRoomPath,
  buildMeetingWaitingPath,
  getOrCreateMeetingProfile,
} from '../utils/meetingRoom';

function MeetingPrejoinPage() {
  useEffect(() => {
    void prefetchIceServers();
  }, []);

  const navigate = useNavigate();
  const { roomId = '' } = useParams();
  const prejoin = useMeetingPrejoin(roomId);
  const [joinState, setJoinState] = useState({
    error: '',
    loading: false,
  });
  const previewNeedsRecovery =
    prejoin.previewStatus === 'blocked' ||
    prejoin.previewStatus === 'unsupported' ||
    prejoin.previewStatus === 'error';
  const previewDescription = useMemo(() => {
    if (!prejoin.previewError) {
      return '';
    }

    if (prejoin.previewStatus === 'blocked') {
      return `${prejoin.previewError} You can still enter the room and try device access again later.`;
    }

    if (prejoin.previewStatus === 'unsupported') {
      return `${prejoin.previewError} Joining still works for room history and signaling.`;
    }

    return `${prejoin.previewError} You can still join and adjust devices after entering the room.`;
  }, [prejoin.previewError, prejoin.previewStatus]);

  async function goToMeetingRoom(preferences) {
    if (!preferences?.success) {
      return;
    }

    setJoinState({
      error: '',
      loading: true,
    });

    try {
      await ensureMeetingAuthSession(getOrCreateMeetingProfile());
      const joinPayload = await joinMeetingRoom(prejoin.roomId);
      navigate(
        joinPayload.admissionStatus === 'waiting'
          ? buildMeetingWaitingPath(prejoin.roomId)
          : buildMeetingRoomPath(prejoin.roomId),
      );
    } catch (error) {
      setJoinState({
        error: error.message || 'Unable to join this meeting right now.',
        loading: false,
      });
    }
  }

  async function handleJoinNow() {
    await goToMeetingRoom(prejoin.prepareJoin());
  }

  const [showDeviceSettings, setShowDeviceSettings] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const inviteLink = buildInviteUrl(prejoin.roomId);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setLinkCopied(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-haze dark:bg-ink text-[#15172F] dark:text-white">
      <AppLoader
        description="Connecting live collaboration and restoring your room permissions before entry."
        isVisible={joinState.loading}
        title="Joining your meeting..."
      />

      <header className="flex h-16 items-center justify-between px-4 sm:px-6">
        <BrandMark />
        <span className="hidden text-sm text-[#5A5F7D] dark:text-[#A9AECB] sm:block">
          Meeting code: <span className="font-medium text-[#15172F] dark:text-white">{prejoin.roomId}</span>
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-6 px-4 pb-10 pt-2 sm:px-6 lg:flex-row lg:items-center lg:gap-14 lg:pt-10">
        <div className="w-full lg:flex-[1.45]">
          <PrejoinMediaPreview
            audioEnabled={prejoin.audioEnabled}
            audioLevel={prejoin.audioLevel}
            displayName={prejoin.displayName}
            hasVideoTrack={prejoin.previewHasVideoTrack}
            onToggleAudio={() => prejoin.setAudioEnabled((currentValue) => !currentValue)}
            onToggleVideo={() => prejoin.setVideoEnabled((currentValue) => !currentValue)}
            previewError={prejoin.previewError}
            previewStatus={prejoin.previewStatus}
            previewVideoRef={prejoin.previewVideoRef}
            videoEnabled={prejoin.videoEnabled}
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDeviceSettings((open) => !open)}
              aria-expanded={showDeviceSettings}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D9DCEA] dark:border-white/10 px-4 text-sm font-medium text-[#262A4D] dark:text-[#D5D8EA] transition-colors hover:bg-[#EEF0F7] dark:hover:bg-white/10"
            >
              <Settings2 className="h-4 w-4" />
              Check audio & video
            </button>
            <button
              type="button"
              onClick={() => {
                void prejoin.refreshDevices();
              }}
              className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-[#5B4BF5] dark:text-[#A9A0FA] transition-colors hover:bg-[#ECE9FF] dark:hover:bg-[#5B4BF5]/20"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh devices
            </button>
          </div>

          {showDeviceSettings ? (
            <div className="mt-3 grid gap-4 rounded-2xl border border-[#D9DCEA] dark:border-white/10 p-4 sm:grid-cols-2">
              <DeviceSelectorRow
                label="Microphone"
                value={prejoin.selectedMicrophoneId}
                onChange={prejoin.setSelectedMicrophoneId}
                options={prejoin.devices.audioInputs}
                helperText={prejoin.devices.audioInputs.length === 0 ? 'No microphone found yet.' : ''}
              />
              <DeviceSelectorRow
                label="Camera"
                value={prejoin.selectedCameraId}
                onChange={prejoin.setSelectedCameraId}
                options={prejoin.devices.videoInputs}
                helperText={prejoin.devices.videoInputs.length === 0 ? 'No camera found. You can join with audio only.' : ''}
              />
            </div>
          ) : null}
        </div>

        <div className="flex w-full max-w-[440px] flex-col items-center text-center lg:flex-1">
          <h1 className="text-[34px] font-display font-bold tracking-[-0.035em] leading-[1.05] text-[#15172F] dark:text-white sm:text-[44px]">Ready to join?</h1>
          <p className="mt-2 text-sm text-[#5A5F7D] dark:text-[#A9AECB]">
            Meeting code <span className="font-medium text-[#15172F] dark:text-white">{prejoin.roomId}</span>
          </p>

          <label className="mt-6 block w-full text-left">
            <span className="mb-1.5 block text-sm font-medium text-[#262A4D] dark:text-[#D5D8EA]">Your name</span>
            <input
              type="text"
              value={prejoin.displayName}
              onChange={(event) => prejoin.updateDisplayName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !joinState.loading) {
                  void handleJoinNow();
                }
              }}
              placeholder="What's your name?"
              autoComplete="name"
              className={`h-14 w-full rounded-2xl border bg-white dark:bg-[#1B1E3A] px-4 text-base text-[#15172F] dark:text-white outline-none transition placeholder:text-[#9A9FB8] focus:border-[#5B4BF5] focus:ring-2 focus:ring-[#5B4BF5]/25 ${
                prejoin.formError ? 'border-[#E5484D]' : 'border-[#D9DCEA] dark:border-white/10'
              }`}
            />
            {prejoin.formError ? <p className="mt-1.5 text-sm text-[#E5484D]">{prejoin.formError}</p> : null}
          </label>

          {previewNeedsRecovery ? (
            <div className="mt-4 w-full text-left">
              <PermissionGate
                title={
                  prejoin.previewStatus === 'blocked'
                    ? 'Allow camera and microphone'
                    : prejoin.previewStatus === 'unsupported'
                      ? 'Preview unavailable in this browser'
                      : 'Device preview needs attention'
                }
                description={previewDescription}
                tone={prejoin.previewStatus === 'unsupported' ? 'error' : 'warning'}
              />
            </div>
          ) : null}

          {joinState.error ? (
            <div className="mt-4 w-full text-left">
              <PermissionGate title="Unable to join the meeting" description={joinState.error} tone="error" />
            </div>
          ) : null}

          <button
            type="button"
            disabled={joinState.loading}
            onClick={handleJoinNow}
            className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#5B4BF5] px-8 text-base font-medium text-white shadow-[0_1px_3px_rgba(60,64,67,0.3)] transition-colors hover:bg-[#4A3AE8] disabled:cursor-not-allowed disabled:bg-[#A9A0FA] sm:w-auto sm:min-w-[200px]"
          >
            {joinState.loading ? (
              <>
                <InlineSpinner size="xs" tone="light" />
                Joining…
              </>
            ) : (
              'Join now'
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="mt-3 inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-[#5B4BF5] dark:text-[#A9A0FA] transition-colors hover:bg-[#ECE9FF] dark:hover:bg-[#5B4BF5]/20"
          >
            <Copy className="h-4 w-4" />
            {linkCopied ? 'Link copied!' : 'Copy invite link'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default MeetingPrejoinPage;
