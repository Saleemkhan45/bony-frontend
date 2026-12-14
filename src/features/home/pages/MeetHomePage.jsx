import { useEffect, useMemo, useState } from 'react';
import {
  Captions,
  Copy,
  Hand,
  Link2,
  MessageSquare,
  Moon,
  MonitorUp,
  ShieldCheck,
  Smartphone,
  Sun,
  Video,
  X,
} from 'lucide-react';
import BrandMark from '@/shared/ui/BrandMark';
import { buildMeetingPrejoinPath, extractRoomIdFromInput } from '@/shared/utils/roomId';

const MEETING_ID_PATTERN = /^[A-F0-9]{8}$/;

const WORLD_CITIES = [
  { city: 'London', timeZone: 'Europe/London' },
  { city: 'New York', timeZone: 'America/New_York' },
  { city: 'Dubai', timeZone: 'Asia/Dubai' },
  { city: 'Singapore', timeZone: 'Asia/Singapore' },
  { city: 'Sydney', timeZone: 'Australia/Sydney' },
];

const STEPS = [
  { title: 'Start a meeting', text: 'One click creates a private room. No sign-up, no download.' },
  { title: 'Send the link', text: 'Share it on WhatsApp, email or anywhere. The link is the invitation.' },
  { title: 'Talk face to face', text: 'People join from a phone or laptop in their own time zone.' },
];

const FEATURES = [
  { icon: Smartphone, title: 'Works on any phone', text: 'Large buttons and layouts made for one-handed use.' },
  { icon: MonitorUp, title: 'Share your screen', text: 'Walk a client through a design, a document or a website.' },
  { icon: Captions, title: 'Live captions', text: 'Follow along in noisy places, then keep the transcript.' },
  { icon: MessageSquare, title: 'Chat during the call', text: 'Drop links and notes without interrupting anyone.' },
  { icon: Hand, title: 'Raise your hand', text: 'Ask to speak politely in larger meetings.' },
  { icon: ShieldCheck, title: 'You decide who joins', text: 'Waiting room, mute everyone and per-person permissions.' },
];

function getLocalTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function cityFromTimeZone(timeZone) {
  const lastPart = String(timeZone).split('/').pop() ?? '';
  return lastPart.replace(/_/g, ' ') || 'Your city';
}

// Minutes the zone is ahead of UTC at the given moment.
function getZoneOffsetMinutes(timeZone, date) {
  try {
    const zoned = new Date(date.toLocaleString('en-US', { timeZone }));
    const utc = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
    return Math.round((zoned - utc) / 60000);
  } catch {
    return 0;
  }
}

function describeDifference(minutes) {
  if (minutes === 0) {
    return 'Same time as you';
  }

  const hours = Math.abs(minutes) / 60;
  const label = Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
  return minutes > 0 ? `${label} ahead` : `${label} behind`;
}

function useNow(intervalMs = 15000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(intervalId);
  }, [intervalMs]);

  return now;
}

function buildInviteLink(roomId) {
  return typeof window === 'undefined' ? '' : `${window.location.origin}${buildMeetingPrejoinPath(roomId)}`;
}

function WorldClockPanel() {
  const now = useNow();
  const localTimeZone = useMemo(getLocalTimeZone, []);

  const rows = useMemo(() => {
    const localOffset = getZoneOffsetMinutes(localTimeZone, now);
    const others = WORLD_CITIES.filter((entry) => entry.timeZone !== localTimeZone);
    const zones = [{ city: cityFromTimeZone(localTimeZone), timeZone: localTimeZone, isYou: true }, ...others.slice(0, 5)];

    return zones.map((zone) => {
      const hour = Number(
        new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: zone.timeZone }).format(now),
      );
      const offset = getZoneOffsetMinutes(zone.timeZone, now);

      return {
        ...zone,
        isDay: hour >= 7 && hour < 19,
        isWorkingHours: hour >= 9 && hour < 18,
        time: new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit', timeZone: zone.timeZone }).format(now),
        difference: zone.isYou ? 'You' : describeDifference(offset - localOffset),
      };
    });
  }, [localTimeZone, now]);

  return (
    <section
      aria-label="Current time around the world"
      className="rounded-[28px] bg-midnight p-5 text-white shadow-[0_30px_60px_-30px_rgba(21,23,47,0.65)] sm:p-7"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Right now, around the world</h2>
        <span className="flex items-center gap-1.5 text-xs text-white/60">
          <span className="h-1.5 w-1.5 rounded-full bg-daylight" aria-hidden="true" />
          Live
        </span>
      </div>

      <ul className="mt-5 divide-y divide-white/10">
        {rows.map((row) => (
          <li key={row.timeZone} className="flex items-center gap-3 py-3 sm:gap-4">
            <span
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                row.isDay ? 'bg-daylight/15 text-daylight' : 'bg-white/[0.08] text-[#B9B4FF]'
              }`}
              aria-hidden="true"
            >
              {row.isDay ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium">{row.city}</p>
              <p className={`text-[13px] ${row.isYou ? 'text-daylight' : 'text-white/55'}`}>
                {row.difference}
                {!row.isYou && row.isWorkingHours ? ', working hours' : ''}
              </p>
            </div>
            <p
              className={`font-display text-[26px] font-semibold tabular-nums tracking-[-0.03em] sm:text-[30px] ${
                row.isDay ? 'text-white' : 'text-white/70'
              }`}
            >
              {row.time}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function JoinByCodeForm({ onJoin }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const roomId = extractRoomIdFromInput(value);

    if (!MEETING_ID_PATTERN.test(roomId)) {
      setError('That code doesn’t look right. Codes have 8 letters and numbers, like E76E02C1, or paste the full invite link.');
      return;
    }

    setError('');
    onJoin(roomId);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 max-w-[30rem]">
      <label htmlFor="join-code" className="text-sm font-medium text-[#2C3052]">
        Got a meeting code or link?
      </label>
      <div className="mt-2 flex items-stretch gap-2">
        <input
          id="join-code"
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) {
              setError('');
            }
          }}
          placeholder="E76E02C1 or invite link"
          autoComplete="off"
          spellCheck="false"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'join-code-error' : undefined}
          className={`h-12 min-w-0 flex-1 rounded-2xl border bg-white px-4 text-base text-midnight outline-none transition placeholder:text-[#9A9FB8] focus:border-violet focus:ring-2 focus:ring-violet/25 ${
            error ? 'border-[#E5484D]' : 'border-[#D9DCEA]'
          }`}
        />
        <button
          type="submit"
          disabled={!value.trim()}
          className="h-12 shrink-0 rounded-2xl bg-midnight px-5 text-[15px] font-semibold text-white transition-colors hover:bg-dusk focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 disabled:bg-[#C9CCDB]"
        >
          Join
        </button>
      </div>
      {error ? (
        <p id="join-code-error" className="mt-2 text-sm text-[#C9373C]">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function MeetingLinkDialog({ roomId, onClose, onJoinNow }) {
  const [copied, setCopied] = useState(false);
  const inviteLink = buildInviteLink(roomId);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-midnight/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meeting-link-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[460px] rounded-t-[28px] bg-white p-6 shadow-[0_30px_60px_-20px_rgba(21,23,47,0.45)] sm:rounded-[28px] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="meeting-link-title" className="font-display text-2xl font-semibold tracking-[-0.02em] text-midnight">
            Your meeting link is ready
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5A5F7D] hover:bg-haze"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-2 text-[15px] leading-6 text-[#5A5F7D]">
          Send it to the people you&apos;re meeting. Anyone with the link can ask to join, now or later.
        </p>
        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-haze py-1.5 pl-4 pr-1.5">
          <p className="min-w-0 flex-1 truncate text-[15px] text-midnight">{inviteLink}</p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-midnight shadow-[0_1px_2px_rgba(21,23,47,0.12)] hover:bg-[#F7F8FC]"
          >
            <Copy className="h-4 w-4" />
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-2xl px-5 text-[15px] font-semibold text-[#2C3052] hover:bg-haze"
          >
            Done
          </button>
          <button
            type="button"
            onClick={onJoinNow}
            className="h-12 rounded-2xl bg-violet px-6 text-[15px] font-semibold text-white hover:bg-violet-deep"
          >
            Join the meeting now
          </button>
        </div>
      </div>
    </div>
  );
}

function MeetHomePage({ isStartingMeeting = false, onCreateRoom, onJoinRoom }) {
  const [laterRoomId, setLaterRoomId] = useState('');
  const [pendingAction, setPendingAction] = useState('');

  async function runCreate(action) {
    setPendingAction(action);
    const roomId = await onCreateRoom();
    setPendingAction('');

    if (!roomId) {
      return;
    }

    if (action === 'later') {
      setLaterRoomId(roomId);
    } else {
      onJoinRoom(roomId);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-haze text-midnight">
      <header className="mx-auto flex h-[72px] w-full max-w-[1180px] items-center justify-between px-5 sm:px-8">
        <BrandMark />
        <a
          href="#how-it-works"
          className="rounded-full px-4 py-2.5 text-sm font-medium text-[#2C3052] hover:bg-white"
        >
          How it works
        </a>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-[1180px] items-center gap-10 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-24 lg:pt-12">
          <div>
            <h1 className="max-w-[13ch] font-display text-[44px] font-bold leading-[0.98] tracking-[-0.045em] text-midnight sm:text-[64px] lg:text-[76px]">
              Meet anyone, in any time zone.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-8 text-[#4A4F6E]">
              Start a video call in your browser and send the link. Clients and teammates join from their phone or
              laptop, wherever they are.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={isStartingMeeting}
                onClick={() => runCreate('now')}
                className="inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-violet px-7 text-base font-semibold text-white shadow-[0_14px_30px_-14px_rgba(91,75,245,0.8)] transition-colors hover:bg-violet-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
              >
                {pendingAction === 'now' ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <Video className="h-5 w-5" />
                )}
                Start a meeting
              </button>
              <button
                type="button"
                disabled={isStartingMeeting}
                onClick={() => runCreate('later')}
                className="inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl border border-[#D9DCEA] bg-white px-6 text-base font-semibold text-midnight transition-colors hover:border-[#C4C8DC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
              >
                {pendingAction === 'later' ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-violet/30 border-t-violet" />
                ) : (
                  <Link2 className="h-5 w-5 text-violet" />
                )}
                Get a link for later
              </button>
            </div>

            <JoinByCodeForm onJoin={onJoinRoom} />
          </div>

          <WorldClockPanel />
        </section>

        <section id="how-it-works" className="scroll-mt-6 bg-white px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1180px]">
            <h2 className="max-w-[18ch] font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[48px]">
              From hello to face to face in three steps
            </h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((step, index) => (
                <li key={step.title} className="border-t-2 border-midnight pt-5">
                  <span className="font-display text-[56px] font-bold leading-none tracking-[-0.05em] text-violet">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 max-w-[28ch] text-[15px] leading-7 text-[#5A5F7D]">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="max-w-[14ch] font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[48px]">
                Built for calls with clients
              </h2>
              <p className="mt-5 max-w-[28rem] text-[17px] leading-8 text-[#4A4F6E]">
                Everything you need to present, discuss and decide, without asking anyone to install an app.
              </p>
            </div>
            <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-soft text-violet">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-[17px] font-semibold">{title}</h3>
                    <p className="mt-1 text-[15px] leading-6 text-[#5A5F7D]">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="bg-midnight px-5 py-10 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <BrandMark tone="light" />
          <p className="text-sm text-white/60">Video calls that work across borders. © {new Date().getFullYear()} Bony</p>
        </div>
      </footer>

      {laterRoomId ? (
        <MeetingLinkDialog
          roomId={laterRoomId}
          onClose={() => setLaterRoomId('')}
          onJoinNow={() => {
            const roomId = laterRoomId;
            setLaterRoomId('');
            onJoinRoom(roomId);
          }}
        />
      ) : null}
    </div>
  );
}

export default MeetHomePage;
