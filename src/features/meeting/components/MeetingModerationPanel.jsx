import { Circle, DoorClosed, Hand, Lock, MessageSquare, MicOff, MonitorUp, ShieldCheck, Square, VideoOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import InlineSpinner from './InlineSpinner';

/** An accessible on/off switch with an icon, a title and one line of explanation. */
function SettingSwitch({ checked = false, description, icon: Icon, isUpdating = false, label, onChange, tone = 'default', disabled = false }) {
  const accent = tone === 'warning' ? 'bg-[#F59E0B]' : 'bg-daylight';
  return (
    <div
      className={`group flex items-center gap-3.5 rounded-2xl px-3.5 py-3 transition-colors hover:bg-white/[0.04] ${
        isUpdating ? 'loader-soft-pulse' : ''
      }`}
    >
      <span
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
          checked ? (tone === 'warning' ? 'bg-[#F59E0B]/15 text-[#FBBF24]' : 'bg-daylight/15 text-daylight') : 'bg-white/[0.06] text-white/50'
        }`}
        aria-hidden="true"
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-white">{label}</p>
        <p className="mt-0.5 text-[12.5px] leading-5 text-white/50">{description}</p>
      </div>
      {isUpdating ? <InlineSpinner size="xs" tone="light" /> : null}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={isUpdating || disabled}
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-daylight focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1027] disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? `${accent} shadow-[0_0_18px_-4px_rgba(46,230,240,0.7)]` : 'bg-white/15'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <h4 className="px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">{title}</h4>
      <div className="mt-2 divide-y divide-white/[0.06] overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.03]">
        {children}
      </div>
    </section>
  );
}

function QuickAction({ icon: Icon, label, onClick, disabled, isPending }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isPending}
      className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-2 py-3.5 text-center text-[12px] font-medium text-white/80 transition-[background-color,border-color,transform] hover:border-daylight/40 hover:bg-daylight/10 hover:text-white active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06]">
        {isPending ? <InlineSpinner size="xs" tone="light" /> : <Icon className="h-[18px] w-[18px]" />}
      </span>
      {label}
    </button>
  );
}

function MeetingModerationPanel({
  actionNames = {},
  currentRole,
  isActionPending = () => false,
  isRoomRecordingActive,
  onCameraOffAllParticipants,
  onLowerAllHands,
  onMuteAllParticipants,
  onStartRoomRecording,
  onStopRoomRecording,
  onUpdateRoomPermission,
  participantCount = 0,
  roomSettings,
}) {
  const canModerate = currentRole === 'host' || currentRole === 'cohost';
  const pending = (key) => isActionPending(actionNames.UPDATE_ROOM_PERMISSION, key);
  const roomRecordingPending = isRoomRecordingActive
    ? isActionPending(actionNames.STOP_ROOM_RECORDING)
    : isActionPending(actionNames.START_ROOM_RECORDING);
  // Switches move the moment they're tapped; the server's answer confirms (or undoes) them.
  const serverValues = {
    isLocked: Boolean(roomSettings?.isLocked),
    waitingRoomEnabled: Boolean(roomSettings?.waitingRoomEnabled),
    chatEnabled: roomSettings?.chatEnabled !== false,
    raiseHandEnabled: roomSettings?.raiseHandEnabled !== false,
    screenShareEnabled: roomSettings?.screenShareEnabled !== false,
  };
  const [optimistic, setOptimistic] = useState({});
  const revertTimersRef = useRef({});

  useEffect(() => {
    setOptimistic((current) => {
      const confirmed = Object.keys(current).filter((key) => serverValues[key] === current[key]);
      if (!confirmed.length) {
        return current;
      }
      const next = { ...current };
      confirmed.forEach((key) => {
        delete next[key];
        window.clearTimeout(revertTimersRef.current[key]);
      });
      return next;
    });
    // serverValues is derived from roomSettings
  }, [roomSettings]);

  useEffect(() => () => Object.values(revertTimersRef.current).forEach((id) => window.clearTimeout(id)), []);

  const valueOf = (key) => (key in optimistic ? optimistic[key] : serverValues[key]);
  const toggle = (key) => () => {
    const nextValue = !valueOf(key);
    setOptimistic((current) => ({ ...current, [key]: nextValue }));
    window.clearTimeout(revertTimersRef.current[key]);
    // If the server never confirms (offline, rejected), fall back to its value.
    revertTimersRef.current[key] = window.setTimeout(() => {
      setOptimistic((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
    }, 25000);
    void Promise.resolve(onUpdateRoomPermission?.({ [key]: nextValue })).then(
      (result) => {
        if (result === false) {
          setOptimistic((current) => {
            const next = { ...current };
            delete next[key];
            return next;
          });
        }
      },
      () =>
        setOptimistic((current) => {
          const next = { ...current };
          delete next[key];
          return next;
        }),
    );
  };
  const isLocked = valueOf('isLocked');
  const waitingRoomOn = valueOf('waitingRoomEnabled');
  const chatOn = valueOf('chatEnabled');
  const handsOn = valueOf('raiseHandEnabled');
  const screenShareOn = valueOf('screenShareEnabled');
  const othersInCall = Math.max(0, participantCount - 1);

  const status = isLocked
    ? { label: 'Room locked', detail: 'Nobody new can join', tone: 'text-[#FBBF24]', dot: 'bg-[#FBBF24]' }
    : waitingRoomOn
      ? { label: 'Guests wait to be let in', detail: 'You admit each person', tone: 'text-daylight', dot: 'bg-daylight' }
      : { label: 'Open room', detail: 'Anyone with the link joins straight away', tone: 'text-[#4ADE80]', dot: 'bg-[#4ADE80]' };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Room status hero */}
      <div className="relative overflow-hidden rounded-[22px] border border-white/[0.08] bg-[radial-gradient(120%_120%_at_0%_0%,rgba(79,107,255,0.25),transparent_55%),radial-gradient(90%_90%_at_100%_100%,rgba(46,230,240,0.14),transparent_60%)] p-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
            <ShieldCheck className="h-5 w-5 text-daylight" />
          </span>
          <div className="min-w-0">
            <p className={`flex items-center gap-2 text-[15px] font-semibold ${status.tone}`}>
              <span className={`h-2 w-2 rounded-full ${status.dot}`} aria-hidden="true" />
              {status.label}
            </p>
            <p className="mt-0.5 text-[12.5px] text-white/55">
              {status.detail} · {othersInCall === 1 ? '1 other person' : `${othersInCall} other people`} in the call
            </p>
          </div>
        </div>
        {isRoomRecordingActive ? (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FF4D5E]/15 px-2.5 py-1 text-[11px] font-semibold text-[#FF8A93]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF4D5E]" /> Recording for everyone
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex-1 space-y-5 overflow-y-auto pb-2 pr-1">
        {canModerate ? (
          <section>
            <h4 className="px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Quick actions</h4>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <QuickAction
                icon={MicOff}
                label="Mute all"
                onClick={() => void onMuteAllParticipants?.()}
                disabled={othersInCall === 0}
                isPending={isActionPending(actionNames.MUTE_ALL)}
              />
              <QuickAction
                icon={VideoOff}
                label="Cameras off"
                onClick={() => void onCameraOffAllParticipants?.()}
                disabled={othersInCall === 0}
                isPending={isActionPending(actionNames.CAMERA_OFF_ALL)}
              />
              <QuickAction
                icon={Hand}
                label="Lower hands"
                onClick={() => void onLowerAllHands?.()}
                disabled={othersInCall === 0}
                isPending={isActionPending(actionNames.LOWER_ALL_HANDS)}
              />
            </div>
          </section>
        ) : null}

        <Section title="Who can join">
          <SettingSwitch
            checked={isLocked}
            description="Nobody new can join, even with the link."
            icon={Lock}
            isUpdating={pending('isLocked')}
            label="Lock the room"
            onChange={toggle('isLocked')}
            tone="warning"
          />
          <SettingSwitch
            checked={waitingRoomOn}
            description="New guests wait until a host lets them in."
            icon={DoorClosed}
            isUpdating={pending('waitingRoomEnabled')}
            label="Waiting room"
            onChange={toggle('waitingRoomEnabled')}
          />
        </Section>

        <Section title="What everyone can do">
          <SettingSwitch
            checked={chatOn}
            description="Send messages in the call chat."
            icon={MessageSquare}
            isUpdating={pending('chatEnabled')}
            label="Chat"
            onChange={toggle('chatEnabled')}
          />
          <SettingSwitch
            checked={handsOn}
            description="Raise a hand to ask to speak."
            icon={Hand}
            isUpdating={pending('raiseHandEnabled')}
            label="Raise hand"
            onChange={toggle('raiseHandEnabled')}
          />
          <SettingSwitch
            checked={screenShareOn}
            description="Share their screen with the call."
            icon={MonitorUp}
            isUpdating={pending('screenShareEnabled')}
            label="Screen sharing"
            onChange={toggle('screenShareEnabled')}
          />
        </Section>

        {canModerate ? (
          <Section title="Recording">
            <div className="flex items-center gap-3.5 px-3.5 py-3.5">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isRoomRecordingActive ? 'bg-[#FF4D5E]/15 text-[#FF8A93]' : 'bg-white/[0.06] text-white/50'
                }`}
                aria-hidden="true"
              >
                <Circle className={`h-[18px] w-[18px] ${isRoomRecordingActive ? 'fill-current' : ''}`} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-white">Record for everyone</p>
                <p className="mt-0.5 text-[12.5px] leading-5 text-white/50">
                  Everyone sees that the call is being recorded.
                </p>
              </div>
              <button
                type="button"
                disabled={roomRecordingPending}
                onClick={() => {
                  void (isRoomRecordingActive ? onStopRoomRecording?.() : onStartRoomRecording?.());
                }}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  isRoomRecordingActive
                    ? 'bg-[#FF4D5E] text-white shadow-[0_0_20px_-6px_rgba(255,77,94,0.8)] hover:bg-[#ff6473]'
                    : 'border border-white/15 bg-white/[0.06] text-white hover:border-[#FF4D5E]/50 hover:bg-[#FF4D5E]/15'
                }`}
              >
                {roomRecordingPending ? (
                  <InlineSpinner size="xs" tone="light" />
                ) : isRoomRecordingActive ? (
                  <>
                    <Square className="h-3 w-3 fill-current" /> Stop
                  </>
                ) : (
                  <>
                    <Circle className="h-3 w-3 fill-[#FF4D5E] text-[#FF4D5E]" /> Start
                  </>
                )}
              </button>
            </div>
          </Section>
        ) : null}
      </div>
    </div>
  );
}

export default MeetingModerationPanel;
