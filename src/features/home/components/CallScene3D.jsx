import { useRef } from 'react';
import { Link2, Mic, MicOff, PhoneOff, SmilePlus, Video } from 'lucide-react';
import { useScrollProgress } from '@/shared/motion/scroll';

const STEPS = [
  { title: 'Start a meeting', text: 'One click creates a private room. No sign-up, no download.' },
  { title: 'Send the link', text: 'Paste it in WhatsApp or email. The link is the whole invitation.' },
  { title: 'Talk face to face', text: 'People join from a phone or laptop, wherever they are.' },
];

const PEOPLE = [
  { name: 'You', city: 'Karachi', zone: 'Asia/Karachi', initials: 'Y', hue: 'from-[#5B4BF5] to-[#8B7BFF]', speaking: true },
  { name: 'Amelia', city: 'London', zone: 'Europe/London', initials: 'A', hue: 'from-[#F5B43B] to-[#F08A3E]' },
  { name: 'Diego', city: 'New York', zone: 'America/New_York', initials: 'D', hue: 'from-[#2FB7A4] to-[#2A7FD8]', muted: true },
  { name: 'Mei', city: 'Singapore', zone: 'Asia/Singapore', initials: 'M', hue: 'from-[#E5484D] to-[#C23A86]' },
];

// Where each tile flies in from, in 3D space.
const TILE_ORIGINS = [
  'translate3d(-60%, -40%, -700px) rotateY(35deg)',
  'translate3d(60%, -40%, -900px) rotateY(-35deg)',
  'translate3d(-60%, 40%, -800px) rotateX(-30deg)',
  'translate3d(60%, 40%, -1000px) rotateX(30deg)',
];

function localTime(zone) {
  try {
    return new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit', timeZone: zone }).format(new Date());
  } catch {
    return '';
  }
}

/** Stage-relative progress: 0 before `start`, 1 after `end`, as a CSS expression. */
const stage = (start, end) => `clamp(0, (var(--p) - ${start}) / ${end - start}, 1)`;

function CallScene3D() {
  const stepsRef = useRef(null);
  const sectionRef = useScrollProgress({
    mode: 'pin',
    onProgress: (progress) => {
      const step = progress < 0.36 ? 0 : progress < 0.66 ? 1 : 2;
      if (stepsRef.current && stepsRef.current.dataset.step !== String(step)) {
        stepsRef.current.dataset.step = String(step);
      }
    },
  });

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-label="How it works"
      className="relative h-[300vh] bg-midnight text-white dark:bg-[#0B0D20] motion-reduce:h-auto"
      style={{ '--p': 0 }}
    >
      <div className="sticky top-0 flex h-[100dvh] flex-col overflow-hidden motion-reduce:relative motion-reduce:h-auto motion-reduce:py-20">
        {/* Progress rail */}
        <div className="absolute inset-x-0 top-0 h-[3px] bg-white/10" aria-hidden="true">
          <div className="h-full origin-left bg-daylight" style={{ transform: 'scaleX(var(--p))' }} />
        </div>

        <div className="mx-auto grid h-full w-full max-w-[1180px] grid-rows-[auto_1fr] items-center gap-4 px-5 pt-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:grid-rows-1 lg:gap-12 lg:pt-0">
          {/* Steps */}
          <div ref={stepsRef} data-step="0" className="call-steps">
            <h2 className="font-display text-[30px] font-bold leading-[1.02] tracking-[-0.04em] sm:text-[44px] lg:text-[52px]">
              From hello to face to face
            </h2>
            <ol className="mt-6 space-y-1 sm:mt-10 sm:space-y-3">
              {STEPS.map((step, index) => (
                <li key={step.title} data-index={index} className="call-step flex gap-4 rounded-2xl py-2 sm:py-3">
                  <span className="call-step-number font-display text-[34px] font-bold leading-none tracking-[-0.05em] sm:text-[44px]">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold sm:text-xl">{step.title}</h3>
                    <p className="call-step-text mt-1 max-w-[30ch] text-[15px] leading-6 text-white/65">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* 3D stage */}
          <div className="relative h-full max-h-[560px] min-h-[300px] w-full self-center [perspective:1400px] lg:h-[70%]">
            <div
              className="absolute inset-0 [transform-style:preserve-3d]"
              style={{
                transform: `rotateX(calc((1 - ${stage(0, 0.22)}) * 58deg)) rotateY(calc(${stage(0.7, 1)} * -8deg)) translate3d(0, calc((1 - ${stage(0, 0.22)}) * 120px), calc((1 - ${stage(0, 0.22)}) * -200px))`,
                transformOrigin: '50% 100%',
                opacity: `calc(0.2 + ${stage(0, 0.12)} * 0.8)`,
              }}
            >
              {/* Meeting window */}
              <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[24px] bg-[#1B1E3D] shadow-[0_60px_120px_-40px_rgba(0,0,0,0.8)] ring-1 ring-white/10 [transform-style:preserve-3d]">
                <div className="flex h-9 shrink-0 items-center gap-1.5 px-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5484D]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-daylight/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2FB7A4]/80" />
                  <span className="ml-3 truncate text-[11px] text-white/45">bony · meeting E76E02C1</span>
                </div>

                <div className="grid flex-1 grid-cols-2 gap-2 px-2 [transform-style:preserve-3d] sm:gap-3 sm:px-3">
                  {PEOPLE.map((person, index) => {
                    const start = 0.24 + index * 0.08;
                    const p = index === 0 ? stage(0.14, 0.26) : stage(start, start + 0.14);
                    return (
                      <div
                        key={person.name}
                        className={`relative flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${person.hue}`}
                        style={{
                          transform: `${TILE_ORIGINS[index]
                            .replace(/(-?\d+%)/g, (m) => `calc((1 - ${p}) * ${m})`)
                            .replace(/(-?\d+px)/g, (m) => `calc((1 - ${p}) * ${m})`)
                            .replace(/(-?\d+deg)/g, (m) => `calc((1 - ${p}) * ${m})`)}`,
                          opacity: p,
                        }}
                      >
                        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_60%)]" />
                        <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/20 font-display text-xl font-bold backdrop-blur-sm sm:h-16 sm:w-16 sm:text-2xl">
                          {person.initials}
                        </span>
                        {person.speaking ? (
                          <span className="absolute inset-0 rounded-2xl ring-[3px] ring-inset ring-daylight" style={{ opacity: stage(0.6, 0.66) }} />
                        ) : null}
                        <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm sm:text-xs">
                          {person.muted ? <MicOff className="h-3 w-3 text-[#FF8A8E]" /> : <Mic className="h-3 w-3" />}
                          {person.name} · {person.city} {localTime(person.zone)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Control bar */}
                <div
                  className="flex h-14 shrink-0 items-center justify-center gap-2"
                  style={{ transform: `translateY(calc((1 - ${stage(0.18, 0.3)}) * 60px))`, opacity: stage(0.18, 0.3) }}
                >
                  {[Mic, Video, SmilePlus].map((Icon, index) => (
                    <span key={index} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#262A4D]">
                      <Icon className="h-4 w-4" />
                    </span>
                  ))}
                  <span className="inline-flex h-9 w-12 items-center justify-center rounded-full bg-[#E5484D]">
                    <PhoneOff className="h-4 w-4" />
                  </span>
                </div>
              </div>

              {/* Invite link flying across */}
              <div
                className="pointer-events-none absolute left-1/2 top-[38%] z-10 flex items-center gap-2 whitespace-nowrap rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-midnight shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"
                style={{
                  transform: `translate3d(calc(-50% + (1 - ${stage(0.36, 0.48)}) * -120vw + ${stage(0.56, 0.66)} * 120vw), 0, 160px) rotate(calc((${stage(0.36, 0.48)} - 1) * 12deg))`,
                }}
              >
                <Link2 className="h-4 w-4 text-violet" />
                bony.app/meeting/E76E02C1
              </div>

              {/* Reactions rising */}
              {['\u{1F44B}', '\u{1F44D}', '\u{2764}\u{FE0F}', '\u{1F389}'].map((emoji, index) => {
                const p = stage(0.7 + index * 0.05, 0.86 + index * 0.05);
                return (
                  <span
                    key={emoji}
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-12 text-[34px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)] sm:text-[44px]"
                    style={{
                      left: `${18 + index * 20}%`,
                      transform: `translate3d(0, calc(${p} * -220px), calc(120px + ${p} * 80px)) scale(calc(0.6 + ${p} * 0.6))`,
                      opacity: `calc(min(${p} * 4, 1) * (1 - max(0, (${p} - 0.75) * 4)))`,
                    }}
                  >
                    {emoji}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CallScene3D;
