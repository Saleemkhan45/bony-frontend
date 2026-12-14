import { useEffect, useRef, useState } from 'react';
import {
  CalendarClock,
  Captions,
  Check,
  Circle,
  Hand,
  Layers,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Split,
  UserCheck,
  Users,
  Video,
  VideoOff,
  Volume2,
  Wand2,
} from 'lucide-react';
import TiltCard from '@/shared/motion/TiltCard';
import { SphereGlyph } from '@/shared/ui/BrandMark/BrandMark';
import Magnetic from './Magnetic';

function SectionHeading({ title, children, align = 'left' }) {
  return (
    <div className={`max-w-[40rem] ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      <h2 data-split className="font-cine text-[44px] leading-[1] text-white sm:text-[64px]">
        <span className="sr-only">{title}</span>
        <span aria-hidden="true">
          {title.split(' ').map((word, index) => (
            <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span className="word-inner inline-block">{word}&nbsp;</span>
            </span>
          ))}
        </span>
      </h2>
      {children ? (
        <p data-reveal className="mt-5 text-[17px] leading-7 text-white/60">
          {children}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Feature visuals: each card gets its own small scene ---------- */

const Bars = ({ count = 18, className = '' }) => (
  <div className={`flex h-full items-center gap-[3px] ${className}`}>
    {Array.from({ length: count }, (_, index) => (
      <span
        key={index}
        className="eq-bar w-[4px] rounded-full bg-gradient-to-t from-electric to-daylight"
        style={{ animationDelay: `${(index * 97) % 900}ms`, height: `${30 + ((index * 37) % 60)}%` }}
      />
    ))}
  </div>
);

const VISUALS = {
  video: (
    <div className="grid h-full grid-cols-3 grid-rows-2 gap-1.5">
      {['#4F6BFF', '#8B5CF6', '#0EA5B7', '#2563EB', '#C026D3', '#0891B2'].map((color, index) => (
        <span
          key={color}
          className={`relative overflow-hidden rounded-lg ${index === 0 ? 'col-span-2 row-span-2' : ''}`}
          style={{ background: `radial-gradient(circle at 40% 35%, ${color}, #0A0E22 80%)` }}
        >
          {index === 0 ? <span className="absolute bottom-2 left-2 rounded bg-black/40 px-1.5 text-[10px] text-white">1080p</span> : null}
        </span>
      ))}
    </div>
  ),
  audio: <Bars count={22} />,
  screen: (
    <div className="relative h-full rounded-lg border border-white/10 bg-white/[0.04] p-2">
      <div className="flex gap-1">
        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
      </div>
      <div className="mt-2 h-2 w-2/3 rounded bg-white/20" />
      <div className="mt-1.5 h-2 w-1/2 rounded bg-white/10" />
      <MonitorUp className="absolute bottom-2 right-2 h-6 w-6 text-daylight drop-shadow-[0_0_12px_rgba(46,230,240,0.7)]" />
    </div>
  ),
  chat: (
    <div className="flex h-full flex-col justify-end gap-1.5">
      <span className="w-fit rounded-xl rounded-bl-sm bg-white/10 px-2.5 py-1 text-[11px] text-white/80">Can everyone see my screen?</span>
      <span className="ml-auto w-fit rounded-xl rounded-br-sm bg-electric px-2.5 py-1 text-[11px] text-white">Yes, all clear 👍</span>
    </div>
  ),
  summary: (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-[11px] text-white/70">
        <Sparkles className="h-3.5 w-3.5 text-aurora" /> Summary
      </div>
      <span className="shimmer block h-2 w-full rounded" />
      <span className="shimmer block h-2 w-5/6 rounded" />
      <span className="shimmer block h-2 w-2/3 rounded" />
    </div>
  ),
  captions: (
    <div className="flex h-full items-end">
      <p className="rounded-lg bg-black/50 px-2.5 py-1.5 text-[12px] text-white">
        <span className="text-daylight">Kenji:</span> <span className="typing">so the demo is ready</span>
      </p>
    </div>
  ),
  noise: (
    <svg viewBox="0 0 200 60" className="h-full w-full" aria-hidden="true">
      <path d="M0 30 L10 12 L18 44 L26 8 L34 50 L42 16 L50 40 L58 6 L66 52 L74 20 L82 38 L90 30" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none" />
      <path d="M100 30 Q115 10 130 30 T160 30 T190 30 L200 30" stroke="#2EE6F0" strokeWidth="2.5" fill="none" />
      <line x1="95" y1="6" x2="95" y2="54" stroke="rgba(255,255,255,0.15)" strokeDasharray="3 3" />
    </svg>
  ),
  recording: (
    <div className="flex h-full items-center gap-3">
      <span className="rec-dot h-3.5 w-3.5 rounded-full bg-[#FF4D5E]" />
      <span className="font-display text-2xl font-semibold tabular-nums text-white">00:42:18</span>
    </div>
  ),
  backgrounds: (
    <div className="relative h-full overflow-hidden rounded-lg bg-[linear-gradient(120deg,#1E2A78,#6D28D9_60%,#0EA5B7)]">
      <span className="absolute bottom-0 left-1/2 h-[70%] w-[38%] -translate-x-1/2 rounded-t-full bg-[#0A0E22]" />
      <span className="absolute bottom-[52%] left-1/2 h-[30%] w-[22%] -translate-x-1/2 rounded-full bg-[#0A0E22]" />
    </div>
  ),
  breakout: (
    <div className="flex h-full items-center justify-around">
      {[3, 2, 3].map((size, group) => (
        <span key={group} className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 p-2">
          {Array.from({ length: size }, (_, index) => (
            <span key={index} className="h-3 w-3 rounded-full" style={{ background: ['#4F6BFF', '#8B5CF6', '#2EE6F0'][group] }} />
          ))}
        </span>
      ))}
    </div>
  ),
  schedule: (
    <div className="grid h-full grid-cols-7 gap-1">
      {Array.from({ length: 14 }, (_, index) => (
        <span key={index} className={`rounded ${index === 9 ? 'bg-daylight' : 'bg-white/[0.07]'}`} />
      ))}
    </div>
  ),
  team: (
    <div className="flex h-full items-center gap-2 text-2xl">
      <span className="float-a">👏</span>
      <span className="float-b">🎉</span>
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-daylight/15">
        <Hand className="h-5 w-5 text-daylight" />
      </span>
    </div>
  ),
};

const FEATURES = [
  { key: 'video', icon: Video, title: 'HD video meetings', text: 'Up to 12 people in sharp video, laid out so the speaker is easy to follow.', span: 'lg:col-span-2 lg:row-span-2', big: true },
  { key: 'audio', icon: Volume2, title: 'Crystal clear audio', text: 'Low-latency audio straight between participants.' },
  { key: 'screen', icon: MonitorUp, title: 'Screen sharing', text: 'Present a tab, a window or your whole screen.' },
  { key: 'chat', icon: MessageSquare, title: 'Real-time chat', text: 'Share links and notes without interrupting.' },
  { key: 'captions', icon: Captions, title: 'Live captions', text: 'Follow along in noisy places. Works in Chrome and Edge.' },
  { key: 'noise', icon: Wand2, title: 'Noise suppression', text: 'Your browser filters out echo and background hum.' },
  { key: 'recording', icon: Circle, title: 'Recording and playback', text: 'Hosts record with everyone’s consent and watch it back later.' },
  { key: 'team', icon: Users, title: 'Team collaboration', text: 'Reactions, raised hands and host controls keep big calls calm.' },
  { key: 'summary', icon: Sparkles, title: 'AI meeting summaries', text: 'Key points and action items written for you after each call.', roadmap: true },
  { key: 'backgrounds', icon: Layers, title: 'Virtual backgrounds', text: 'Blur or replace what’s behind you.', roadmap: true },
  { key: 'breakout', icon: Split, title: 'Breakout rooms', text: 'Split a big meeting into small groups and bring them back.', roadmap: true },
  { key: 'schedule', icon: CalendarClock, title: 'Meeting scheduling', text: 'Create a link for later today; calendar invites are coming.', roadmap: true },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading title="Everything a great call needs.">
          Twelve tools, one link. Eight work today; the four marked “On the roadmap” are being built next.
        </SectionHeading>
        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ key, icon: Icon, title, text, span = '', big, roadmap }) => (
            <li key={key} data-reveal className={span}>
              <TiltCard className="feature-card group flex h-full flex-col rounded-[26px] p-5 sm:p-6">
                <div className={`${big ? 'h-56 lg:h-[19rem]' : 'h-24'} [transform:translateZ(30px)]`}>{VISUALS[key]}</div>
                <div className="mt-5 flex items-center gap-2">
                  <Icon className="h-4 w-4 text-daylight" />
                  <h3 className={`font-display font-semibold tracking-[-0.02em] text-white ${big ? 'text-2xl' : 'text-[17px]'}`}>{title}</h3>
                </div>
                <p className="mt-2 text-[14.5px] leading-6 text-white/55">{text}</p>
                {roadmap ? (
                  <span className="mt-4 w-fit rounded-full border border-aurora/40 px-2.5 py-0.5 text-[12px] font-medium text-[#C4B5FD]">
                    On the roadmap
                  </span>
                ) : null}
              </TiltCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Meeting interface preview ---------- */

const TILES = [
  { name: 'Amelia', place: 'London', color: '#4F6BFF' },
  { name: 'Kenji', place: 'Tokyo', color: '#8B5CF6' },
  { name: 'Sara', place: 'Karachi', color: '#0EA5B7' },
  { name: 'You', place: '', color: '#2563EB' },
];

export function ProductPreview({ onStart }) {
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [panel, setPanel] = useState('chat');
  const [speaker, setSpeaker] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setSpeaker((value) => (value + 1) % 3), 2600);
    return () => window.clearInterval(id);
  }, []);

  const control = (active) =>
    `inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${active ? 'bg-white/10 text-white hover:bg-white/15' : 'bg-[#FF4D5E] text-white'}`;

  return (
    <section id="product" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading title="A meeting room that feels calm.">
          This is the real layout. Try the buttons here, then start a meeting to use the working version with your camera.
        </SectionHeading>

        <div data-reveal className="preview-frame mt-14 overflow-hidden rounded-[30px] p-2 sm:p-3">
          <div className="flex items-center justify-between px-3 py-2 text-[13px] text-white/55">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" /> Launch review
            </span>
            <span className="hidden sm:inline">Meeting code E76E02C1</span>
          </div>
          <div className="flex gap-3">
            <div className="grid flex-1 grid-cols-2 gap-2 sm:gap-3">
              {TILES.map((tile, index) => {
                const isYou = tile.name === 'You';
                const off = isYou && !cam;
                return (
                  <div
                    key={tile.name}
                    className={`relative aspect-video overflow-hidden rounded-2xl transition-shadow duration-500 ${
                      speaker === index ? 'shadow-[0_0_0_2px_#2EE6F0,0_0_40px_-6px_rgba(46,230,240,0.6)]' : ''
                    }`}
                    style={{ background: off ? '#0B0F24' : `radial-gradient(circle at 45% 35%, ${tile.color}, #0A0E22 78%)` }}
                  >
                    <span className="absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 font-display text-lg font-semibold text-white backdrop-blur sm:h-16 sm:w-16 sm:text-2xl">
                      {tile.name[0]}
                    </span>
                    <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-black/45 px-2 py-0.5 text-[11px] text-white backdrop-blur sm:text-xs">
                      {isYou && !mic ? <MicOff className="h-3 w-3 text-[#FF8A93]" /> : <Mic className="h-3 w-3" />}
                      {tile.name}
                      {tile.place ? <span className="text-white/55">{tile.place}</span> : null}
                    </span>
                  </div>
                );
              })}
            </div>

            <aside className="hidden w-[260px] shrink-0 flex-col rounded-2xl bg-white/[0.04] p-3 md:flex">
              <div className="flex gap-1 rounded-full bg-white/[0.06] p-1 text-[13px]">
                {['chat', 'people'].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setPanel(name)}
                    className={`flex-1 rounded-full py-1.5 capitalize transition-colors ${panel === name ? 'bg-white/15 text-white' : 'text-white/55 hover:text-white'}`}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {panel === 'chat' ? (
                <div className="mt-3 flex flex-1 flex-col justify-end gap-2 text-[13px]">
                  <p className="text-white/40">Amelia</p>
                  <p className="-mt-1 w-fit rounded-xl bg-white/10 px-3 py-2 text-white/90">Deck is in the shared folder</p>
                  <p className="ml-auto text-white/40">You</p>
                  <p className="-mt-1 ml-auto w-fit rounded-xl bg-electric px-3 py-2 text-white">Opening it now</p>
                  <div className="mt-2 rounded-xl border border-white/10 px-3 py-2 text-white/35">Send a message</div>
                </div>
              ) : (
                <ul className="mt-3 space-y-2 text-[13px] text-white/85">
                  {TILES.map((tile) => (
                    <li key={tile.name} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/[0.05]">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs" style={{ background: tile.color }}>
                        {tile.name[0]}
                      </span>
                      {tile.name}
                      {tile.name === 'Amelia' ? <span className="ml-auto text-[11px] text-daylight">Host</span> : null}
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2 pb-1 sm:gap-3">
            <button type="button" aria-pressed={!mic} aria-label={mic ? 'Mute microphone' : 'Unmute microphone'} onClick={() => setMic((v) => !v)} className={control(mic)}>
              {mic ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </button>
            <button type="button" aria-pressed={!cam} aria-label={cam ? 'Turn camera off' : 'Turn camera on'} onClick={() => setCam((v) => !v)} className={control(cam)}>
              {cam ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </button>
            <span className={control(true)} aria-hidden="true">
              <MonitorUp className="h-5 w-5" />
            </span>
            <span className={`${control(true)} hidden sm:inline-flex`} aria-hidden="true">
              <Settings className="h-5 w-5" />
            </span>
            <button type="button" onClick={onStart} className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF4D5E] px-5 text-sm font-semibold text-white">
              <PhoneOff className="h-4 w-4" /> <span className="hidden sm:inline">Leave</span>
            </button>
          </div>
        </div>
        <p data-reveal className="mt-5 text-center text-sm text-white/45">
          Interactive preview with sample people. No camera or microphone is used on this page.
        </p>
      </div>
    </section>
  );
}

/* ---------- AI ---------- */

const CAPTION_LINES = [
  ['Amelia', 'Let’s lock the launch date first.'],
  ['Kenji', 'Monday works for engineering.'],
  ['Sara', 'Then I’ll brief support on Friday.'],
  ['Amelia', 'Great. Monday it is.'],
];

export function AiSection() {
  const [count, setCount] = useState(1);
  const ref = useRef(null);

  useEffect(() => {
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) {
        timer = window.setInterval(() => setCount((value) => (value % CAPTION_LINES.length) + 1), 1800);
      }
    });
    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <section className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading title="Meetings that remember.">
            Live captions appear as people speak, and every word lands in a transcript you can read back on the meeting recap.
          </SectionHeading>
          <ul data-reveal className="mt-8 space-y-4 text-[15px] text-white/75">
            <li className="flex gap-3">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-daylight" /> Live captions in Chrome and Edge
            </li>
            <li className="flex gap-3">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-daylight" /> Transcript and recap after every call
            </li>
            <li className="flex gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-aurora" /> AI summaries and action items, on the roadmap
            </li>
          </ul>
        </div>
        <div ref={ref} data-reveal className="preview-frame rounded-[30px] p-6 sm:p-8" aria-hidden="true">
          <div className="flex items-center justify-between text-[13px] text-white/50">
            <span className="flex items-center gap-2">
              <Captions className="h-4 w-4 text-daylight" /> Live transcript
            </span>
            <span className="rec-dot h-2 w-2 rounded-full bg-[#FF4D5E]" />
          </div>
          <ul className="mt-6 space-y-4">
            {CAPTION_LINES.slice(0, count).map(([name, line], index) => (
              <li key={`${index}-${line}`} className="caption-in flex gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white">{name[0]}</span>
                <p className="text-[15px] leading-6 text-white/85">
                  <span className="mr-2 font-semibold text-white">{name}</span>
                  {line}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- Security ---------- */

const SECURITY = [
  { icon: Lock, title: 'Encrypted in transit', text: 'WebRTC encrypts every audio and video stream with DTLS-SRTP. It can’t be switched off.' },
  { icon: UserCheck, title: 'Waiting room', text: 'Guests knock first. The host decides who comes in.' },
  { icon: ShieldCheck, title: 'Host controls', text: 'Mute everyone, remove someone, or stop people sharing their screen.' },
  { icon: Users, title: 'No accounts needed', text: 'Guests type a name and join. There are no passwords to leak.' },
];

export function SecuritySection() {
  return (
    <section className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading title="Private by design.">Security that doesn’t ask anything extra of the people you invite.</SectionHeading>
        <ul className="mt-14 grid gap-px overflow-hidden rounded-[28px] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
          {SECURITY.map(({ icon: Icon, title, text }) => (
            <li key={title} data-reveal className="bg-void p-7">
              <Icon className="h-6 w-6 text-daylight" />
              <h3 className="mt-6 font-display text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-[14.5px] leading-6 text-white/55">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Pricing ---------- */

export function PricingSection({ onStart }) {
  return (
    <section id="pricing" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-[1000px]">
        <SectionHeading title="Simple pricing." align="center">
          MeetSphere is free while we build it. No card, no trial clock.
        </SectionHeading>
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          <div data-reveal className="price-card relative overflow-hidden rounded-[30px] p-8">
            <p className="font-display text-lg font-semibold text-white">Free</p>
            <p className="mt-4 font-cine text-[72px] leading-none text-white">$0</p>
            <p className="mt-2 text-sm text-white/55">For everyone, today</p>
            <ul className="mt-8 space-y-3 text-[15px] text-white/80">
              {['Unlimited meetings', 'Up to 12 people per call', 'Screen sharing, chat and captions', 'Recording with consent', 'Waiting room and host controls'].map((item) => (
                <li key={item} className="flex gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-daylight" /> {item}
                </li>
              ))}
            </ul>
            <button type="button" onClick={onStart} className="cta-primary mt-10 inline-flex h-13 w-full items-center justify-center rounded-full py-3.5 text-[15px] font-semibold">
              Start a meeting
            </button>
          </div>
          <div data-reveal className="rounded-[30px] border border-white/10 p-8">
            <p className="font-display text-lg font-semibold text-white">Teams</p>
            <p className="mt-4 font-cine text-[44px] leading-tight text-white/80">Coming later</p>
            <p className="mt-2 text-sm text-white/55">Not available yet</p>
            <ul className="mt-8 space-y-3 text-[15px] text-white/60">
              {['Larger meetings', 'AI summaries and action items', 'Breakout rooms', 'Calendar scheduling', 'Admin dashboard'].map((item) => (
                <li key={item} className="flex gap-3">
                  <Plus className="mt-0.5 h-5 w-5 shrink-0 text-aurora" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Use cases (in place of testimonials until there are real ones) ---------- */

const USE_CASES = [
  { title: 'Client calls across borders', text: 'Send a link before the call. Your client taps it on their phone and you’re face to face, no app store trip.', time: 'London 9:00 · Karachi 13:00' },
  { title: 'Lessons and coaching', text: 'Share your screen to walk through work, and let the transcript be the student’s notes.', time: 'Weekly, 45 minutes' },
  { title: 'Remote team stand-ups', text: 'Raise hands, react without unmuting and keep it to fifteen minutes.', time: 'Every morning, 6 people' },
];

export function UseCasesSection() {
  return (
    <section className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading title="Made for the calls that matter." />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {USE_CASES.map((item, index) => (
            <article
              key={item.title}
              data-reveal
              className="flex flex-col justify-between rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-7"
              style={{ marginTop: `${index * 28}px` }}
            >
              <p className="text-[13px] text-daylight/80">{item.time}</p>
              <div className="mt-16">
                <h3 className="font-cine text-[32px] leading-tight text-white">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-6 text-white/55">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const FAQ = [
  ['Do the people I invite need an account?', 'No. They open your link, type their name and ask to join. Only you, as the host, let them in.'],
  ['Does it work on phones?', 'Yes. MeetSphere runs in the browser on Android and iPhone, with controls sized for thumbs.'],
  ['How many people can join?', 'Up to 12 people per meeting. Video travels directly between devices, which keeps quality high in small and medium calls.'],
  ['Is it really free?', 'Yes. Everything on this page marked as available is free. A paid Teams plan will come later with the roadmap features.'],
  ['Are my calls recorded?', 'Only if the host starts a recording, and everyone in the call is asked for consent first.'],
  ['Which browsers are supported?', 'Recent versions of Chrome, Edge, Safari and Firefox. Live captions need Chrome or Edge.'],
];

export function FaqSection() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading title="Questions, answered." />
        <ul data-reveal className="divide-y divide-white/10 border-y border-white/10">
          {FAQ.map(([question, answer], index) => {
            const isOpen = open === index;
            return (
              <li key={question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${index}`}
                  onClick={() => setOpen(isOpen ? -1 : index)}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left text-[17px] font-medium text-white"
                >
                  {question}
                  <Plus className={`h-5 w-5 shrink-0 text-daylight transition-transform duration-500 ${isOpen ? 'rotate-45' : ''}`} />
                </button>
                <div id={`faq-${index}`} className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <p className="overflow-hidden pr-10 text-[15.5px] leading-7 text-white/60">
                    <span className="block pb-6">{answer}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Final CTA ---------- */

export function FinalCta({ onStart, onLater, isStarting, joinForm }) {
  return (
    <section id="join" className="relative overflow-hidden px-5 pb-32 pt-24 sm:px-8">
      <div className="css-orb pointer-events-none absolute left-1/2 top-[62%] h-[min(110vw,900px)] w-[min(110vw,900px)] -translate-x-1/2 opacity-90" aria-hidden="true" />
      <div className="relative mx-auto max-w-[720px] text-center">
        <SphereGlyph className="mx-auto h-14 w-14 text-white" />
        <h2 data-reveal className="mt-8 font-cine text-[52px] leading-[0.95] text-white sm:text-[88px]">
          Ready when you are.
        </h2>
        <div data-reveal className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Magnetic>
            <button type="button" onClick={onStart} disabled={isStarting} className="cta-primary inline-flex h-14 items-center gap-2.5 rounded-full px-8 text-[15px] font-semibold">
              <Video className="h-5 w-5" /> {isStarting ? 'Starting…' : 'Start a meeting'}
            </button>
          </Magnetic>
          <Magnetic>
            <button type="button" onClick={onLater} disabled={isStarting} className="cta-ghost inline-flex h-14 items-center rounded-full px-7 text-[15px] font-semibold">
              Get a link for later
            </button>
          </Magnetic>
        </div>
        <div data-reveal className="glass-panel mx-auto mt-10 max-w-[30rem] p-5 text-left">
          {joinForm}
        </div>
      </div>
    </section>
  );
}
