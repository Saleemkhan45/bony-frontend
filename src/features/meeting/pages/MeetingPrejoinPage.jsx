import { useEffect, useMemo, useState } from 'react';
import { Copy, RefreshCw, Settings2, Video } from 'lucide-react';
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
    <div className="min-h-[100dvh] bg-white text-[#202124]">
      <AppLoader
        description="Connecting live collaboration and restoring your room permissions before entry."
        isVisible={joinState.loading}
        title="Joining your meeting..."
      />

      <header className="flex h-16 items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2" aria-label="Bony home">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#6658f5] text-white">
            <Video className="h-5 w-5" />
          </span>
          <span className="text-[22px] font-semibold tracking-tight text-[#3c4043]">
            Bony <span className="font-normal text-[#5f6368]">Meet</span>
          </span>
        </a>
        <span className="hidden text-sm text-[#5f6368] sm:block">
          Meeting code: <span className="font-medium text-[#202124]">{prejoin.roomId}</span>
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
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#dadce0] px-4 text-sm font-medium text-[#3c4043] transition-colors hover:bg-[#f1f3f4]"
            >
              <Settings2 className="h-4 w-4" />
              Check audio & video
            </button>
            <button
              type="button"
              onClick={() => {
                void prejoin.refreshDevices();
              }}
              className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-[#6658f5] transition-colors hover:bg-[#f3f1ff]"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh devices
            </button>
          </div>

          {showDeviceSettings ? (
            <div className="mt-3 grid gap-4 rounded-2xl border border-[#dadce0] p-4 sm:grid-cols-2">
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
          <h1 className="text-[28px] font-normal leading-9 text-[#202124] sm:text-[32px]">Ready to join?</h1>
          <p className="mt-2 text-sm text-[#5f6368]">
            Meeting code <span className="font-medium text-[#202124]">{prejoin.roomId}</span>
          </p>

          <label className="mt-6 block w-full text-left">
            <span className="mb-1.5 block text-sm font-medium text-[#3c4043]">Your name</span>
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
              className={`h-14 w-full rounded-lg border bg-white px-4 text-base text-[#202124] outline-none transition placeholder:text-[#80868b] focus:border-[#6658f5] focus:ring-2 focus:ring-[#6658f5]/25 ${
                prejoin.formError ? 'border-[#d93025]' : 'border-[#dadce0]'
              }`}
            />
            {prejoin.formError ? <p className="mt-1.5 text-sm text-[#d93025]">{prejoin.formError}</p> : null}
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
            className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#6658f5] px-8 text-base font-medium text-white shadow-[0_1px_3px_rgba(60,64,67,0.3)] transition-colors hover:bg-[#5848ee] disabled:cursor-not-allowed disabled:bg-[#a59cf8] sm:w-auto sm:min-w-[200px]"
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
            className="mt-3 inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-[#6658f5] transition-colors hover:bg-[#f3f1ff]"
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
