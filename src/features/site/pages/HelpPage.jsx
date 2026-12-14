import { ChevronDown, Mail } from 'lucide-react';
import SiteLayout from '@/shared/layout/SiteLayout';
import Reveal from '@/shared/motion/Reveal';
import PageHeading from './PageHeading';

const SUPPORT_EMAIL = String(import.meta.env.VITE_SUPPORT_EMAIL ?? '').trim();

const FAQ = [
  {
    group: 'Joining',
    items: [
      {
        q: 'How do I join a meeting someone sent me?',
        a: 'Open the link they sent. Or go to the home page and type the 8-character code, like E76E02C1, into “Got a meeting code or link?”.',
      },
      {
        q: 'It says “Asking to join…” and nothing happens.',
        a: 'The host has a waiting room on. They need to let you in from their screen. If nobody does, ask them to check the people list.',
      },
      {
        q: 'Do the people I invite need an account?',
        a: 'No. Anyone with the link can ask to join from a browser.',
      },
    ],
  },
  {
    group: 'Camera and microphone',
    items: [
      {
        q: 'My camera or microphone is blocked.',
        a: 'Click the camera or lock icon next to the web address, set Camera and Microphone to Allow, then reload the page. On iPhone, go to Settings › Safari › Camera and Microphone.',
      },
      {
        q: 'Others can’t hear me.',
        a: 'Check the microphone button isn’t red, then pick the right microphone with “Check audio & video” on the Ready to join screen.',
      },
      {
        q: 'Can I test before joining?',
        a: 'Yes. The Ready to join screen shows your camera and lets you switch devices before anyone sees you.',
      },
    ],
  },
  {
    group: 'During a call',
    items: [
      {
        q: 'How do I share my screen?',
        a: 'Press the screen button in the bottom bar. On phones it is in the ⋮ menu. Some phones don’t allow screen sharing from the browser.',
      },
      {
        q: 'What keyboard shortcuts are there?',
        a: 'M mutes, V turns the camera on or off, H raises your hand, C opens chat, 1 to 6 send reactions. Press ? during a call to see them all.',
      },
      {
        q: 'The video is frozen or choppy.',
        a: 'Calls connect people directly, so a weak connection on either side shows up for everyone. Turning your camera off saves a lot of data. “Connection quality” in the ⋮ menu shows who has a weak signal.',
      },
    ],
  },
];

function HelpPage() {
  return (
    <SiteLayout>
      <PageHeading title="Help">Answers to the things people ask most. Tap a question to open it.</PageHeading>

      <div className="mx-auto w-full max-w-[1180px] px-5 pb-16 sm:px-8">
        {FAQ.map((group) => (
          <Reveal as="section" key={group.group} className="grid gap-4 border-t-2 border-midnight py-8 dark:border-white/80 lg:grid-cols-[0.6fr_1.4fr] lg:gap-12">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">{group.group}</h2>
            <div className="divide-y divide-[#D9DCEA] dark:divide-white/10">
              {group.items.map((item) => (
                <details key={item.q} className="group py-1 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-[17px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet">
                    {item.q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#5A5F7D] transition-transform duration-200 group-open:rotate-180 dark:text-[#A9AECB]" />
                  </summary>
                  <p className="max-w-[42rem] pb-4 text-[15px] leading-7 text-[#4A4F6E] group-open:animate-[riseIn_220ms_ease-out] dark:text-[#B4B8D4]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </Reveal>
        ))}
      </div>

      <section id="contact" className="scroll-mt-6 bg-midnight px-5 py-16 text-white dark:bg-[#0C1029] sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1180px]">
          <h2 className="font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[44px]">Still stuck?</h2>
          {SUPPORT_EMAIL ? (
            <>
              <p className="mt-4 max-w-[34rem] text-[17px] leading-8 text-white/70">
                Email us with the meeting code and what you were trying to do. A screenshot helps.
              </p>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('MeetSphere help')}`}
                className="mt-7 inline-flex h-14 items-center gap-2.5 rounded-2xl bg-daylight px-7 text-base font-semibold text-midnight transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <Mail className="h-5 w-5" />
                Email {SUPPORT_EMAIL}
              </a>
            </>
          ) : (
            <p className="mt-4 max-w-[36rem] text-[17px] leading-8 text-white/70">
              Ask the person who invited you to send a new link, or try a different browser such as Chrome or Safari.
              Most problems clear up after allowing the camera and reloading the page.
            </p>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}

export default HelpPage;
