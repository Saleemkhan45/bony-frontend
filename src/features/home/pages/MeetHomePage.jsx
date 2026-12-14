import { useEffect, useRef, useState } from 'react';
import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Copy,
  Globe2,
  Keyboard,
  Link2,
  MessageSquare,
  MonitorUp,
  Plus,
  ShieldCheck,
  Smartphone,
  Video,
  X,
} from 'lucide-react';
import {
  mirrorflyVideoCalling,
  whyChooseUsCallCollageUpscaled,
  workflowCallCentreVideoCallWithCustomers,
} from '@/assets/images';
import { buildMeetingPrejoinPath, extractRoomIdFromInput } from '@/shared/utils/roomId';

const MEETING_ID_PATTERN = /^[A-F0-9]{8}$/;

const SLIDES = [
  {
    image: workflowCallCentreVideoCallWithCustomers,
    title: 'Get a link you can share',
    text: 'Click New meeting to get a link you can send to people you want to meet with.',
  },
  {
    image: whyChooseUsCallCollageUpscaled,
    title: 'See everyone together',
    text: 'The video grid adjusts itself so everyone fits on screen, on a phone or a laptop.',
  },
  {
    image: mirrorflyVideoCalling,
    title: 'Meet from anywhere in the world',
    text: 'Calls work across countries and networks, right in the browser. No app to install.',
  },
];

const FEATURES = [
  { icon: Globe2, title: 'Join from anywhere', text: 'Works in any modern browser. Share a link and people join in one click.' },
  { icon: Smartphone, title: 'Made for phones', text: 'Big, touch-friendly buttons and layouts that fit small screens.' },
  { icon: MonitorUp, title: 'Share your screen', text: 'Present slides, documents or a browser tab to everyone in the call.' },
  { icon: Captions, title: 'Captions & recording', text: 'Live captions, transcripts and recordings you can download later.' },
  { icon: MessageSquare, title: 'Chat & raise hand', text: 'Send messages and raise your hand without interrupting the speaker.' },
  { icon: ShieldCheck, title: 'Host controls', text: 'Waiting room, mute everyone and permissions keep meetings on track.' },
];

function useClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(intervalId);
  }, []);

  return now;
}

function buildInviteLink(roomId) {
  return typeof window === 'undefined' ? '' : `${window.location.origin}${buildMeetingPrejoinPath(roomId)}`;
}

function HomeHeader() {
  const now = useClock();
  const timeLabel = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateLabel = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <header className="flex h-16 items-center justify-between px-4 sm:px-6">
      <a href="/" className="flex items-center gap-2" aria-label="Bony home">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#6658f5] text-white">
          <Video className="h-5 w-5" />
        </span>
        <span className="text-[22px] font-semibold tracking-tight text-[#3c4043]">
          Bony <span className="font-normal text-[#5f6368]">Meet</span>
        </span>
      </a>
      <p className="hidden text-[15px] text-[#5f6368] sm:block">
        {timeLabel} • {dateLabel}
      </p>
    </header>
  );
}

function NewMeetingMenu({ isBusy, onCreateForLater, onStartInstant }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative w-full sm:w-auto">
      <button
        type="button"
        disabled={isBusy}
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#6658f5] px-5 text-[15px] font-medium text-white shadow-[0_1px_3px_rgba(60,64,67,0.3)] transition-colors hover:bg-[#5848ee] disabled:cursor-wait disabled:bg-[#a59cf8] sm:w-auto"
      >
        {isBusy ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          <Video className="h-5 w-5" />
        )}
        {isBusy ? 'Creating…' : 'New meeting'}
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute left-0 top-[calc(100%+6px)] z-30 w-full min-w-[280px] overflow-hidden rounded-lg bg-white py-2 shadow-[0_4px_16px_rgba(60,64,67,0.28)] sm:w-auto"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onCreateForLater();
            }}
            className="flex min-h-[48px] w-full items-center gap-4 px-4 text-left text-[15px] text-[#3c4043] hover:bg-[#f1f3f4]"
          >
            <Link2 className="h-5 w-5 text-[#5f6368]" />
            Create a meeting for later
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onStartInstant();
            }}
            className="flex min-h-[48px] w-full items-center gap-4 px-4 text-left text-[15px] text-[#3c4043] hover:bg-[#f1f3f4]"
          >
            <Plus className="h-5 w-5 text-[#5f6368]" />
            Start an instant meeting
          </button>
        </div>
      ) : null}
    </div>
  );
}

function JoinByCodeForm({ onJoin }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const hasValue = value.trim().length > 0;

  function handleSubmit(event) {
    event.preventDefault();
    const roomId = extractRoomIdFromInput(value);

    if (!MEETING_ID_PATTERN.test(roomId)) {
      setError('Check the code: it has 8 letters and numbers, like E76E02C1. You can also paste the invite link.');
      return;
    }

    setError('');
    onJoin(roomId);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full sm:w-auto sm:flex-1">
      <div className="flex items-center gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Enter a code or link</span>
          <Keyboard className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5f6368]" />
          <input
            type="text"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) {
                setError('');
              }
            }}
            placeholder="Enter a code or link"
            autoComplete="off"
            spellCheck="false"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'join-code-error' : undefined}
            className={`h-12 w-full rounded-lg border bg-white pl-11 pr-3 text-base text-[#202124] outline-none transition placeholder:text-[#5f6368] focus:border-[#6658f5] focus:ring-1 focus:ring-[#6658f5] ${
              error ? 'border-[#d93025]' : 'border-[#80868b]'
            }`}
          />
        </label>
        <button
          type="submit"
          disabled={!hasValue}
          className="h-12 shrink-0 rounded-lg px-4 text-[15px] font-medium text-[#6658f5] transition-colors hover:bg-[#f3f1ff] disabled:text-[#9aa0a6] disabled:hover:bg-transparent"
        >
          Join
        </button>
      </div>
      {error ? (
        <p id="join-code-error" className="mt-2 text-sm text-[#d93025]">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function IllustrationCarousel() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setIndex((current) => (current + 1) % SLIDES.length), 6000);
    return () => window.clearTimeout(timeoutId);
  }, [index]);

  function go(step) {
    setIndex((current) => (current + step + SLIDES.length) % SLIDES.length);
  }

  return (
    <section aria-roledescription="carousel" aria-label="What you can do with Bony" className="flex w-full flex-col items-center text-center">
      <div className="flex w-full items-center justify-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous slide"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5f6368] transition-colors hover:bg-[#f1f3f4]"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <div className="aspect-square w-full max-w-[300px] overflow-hidden rounded-full bg-[#f3f1ff] sm:max-w-[330px]">
          <img
            key={slide.image}
            src={slide.image}
            alt=""
            className="h-full w-full object-cover motion-safe:animate-[fadeIn_400ms_ease-out]"
          />
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next slide"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5f6368] transition-colors hover:bg-[#f1f3f4]"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      <div aria-live="polite" className="mt-6 min-h-[96px] max-w-[360px] px-4">
        <h2 className="text-2xl font-normal text-[#202124]">{slide.title}</h2>
        <p className="mt-2 text-sm leading-6 text-[#5f6368]">{slide.text}</p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        {SLIDES.map((item, dotIndex) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setIndex(dotIndex)}
            aria-label={`Show slide ${dotIndex + 1}`}
            aria-current={dotIndex === index}
            className="inline-flex h-6 w-6 items-center justify-center"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${dotIndex === index ? 'bg-[#6658f5]' : 'bg-[#dadce0]'}`}
            />
          </button>
        ))}
      </div>
    </section>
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meeting-link-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[440px] rounded-t-2xl bg-white p-6 shadow-[0_24px_38px_rgba(0,0,0,0.14)] sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="meeting-link-title" className="text-[22px] font-normal text-[#202124]">
            Here&apos;s the link to your meeting
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-6 text-[#5f6368]">
          Copy this link and send it to people you want to meet with. Save it so you can join later too.
        </p>
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#f1f3f4] py-1.5 pl-4 pr-1.5">
          <p className="min-w-0 flex-1 truncate text-[15px] text-[#202124]">{inviteLink}</p>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy meeting link"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#e3e3e3]"
          >
            <Copy className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-2 h-5 text-sm text-[#188038]" aria-live="polite">
          {copied ? 'Link copied' : ''}
        </p>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onJoinNow}
            className="inline-flex h-11 items-center rounded-full bg-[#6658f5] px-6 text-[15px] font-medium text-white hover:bg-[#5848ee]"
          >
            Join now
          </button>
        </div>
      </div>
    </div>
  );
}

function MeetHomePage({ isStartingMeeting = false, onCreateRoom, onJoinRoom }) {
  const [laterRoomId, setLaterRoomId] = useState('');

  async function handleStartInstant() {
    const roomId = await onCreateRoom();
    if (roomId) {
      onJoinRoom(roomId);
    }
  }

  async function handleCreateForLater() {
    const roomId = await onCreateRoom();
    if (roomId) {
      setLaterRoomId(roomId);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-white text-[#202124]">
      <HomeHeader />

      <main>
        <section className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-12 px-5 pb-14 pt-8 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:flex-row lg:gap-16 lg:pb-20 lg:pt-0">
          <div className="w-full max-w-[580px] text-center lg:flex-1 lg:text-left">
            <h1 className="text-[32px] font-normal leading-[1.2] tracking-[-0.01em] text-[#202124] sm:text-[44px] sm:leading-[1.15]">
              Video calls and meetings for everyone
            </h1>
            <p className="mx-auto mt-4 max-w-[30rem] text-lg leading-7 text-[#5f6368] lg:mx-0">
              Connect, collaborate and celebrate from anywhere with Bony. Free, secure and works on any device.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:mt-10 sm:flex-row sm:items-start">
              <NewMeetingMenu
                isBusy={isStartingMeeting}
                onCreateForLater={handleCreateForLater}
                onStartInstant={handleStartInstant}
              />
              <JoinByCodeForm onJoin={onJoinRoom} />
            </div>

            <div className="mt-8 border-t border-[#dadce0] pt-5 text-sm text-[#5f6368]">
              <a href="#features" className="font-medium text-[#6658f5] hover:underline">
                Learn more
              </a>{' '}
              about what you can do with Bony
            </div>
          </div>

          <div className="w-full lg:flex-1">
            <IllustrationCarousel />
          </div>
        </section>

        <section id="features" className="scroll-mt-4 bg-[#f8f9fa] px-5 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-[1100px]">
            <h2 className="text-center text-[28px] font-normal text-[#202124] sm:text-[36px]">
              Everything you need for great meetings
            </h2>
            <p className="mx-auto mt-3 max-w-[36rem] text-center text-base leading-7 text-[#5f6368]">
              Simple enough for anyone, powerful enough for your team and clients.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-[#e8eaed] bg-white p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f1ff] text-[#6658f5]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-medium text-[#202124]">{title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#5f6368]">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e8eaed] px-5 py-6 text-center text-sm text-[#5f6368] sm:px-8">
        © {new Date().getFullYear()} Bony Meet · Video calls for everyone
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
